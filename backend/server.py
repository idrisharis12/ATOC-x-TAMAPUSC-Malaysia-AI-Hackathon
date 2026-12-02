#!/usr/bin/env python3
"""Zero-dependency HTTP REST server for Pasang3D backend (Python 3.10–3.15).

Endpoints:
- GET  /api/health
- GET  /api/repairs
- POST /api/analyze-repair
- POST /api/hi3d/split
- GET  /api/hi3d/task?task_id=<id>&kind=<image|split|depth>
"""

from __future__ import annotations

import json
import os
import sys
import urllib.parse
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

REPO_ROOT = str(Path(__file__).resolve().parents[1])
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from backend.hi3d_client import Hi3DClient
from backend.repair_analyzer import analyze_repair_input, load_manifest


def load_dotenv(env_path: Path | None = None) -> int:
    """Load KEY=VALUE pairs from .env into os.environ without overwriting existing vars."""
    target = env_path or (Path(REPO_ROOT) / ".env")
    if not target.is_file():
        return 0
    loaded = 0
    for raw_line in target.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val
            loaded += 1
    return loaded


class Pasang3DRequestHandler(BaseHTTPRequestHandler):
    server_version = "Pasang3D/1.0"

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        if length > 12 * 1024 * 1024:
            raise ValueError("Payload exceeds 12 MB limit")
        raw = self.rfile.read(length).decode("utf-8")
        parsed = json.loads(raw)
        if not isinstance(parsed, dict):
            raise ValueError("JSON request body must be an object")
        return parsed

    def log_message(self, format: str, *args: Any) -> None:
        if os.getenv("PASANG3D_QUIET_LOGS") == "1":
            return
        super().log_message(format, *args)

    def do_OPTIONS(self) -> None:
        self._send_json(HTTPStatus.OK, {"ok": True})

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            client = Hi3DClient()
            sessions = load_manifest()
            self._send_json(
                HTTPStatus.OK,
                {
                    "status": "ok",
                    "service": "pasang3d-backend",
                    "hi3dConfigured": client.is_configured,
                    "visionConfigured": bool(os.getenv("VISION_API_KEY", "").strip()),
                    "cachedRepairs": len(sessions),
                },
            )
            return

        if path == "/api/repairs":
            sessions = load_manifest()
            self._send_json(HTTPStatus.OK, {"sessions": sessions})
            return

        if path == "/api/hi3d/task":
            task_id = (qs.get("task_id") or [""])[0]
            kind = (qs.get("kind") or ["split"])[0]
            if not task_id:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "task_id query parameter is required"})
                return
            client = Hi3DClient()
            if not client.is_configured:
                self._send_json(
                    HTTPStatus.SERVICE_UNAVAILABLE,
                    {"error": "Hi3D API credentials not configured in .env; use Instant Verified Cache mode."},
                )
                return
            try:
                result = client.query_task(task_id=task_id, task_kind=kind)
                self._send_json(HTTPStatus.OK, result)
            except Exception as exc:
                self._send_json(HTTPStatus.BAD_GATEWAY, {"error": str(exc)})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Unknown route: {path}"})

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"

        try:
            body = self._read_json_body()
        except ValueError as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            return

        if path == "/api/analyze-repair":
            result = analyze_repair_input(
                query_text=str(body.get("query", "")),
                error_code=str(body.get("errorCode", "")),
                image_name=str(body.get("imageName", "")),
                image_b64=body.get("imageBase64"),
                live_api=bool(body.get("liveApi", False)),
            )
            self._send_json(HTTPStatus.OK, result)
            return

        if path == "/api/hi3d/split":
            client = Hi3DClient()
            if not client.is_configured:
                self._send_json(
                    HTTPStatus.SERVICE_UNAVAILABLE,
                    {"error": "Hi3D API credentials not configured in .env; set HI3D_ACCESS_KEY and HI3D_SECRET_KEY."},
                )
                return
            try:
                result = client.submit_split_task(
                    model_url=str(body.get("modelUrl", "")),
                    joint_type=str(body.get("jointType", "pin")),
                    detail_level=str(body.get("detailLevel", "medium")),
                    merge_joints=str(body.get("mergeJoints", "no")),
                )
                self._send_json(HTTPStatus.OK, result)
            except ValueError as exc:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            except Exception as exc:
                self._send_json(HTTPStatus.BAD_GATEWAY, {"error": str(exc)})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Unknown route: {path}"})


def create_server(host: str = "127.0.0.1", port: int = 8765) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), Pasang3DRequestHandler)


def main() -> None:
    load_dotenv()
    host = os.getenv("PASANG3D_BACKEND_HOST", "127.0.0.1")
    port = int(os.getenv("PASANG3D_BACKEND_PORT", "8765"))
    server = create_server(host, port)
    print(f"Pasang3D backend listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
