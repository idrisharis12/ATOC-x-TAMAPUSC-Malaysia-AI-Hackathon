"""Scan paper assembly manuals into Pasang3D repair sessions (Flow 1, bygga-style).

Pipeline (adapted from the MIT-licensed bygga project's scanner design):
1. Each photographed manual page is read by the vision LLM as structured JSON
   (product, parts with sizes, hardware, steps, warnings).
2. A plan call merges the page notes into ONE buildable spec: parts as boxes
   with size + position in mm, steps that add parts and fittings.
3. The spec is validated geometrically (finite sizes, step references exist,
   parts count sane). One automatic repair round if invalid.
4. The spec becomes a Pasang3D RepairSession the existing exploded-view
   engine can render and auto-play as the 3D manual video.

Offline mode: no VISION_API_KEY -> returns a deterministic canned session
(scanned-style shoe rack) so the APU demo works with zero keys, matching the
Instant Verified Cache pattern used elsewhere in Pasang3D.
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.request
from typing import Any

DEFAULT_VISION_BASE_URL = "https://api.ilmu.ai/v1"
DEFAULT_VISION_MODEL = "ilmu-mini-v3.3"

# ---------------------------------------------------------------------------
# Prompts (own wording, same structure as bygga's scanner: page notes -> plan)
# ---------------------------------------------------------------------------

PAGE_PROMPT = (
    "You are reading one photo of a page from a furniture assembly manual. "
    "Report only what is visible on this page as JSON, no prose: "
    '{"kind": "cover|parts|hardware|tools|steps|warnings|other", '
    '"product": {"name": "", "brand": "", "type": ""}, '
    '"parts": [{"label": "1", "name": "side panel", "qty": 2, "size": "60x30x1.8 cm"}], '
    '"hardware": [{"label": "A", "kind": "dowel|cam bolt|cam lock|screw|nail|pin|bolt", "qty": 8, "size": "8x30 mm"}], '
    '"tools": ["screwdriver"], '
    '"steps": [{"n": 3, "shows": "one sentence, plain words", "parts": ["1", "2"], '
    '"hardware": [{"label": "A", "qty": 4}], "people": 1}], '
    '"warnings": ["two people needed"]}. '
    "Read sizes from any dimension lines. If the photo shows the finished product "
    'or the box, use kind "cover" and describe the shape in product.type.'
)

PLAN_PROMPT = """You turn notes read from photos of an assembly manual into data for an animated 3D step-by-step guide. The notes arrive in page order.

Reply with JSON only, no prose:
{
  "name": "RAKKAS", "brand": "Acme", "category": "Shoe rack",
  "size": {"w": 60, "h": 92, "d": 30},
  "parts": [{"id": "A", "name": "Left side panel", "size": [30, 920, 600], "pos": [-285, 460, 0]}],
  "steps": [{"title": "Tap dowels into the side panels", "fix": [{"kind": "dowel", "count": 8}], "add": ["A", "B"]}]
}
Rules:
- sizes are millimetres [thickness, height, width]; pos is the part centre [x, y, z] in the finished product, y up, origin at floor centre.
- Parts must touch face to face: a top 600 wide between sides at x -285 and 285 has size [16, 920, 368] and pos [0, 836, 0].
- Kinds for fittings: dowel, camScrew, cam, screw, nail, pin, bolt.
- 4 to 16 steps, each adding parts or fittings; the last step stands the product up.
- instruction: give title/detail in all three languages as {"en": "", "ms": "", "zh": ""} for every step, and summary {"en","ms","zh"} for the product.
If the notes are only a cover photo, design the most typical assembly for that product shape and set "fromCover": true.

