"""Repair photo / barcode / error-code analyzer for Pasang3D.

Loads the verified Malaysian repair manifest from web/public/cache/repairs/manifest.json.
Supports optional live Vision LLM classification via OpenAI-compatible API when VISION_API_KEY
is set, and falls back deterministically (<5ms) to keyword/error-code matching for Audi 6 offline demos.
"""

from __future__ import annotations

import json
import os
import time
import urllib.request
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MANIFEST_PATH = REPO_ROOT / "web" / "public" / "cache" / "repairs" / "manifest.json"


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


def _classify_via_vision_api(
    sessions: list[dict[str, Any]],
    query_text: str,
    error_code: str,
    image_b64: str | None,
) -> str | None:
    """Ask an OpenAI-compatible Vision LLM to pick the best session id when liveApi=True."""
    api_key = os.getenv("VISION_API_KEY", "").strip()
    if not api_key:
        return None
    base_url = os.getenv("VISION_API_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.getenv("VISION_MODEL", "gpt-4o-mini").strip()

    catalog = [
        {"id": s["id"], "applianceName": s["applianceName"], "errorCode": s.get("errorCode", "")}
        for s in sessions
    ]
    user_content: list[dict[str, Any]] = [
        {
            "type": "text",
            "text": (
                "Return JSON only: {\"sessionId\": \"<best matching id>\"}. "
                f"Query: {query_text!r}, ErrorCode: {error_code!r}. "
                f"Catalog: {json.dumps(catalog)}"
            ),
        }
    ]
    if image_b64:
        url = image_b64 if image_b64.startswith("data:") else f"data:image/jpeg;base64,{image_b64}"
        user_content.append({"type": "image_url", "image_url": {"url": url}})

    req = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps(
            {
                "model": model,
                "temperature": 0,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": "You classify appliance & flat-pack repair inputs."},
                    {"role": "user", "content": user_content},
                ],
            }
        ).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    content = payload["choices"][0]["message"]["content"]
    parsed = json.loads(content)
    return parsed.get("sessionId")


def analyze_repair_input(
    query_text: str = "",
    error_code: str = "",
    image_name: str = "",
    image_b64: str | None = None,
    live_api: bool = False,
    manifest_path: Path | None = None,
) -> dict[str, Any]:
    """Identify the best matching 3D repair session and return latency + match telemetry."""
    started = time.perf_counter()
    sessions = load_manifest(manifest_path)

    matched_by = "instant-cache-heuristic"
    chosen: dict[str, Any] | None = None

    if live_api and os.getenv("VISION_API_KEY", "").strip():
        try:
            predicted_id = _classify_via_vision_api(sessions, query_text, error_code, image_b64)
            chosen = next((s for s in sessions if s["id"] == predicted_id), None)
            if chosen is not None:
                matched_by = "vision-llm-api"
        except Exception:
            # Graceful fallback to instant verified cache if venue Wi-Fi or Vision API fails
            chosen = None

    if chosen is None:
        haystack = " ".join([query_text or "", error_code or "", image_name or ""]).lower()
        scored = sorted(
            ((_score_session(s, haystack), idx, s) for idx, s in enumerate(sessions)),
            key=lambda item: (-item[0], item[1]),
        )
        top_score, _, top_session = scored[0]
        chosen = top_session
        if top_score == 0:
            matched_by = "default-hero-fallback"

    latency_ms = round((time.perf_counter() - started) * 1000.0, 2)
    return {
        "session": chosen,
        "matchedBy": matched_by,
        "latencyMs": latency_ms,
    }
