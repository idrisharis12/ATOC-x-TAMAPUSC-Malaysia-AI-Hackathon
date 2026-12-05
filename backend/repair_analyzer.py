"""Repair photo / barcode / error-code analyzer for Pasang3D (POST /api/analyze-repair).

Two ways to diagnose, tried in order:
1. Live vision LLM (when the request sets liveApi=true and VISION_API_KEY is set). Pasang3D uses
   ILMU (https://api.ilmu.ai/v1), which speaks the OpenAI chat-completions format, so any
   OpenAI-compatible endpoint also works by changing VISION_API_BASE_URL and VISION_MODEL.
   The model reads the photo (error code on a display, barcode, broken part) and returns JSON.
2. Keyword / error-code matching against the 3 verified demo repairs in manifest.json (<5 ms,
   works with no network). Used when the LLM is off, slow, or fails, and marked fallback=true.

The response keeps the original camelCase fields the frontend already reads (session, matchedBy,
latencyMs) and adds Issue #17's snake_case summary fields next to them.
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MANIFEST_PATH = REPO_ROOT / "web" / "public" / "cache" / "repairs" / "manifest.json"
DEFAULT_VISION_BASE_URL = "https://api.ilmu.ai/v1"
DEFAULT_VISION_MODEL = "ilmu-mini-v3.3"
SUPPORTED_LANGS = ("en", "ms", "zh")


def load_manifest(manifest_path: Path | None = None) -> list[dict[str, Any]]:
    path = Path(manifest_path) if manifest_path else DEFAULT_MANIFEST_PATH
    data = json.loads(path.read_text(encoding="utf-8"))
    sessions = data.get("sessions")
    if not isinstance(sessions, list) or not sessions:
        raise ValueError(f"Manifest at {path} contains no repair sessions")
    return sessions


def _score_session(session: dict[str, Any], haystack: str) -> int:
    score = 0
    error_code = str(session.get("errorCode", "")).lower()
    if error_code and error_code in haystack:
        score += 10
    if str(session.get("id", "")).lower() in haystack:
        score += 8
    for kw in session.get("keywords", []):
        token = str(kw).lower().strip()
        if token and token in haystack:
            score += 3
    if str(session.get("applianceName", "")).lower() in haystack:
        score += 5
    return score


def _extract_json(text: str) -> dict[str, Any]:
    """Parse the model's reply; tolerate ```json fences or text around the object."""
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if not match:
            raise ValueError("Vision model reply contained no JSON object")
        parsed = json.loads(match.group(0))
    if not isinstance(parsed, dict):
        raise ValueError("Vision model reply was not a JSON object")
    return parsed


def _post_chat(base_url: str, api_key: str, body: dict[str, Any], timeout: float) -> dict[str, Any]:
    req = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps(body).encode("utf-8"),
        method="POST",
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _classify_via_vision_api(
    sessions: list[dict[str, Any]],
    query_text: str,
    error_code: str,
    image_b64: str | None,
) -> dict[str, Any] | None:
    """Ask the vision LLM to read the input and pick the best demo repair. Returns its JSON or None."""
    api_key = os.getenv("VISION_API_KEY", "").strip()
    if not api_key:
        return None
    base_url = os.getenv("VISION_API_BASE_URL", DEFAULT_VISION_BASE_URL).rstrip("/")
    model = os.getenv("VISION_MODEL", DEFAULT_VISION_MODEL).strip()
    timeout = float(os.getenv("VISION_TIMEOUT_SECONDS", "8"))

    catalog = [
        {"id": s["id"], "applianceName": s["applianceName"], "errorCode": s.get("errorCode", ""), "category": s.get("category", "")}
        for s in sessions
    ]
    instructions = (
        "Read the user's photo and text about a broken appliance or furniture part. "
        "If the photo shows an error code, model number or barcode, read it exactly. "
        "Reply with JSON only, no other text: "
        '{"sessionId": "<id from catalog or null>", "applianceName": "<brand and model if visible>", '
        '"detectedErrorCode": "<code or null>", "diagnosis": "<one sentence, English>", "confidence": <0..1>}. '
        f"User text: {query_text!r}. Error code typed by user: {error_code!r}. Catalog: {json.dumps(catalog)}"
    )
    content: list[dict[str, Any]] = [{"type": "text", "text": instructions}]
    if image_b64:
        url = image_b64 if image_b64.startswith("data:") else f"data:image/jpeg;base64,{image_b64}"
        content.append({"type": "image_url", "image_url": {"url": url}})
    body: dict[str, Any] = {
        "model": model,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You diagnose Malaysian household appliance and flat-pack furniture repairs."},
            {"role": "user", "content": content},
        ],
    }
    try:
        payload = _post_chat(base_url, api_key, body, timeout)
    except urllib.error.HTTPError as exc:
        if exc.code != 400:
            raise
        # Some providers reject response_format; retry once without it and parse the text.
        body.pop("response_format")
        payload = _post_chat(base_url, api_key, body, timeout)
    return _extract_json(payload["choices"][0]["message"]["content"])