Notes:
"""

# ---------------------------------------------------------------------------
# HTTP helper (OpenAI-compatible chat, same pattern as repair_analyzer)
# ---------------------------------------------------------------------------


def _post_chat(base_url: str, api_key: str, body: dict[str, Any], timeout: float) -> dict[str, Any]:
    req = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _extract_json(text: str) -> Any:
    """Pull the first JSON object out of a model reply (handles code fences)."""
    cleaned = re.sub(r"```(?:json)?", "", text).strip()
    start = cleaned.find("{")
    if start < 0:
        raise ValueError("no JSON object in reply")
    depth = 0
    for i in range(start, len(cleaned)):
        if cleaned[i] == "{":
            depth += 1
        elif cleaned[i] == "}":
            depth -= 1
            if depth == 0:
                return json.loads(cleaned[start : i + 1])
    raise ValueError("unterminated JSON object in reply")


# ---------------------------------------------------------------------------
# Validation (geometric sanity, adapted from bygga's checkScan ideas)
# ---------------------------------------------------------------------------


def validate_spec(spec: dict[str, Any]) -> list[str]:
    """Return a list of issues; empty list means the spec is buildable."""
    issues: list[str] = []
    parts = spec.get("parts") or []
    steps = spec.get("steps") or []
    if not (2 <= len(parts) <= 80):
        issues.append("parts count must be between 2 and 80")
    if not (2 <= len(steps) <= 40):
        issues.append("steps count must be between 2 and 40")

    part_ids = set()
    for p in parts:
        pid = p.get("id")
        if not pid or pid in part_ids:
            issues.append("every part needs a unique id")
            continue
        part_ids.add(str(pid))
        size = p.get("size")
        if not isinstance(size, list) or len(size) != 3 or not all(isinstance(v, (int, float)) and v > 0 for v in size):
            issues.append(f"part {pid} needs a positive 3-number size")
        pos = p.get("pos")
        if not isinstance(pos, list) or len(pos) != 3 or not all(isinstance(v, (int, float)) for v in pos):
            issues.append(f"part {pid} needs a 3-number pos")

    for i, s in enumerate(steps):
        added = s.get("add") or []
        for ref in added:
            if str(ref) not in part_ids:
                issues.append(f"step {i + 1} references unknown part {ref}")
    return issues


# ---------------------------------------------------------------------------
# spec -> Pasang3D RepairSession
# ---------------------------------------------------------------------------

_PART_COLORS = ["#b6936c", "#a37f5a", "#c3a079", "#8b6c4c", "#cbd5e1", "#94a3b8", "#e0b06d", "#f97316"]


def spec_to_session(spec: dict[str, Any]) -> dict[str, Any]:
    """Convert an AI plan spec into the manifest's RepairSession shape."""
    name = str(spec.get("name") or "SCANNED").strip()[:40] or "SCANNED"
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "scanned"
    parts_in = spec.get("parts") or []
    steps_in = spec.get("steps") or []

    # explode direction: spread along x by index so the exploded view reads well
    n = max(len(parts_in), 1)
    parts = []
    for i, p in enumerate(parts_in):
        pid = str(p.get("id") or f"part-{i + 1}")
        label = str(p.get("name") or pid)[:40]
        spread = (i - (n - 1) / 2) / max(n - 1, 1) if n > 1 else 0
        parts.append(
            {
                "partId": f"{slug}-{pid.lower()}",
                "label": {"en": label, "ms": label, "zh": label},
                "explodeVector": [round(spread * 1.6, 3), 0.25, 0.35],
                "jointType": "pin",
                "color": _PART_COLORS[i % len(_PART_COLORS)],
                "partCode": pid,
                "quantity": "1x",
                "introducedAtStep": 1,
                "layerGroup": "panels",
                "boxSize": p.get("size") or [100, 100, 100],
                "restPos": p.get("pos") or [0, 0, 0],
            }
        )

    id_to_partid = {
        str(p.get("id") or f"part-{i + 1}"): f"{slug}-{str(p.get('id') or f'part-{i + 1}').lower()}"
        for i, p in enumerate(parts_in)
    }

    steps = []
    for i, s in enumerate(steps_in):
        added = [id_to_partid.get(str(r), "") for r in (s.get("add") or [])]
        added = [a for a in added if a]
        fix = s.get("fix") or []
        fix_text = ", ".join(f"{f.get('count', 1)}x {f.get('kind', 'fitting')}" for f in fix[:3])
        title = s.get("title") or s.get("instruction") or {}
        if isinstance(title, dict):
            en = str(title.get("en") or "Assemble the next parts")
            ms = str(title.get("ms") or en)
            zh = str(title.get("zh") or en)
        else:
            en = str(title or "Assemble the next parts")
            ms = en
            zh = en
        detail = s.get("detail") or {}
        if isinstance(detail, dict):
            en = (en + ". " + str(detail.get("en") or "")).strip(". ") or en
            ms = (ms + ". " + str(detail.get("ms") or "")).strip(". ") or ms
            zh = (zh + ". " + str(detail.get("zh") or "")).strip(". ") or zh
        target = added[0] if added else (parts[i % len(parts)]["partId"] if parts else "")
        steps.append(
            {
                "stepNumber": i + 1,
                "targetPartId": target,
                "actionIcon": "align" if i == 0 else ("snap-in" if i == len(steps_in) - 1 else "pull"),
                "recommendedExplodePct": 0.75 if i == 0 else 0.6,
                "hardwareCallout": fix_text or None,
                "instruction": {"en": en, "ms": ms, "zh": zh},
            }
        )
        # progressive build: parts appear at the step that adds them
        for a in added:
            for part in parts:
                if part["partId"] == a:
                    part["introducedAtStep"] = i + 1

    # printable fix: smallest panel is the printable spare candidate
    printable_part = min(parts, key=lambda p: sum(p["boxSize"])) if parts else None
    summary = spec.get("summary") or {}
    fallback_summary = f"{name} assembly guide generated from your manual photos."
    session = {
        "id": f"scanned-{slug}",
        "applianceName": f"{name} ({spec.get('brand') or 'scanned manual'})",
        "category": str(spec.get("category") or "Flat-pack furniture"),
        "keywords": [name.lower(), "scan", "manual", str(spec.get("brand") or "").lower()],
        "cachedMode": False,
        "splitGlbUrl": "",
        "summary": {
            "en": str(summary.get("en") or fallback_summary),
            "ms": str(summary.get("ms") or fallback_summary),
            "zh": str(summary.get("zh") or fallback_summary),
        },
        "parts": parts,
        "steps": steps,
        "printableFix": {
            "partId": printable_part["partId"] if printable_part else (parts[0]["partId"] if parts else ""),
            "partName": printable_part["label"]["en"] if printable_part else "Part",
            "stlUrl": "",
            "material": "PLA",
            "filamentGrams": 12,
            "estimatedCostMyr": 1.9,
            "oemReplacementMyr": 45.0,
            "printMinutes": 24,
        },
        "scanned": True,
    }
    return session


# ---------------------------------------------------------------------------
# Offline mock (deterministic, zero keys — demo-safe)
# ---------------------------------------------------------------------------


def mock_scan_session(hint: str = "") -> dict[str, Any]:
    name = (hint.split() or ["RAKKAS"])[0].upper()[:24]
    spec = {
        "name": name,
        "brand": "Scanned manual",
        "category": "Shoe rack",
        "summary": {
            "en": "3-tier shoe rack assembled from your scanned manual pages.",
            "ms": "Rak kasut 3 tingkat dipasang daripada halaman manual yang anda imbas.",
            "zh": "根据您扫描的说明书页面组装的三层鞋架。",
        },
        "parts": [
            {"id": "A", "name": "Left side frame", "size": [25, 920, 340], "pos": [-247.5, 460, 0]},
            {"id": "B", "name": "Right side frame", "size": [25, 920, 340], "pos": [247.5, 460, 0]},
            {"id": "C", "name": "Shelf 1", "size": [470, 18, 320], "pos": [0, 120, 0]},
            {"id": "D", "name": "Shelf 2", "size": [470, 18, 320], "pos": [0, 400, 0]},
            {"id": "E", "name": "Shelf 3", "size": [470, 18, 320], "pos": [0, 680, 0]},
            {"id": "F", "name": "Back brace", "size": [470, 40, 15], "pos": [0, 880, -152]},
        ],
        "steps": [
            {
                "title": {"en": "Lay both side frames on a soft rug", "ms": "Letakkan kedua-dua bingkai sisi di atas alas lembut", "zh": "将两个侧框平放在软垫上"},
                "add": ["A", "B"],
                "fix": [{"kind": "dowel", "count": 6}],
            },
            {
                "title": {"en": "Slot the lowest shelf between the frames", "ms": "Masukkan rak terbawah di antara bingkai", "zh": "将最下层搁板插入框架之间"},
                "add": ["C"],
                "fix": [{"kind": "camScrew", "count": 4}],
            },
            {
                "title": {"en": "Add the middle shelf", "ms": "Tambahkan rak tengah", "zh": "装上中间搁板"},
                "add": ["D"],
                "fix": [{"kind": "cam", "count": 4}],
            },
            {
                "title": {"en": "Add the top shelf", "ms": "Tambahkan rak atas", "zh": "装上顶层搁板"},
                "add": ["E"],
                "fix": [{"kind": "screw", "count": 4}],
            },
            {
                "title": {"en": "Screw the back brace and stand the rack up", "ms": "Skru penyokong belakang dan dirikan rak", "zh": "拧上背撑，竖起鞋架"},
                "add": ["F"],
                "fix": [{"kind": "screw", "count": 2}],
            },
        ],
    }
    return spec_to_session(spec)


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------