def _pick(localized: Any, lang: str) -> str:
    if isinstance(localized, dict):
        return str(localized.get(lang) or localized.get("en") or "")
    return str(localized or "")


def build_issue_fields(session: dict[str, Any], vision: dict[str, Any] | None, lang: str) -> dict[str, Any]:
    """Flat snake_case summary requested in Issue #17, derived from the session (+ vision if any)."""
    vision = vision or {}
    fix = session.get("printableFix") or {}
    pla = fix.get("estimatedCostMyr")
    oem = fix.get("oemReplacementMyr")
    return {
        "appliance_name": vision.get("applianceName") or session.get("applianceName"),
        "error_code": vision.get("detectedErrorCode") or session.get("errorCode"),
        "error_diagnosis": vision.get("diagnosis") or _pick(session.get("summary"), lang),
        "steps": [
            {
                "step_number": step.get("stepNumber"),
                "part_id": step.get("targetPartId"),
                "action_icon": step.get("actionIcon"),
                "instruction": _pick(step.get("instruction"), lang),
                "warning": _pick(step.get("warningBadge"), lang) or None,
            }
            for step in session.get("steps", [])
        ],
        "replacement_part_id": fix.get("partId"),
        "replacement_part_stl_url": fix.get("stlUrl"),
        "estimated_pla_myr": pla,
        "oem_price_myr": oem,
        "savings_myr": round(oem - pla, 2) if isinstance(pla, (int, float)) and isinstance(oem, (int, float)) else None,
    }


def analyze_repair_input(
    query_text: str = "",
    error_code: str = "",
    image_name: str = "",
    image_b64: str | None = None,
    live_api: bool = False,
    manifest_path: Path | None = None,
    lang: str = "en",
) -> dict[str, Any]:
    """Identify the best matching repair and return the session plus Issue #17 summary fields."""
    started = time.perf_counter()
    sessions = load_manifest(manifest_path)
    lang = lang if lang in SUPPORTED_LANGS else "en"
    warnings: list[str] = []

    matched_by = "instant-cache-heuristic"
    chosen: dict[str, Any] | None = None
    vision: dict[str, Any] | None = None
    confidence: float | None = None

    if live_api:
        if not os.getenv("VISION_API_KEY", "").strip():
            warnings.append("Vision API key not set; used offline matching.")
        else:
            try:
                vision = _classify_via_vision_api(sessions, query_text, error_code, image_b64)
                chosen = next((s for s in sessions if s["id"] == (vision or {}).get("sessionId")), None)
                if chosen is not None:
                    matched_by = "vision-llm-api"
                    raw_conf = (vision or {}).get("confidence")
                    confidence = float(raw_conf) if isinstance(raw_conf, (int, float)) else None
                else:
                    warnings.append("Vision model did not match a known repair; used offline matching.")
            except Exception as exc:  # network, timeout, bad JSON: never break the demo
                warnings.append(f"Vision API failed ({type(exc).__name__}); used offline matching.")
                vision = None

    if chosen is None:
        haystack = " ".join([query_text or "", error_code or "", image_name or "", str((vision or {}).get("detectedErrorCode") or "")]).lower()
        scored = sorted(
            ((_score_session(s, haystack), idx, s) for idx, s in enumerate(sessions)),
            key=lambda item: (-item[0], item[1]),
        )
        top_score, _, chosen = scored[0]
        if top_score == 0:
            matched_by = "default-hero-fallback"
            warnings.append("No keyword matched; showing the default demo repair.")
        # Only trust vision text that describes the session we actually show.
        vision = None

    result = {
        "session": chosen,
        "matchedBy": matched_by,
        "fallback": live_api and matched_by != "vision-llm-api",  # asked for live AI but used the cache
        "confidence": confidence,
        "warnings": warnings,
        **build_issue_fields(chosen, vision, lang),
    }
    result["latencyMs"] = round((time.perf_counter() - started) * 1000.0, 2)
    return result