def scan_manual_pages(
    pages: list[str],
    hint: str = "",
    lang: str = "en",
) -> dict[str, Any]:
    """Photos of manual pages -> a RepairSession dict.

    Uses the vision LLM when VISION_API_KEY is set; otherwise returns the
    deterministic offline mock. Returns {"session": ..., "pagesRead": n,
    "matchedBy": "vision|offline-mock", "latencyMs": ms, "warnings": [...]}.
    """
    t0 = time.time()
    warnings: list[str] = []

    api_key = os.getenv("VISION_API_KEY", "").strip()
    if not api_key or not pages:
        session = mock_scan_session(hint)
        return {
            "session": session,
            "pagesRead": len(pages),
            "matchedBy": "offline-mock" if not api_key else "offline-empty-pages",
            "latencyMs": int((time.time() - t0) * 1000),
            "warnings": warnings + (["no VISION_API_KEY: offline mock used"] if not api_key else []),
        }

    base_url = os.getenv("VISION_API_BASE_URL", DEFAULT_VISION_BASE_URL).rstrip("/")
    model = os.getenv("VISION_MODEL", DEFAULT_VISION_MODEL).strip()
    timeout = float(os.getenv("VISION_TIMEOUT_SECONDS", "30"))

    # 1) read every page
    notes: list[dict[str, Any]] = []
    for page in pages[:12]:
        url = page if page.startswith("data:") else f"data:image/jpeg;base64,{page}"
        body = {
            "model": model,
            "temperature": 0,
            "max_tokens": 2000,
            "messages": [
                {"role": "user", "content": [{"type": "text", "text": PAGE_PROMPT}, {"type": "image_url", "image_url": {"url": url}}]},
            ],
        }
        payload = _post_chat(base_url, api_key, body, timeout)
        text = payload["choices"][0]["message"]["content"]
        try:
            notes.append(_extract_json(text) if isinstance(text, str) else text)
        except (ValueError, json.JSONDecodeError):
            warnings.append(f"one page could not be read as JSON; skipped")

    # 2) merge into a plan
    plan_input = PLAN_PROMPT + "\n".join(json.dumps(n, ensure_ascii=False) for n in notes)
    if hint:
        plan_input += f"\nThe person says it is: {hint[:80]}"
    plan_body = {
        "model": model,
        "temperature": 0.2,
        "max_tokens": 8000,
        "messages": [{"role": "user", "content": plan_input}],
    }
    payload = _post_chat(base_url, api_key, plan_body, timeout)
    text = payload["choices"][0]["message"]["content"]
    spec = _extract_json(text) if isinstance(text, str) else text

    # 3) validate; one repair round
    issues = validate_spec(spec)
    if issues:
        repair_body = {
            "model": model,
            "temperature": 0,
            "max_tokens": 8000,
            "messages": [
                {"role": "user", "content": plan_input},
                {"role": "assistant", "content": json.dumps(spec, ensure_ascii=False)[:20000]},
                {
                    "role": "user",
                    "content": "Some parts do not fit together yet:\n"
                    + "\n".join(f"- {i}" for i in issues)
                    + "\nFix the sizes and positions so joined pieces touch face to face, then reply with the full corrected JSON only.",
                },
            ],
        }
        payload = _post_chat(base_url, api_key, repair_body, timeout)
        text = payload["choices"][0]["message"]["content"]
        try:
            spec = _extract_json(text) if isinstance(text, str) else text
            issues = validate_spec(spec)
        except (ValueError, json.JSONDecodeError):
            pass
    if issues:
        warnings.extend(issues[:5])
        session = mock_scan_session(hint)
        session["applianceName"] = f"{(hint or 'manual').split()[:2] and ' '.join((hint or 'manual').split()[:2])}"
        return {
            "session": session,
            "pagesRead": len(notes),
            "matchedBy": "vision-fallback-mock",
            "latencyMs": int((time.time() - t0) * 1000),
            "warnings": warnings,
        }

    session = spec_to_session(spec)
    return {
        "session": session,
        "pagesRead": len(notes),
        "matchedBy": "vision",
        "latencyMs": int((time.time() - t0) * 1000),
        "warnings": warnings,
    }
