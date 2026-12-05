"""Offline stand-in for the Hi3D API, used by tests and by HI3D_MOCK=1.

It answers the same endpoints with the same JSON shapes as the real API (per the docs), walks each
task through queueing -> processing -> success, and serves a small tetrahedron as the "result"
file (valid STL or GLB). This lets Idris build the frontend flow before real keys or credits are
used. Responses from this mock are always labelled mock=true by the pipeline: they are NOT real
Hi3D output.
"""

from __future__ import annotations

import json
import struct
import threading
import urllib.parse
import uuid
from typing import Any

MOCK_DOWNLOAD_HOST = "https://files.mock-hi3d.invalid"

_TETRA = [
    ((0, 0, 0), (1, 0, 0), (0, 1, 0)),
    ((0, 0, 0), (0, 0, 1), (1, 0, 0)),
    ((0, 0, 0), (0, 1, 0), (0, 0, 1)),
    ((1, 0, 0), (0, 0, 1), (0, 1, 0)),
]


def tetra_stl() -> bytes:
    lines = ["solid pasang3d_mock"]
    for a, b, c in _TETRA:
        lines.append("  facet normal 0 0 0\n    outer loop")
        for v in (a, b, c):
            lines.append(f"      vertex {v[0]} {v[1]} {v[2]}")
        lines.append("    endloop\n  endfacet")
    lines.append("endsolid pasang3d_mock")
    return ("\n".join(lines) + "\n").encode("ascii")


def tetra_glb() -> bytes:
    verts = [v for tri in _TETRA for v in tri]
    bin_data = b"".join(struct.pack("<3f", *v) for v in verts)
    gltf = {
        "asset": {"version": "2.0", "generator": "pasang3d-mock"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}],
        "buffers": [{"byteLength": len(bin_data)}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": len(bin_data)}],
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": len(verts), "type": "VEC3", "min": [0, 0, 0], "max": [1, 1, 1]}
        ],
    }
    json_chunk = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    json_chunk += b" " * (-len(json_chunk) % 4)
    bin_data += b"\x00" * (-len(bin_data) % 4)
    total = 12 + 8 + len(json_chunk) + 8 + len(bin_data)
    return (
        struct.pack("<4sII", b"glTF", 2, total)
        + struct.pack("<I4s", len(json_chunk), b"JSON")
        + json_chunk
        + struct.pack("<I4s", len(bin_data), b"BIN\x00")
        + bin_data
    )


FORMAT_BY_CODE = {"1": "obj", "2": "glb", "3": "stl", "4": "fbx", "5": "usdz", "6": "3mf"}


class MockHi3DTransport:
    """Callable with the same signature as hi3d_client.urllib_transport."""

    def __init__(self, polls_until_success: int = 2, fail_tasks: bool = False) -> None:
        self.polls_until_success = polls_until_success
        self.fail_tasks = fail_tasks
        self.calls: list[dict[str, Any]] = []
        self._tasks: dict[str, dict[str, Any]] = {}
        self._lock = threading.Lock()

    @staticmethod
    def _json(payload: dict[str, Any], status: int = 200) -> tuple[int, bytes]:
        return status, json.dumps(payload).encode("utf-8")

    @staticmethod
    def _form_format(body: bytes | None) -> str:
        # Pull the integer `format` field out of the multipart body (mock only needs this one).
        text = (body or b"").decode("latin-1")
        marker = 'name="format"\r\n\r\n'
        if marker in text:
            return FORMAT_BY_CODE.get(text.split(marker, 1)[1].split("\r\n", 1)[0].strip(), "obj")
        return "obj"

    def __call__(self, method: str, url: str, headers: dict[str, str], body: bytes | None, timeout: float) -> tuple[int, bytes]:
        parsed = urllib.parse.urlparse(url)
        self.calls.append({"method": method, "path": parsed.path, "headers": dict(headers), "body": body})

        if url.startswith(MOCK_DOWNLOAD_HOST):
            return 200, tetra_glb() if parsed.path.endswith(".glb") else tetra_stl()
        if parsed.path == "/open-api/v1/auth/token":
            if not headers.get("Authorization", "").startswith("Basic "):
                return self._json({"code": 40010000, "msg": "client credentials are invalid"}, 401)
            return self._json({"code": 200, "data": {"accessToken": "mock-token", "tokenType": "Bearer"}, "msg": "success"})
        if headers.get("Authorization") != "Bearer mock-token":
            return self._json({"code": 401, "msg": "unauthorized"}, 401)
        if parsed.path in ("/open-api/v1/submit-task", "/open-api/v1/split/create-task"):
            task_id = uuid.uuid4().hex
            with self._lock:
                self._tasks[task_id] = {"polls": 0, "format": self._form_format(body)}
            return self._json({"code": 200, "data": {"task_id": task_id, "state": "queueing"}, "msg": "success"})
        if parsed.path.endswith("query-task"):
            task_id = urllib.parse.parse_qs(parsed.query).get("task_id", [""])[0]
            with self._lock:
                task = self._tasks.get(task_id)
                if task is None:
                    return self._json({"code": 5001001, "msg": "generate failed"})
                task["polls"] += 1
                polls = task["polls"]
            if self.fail_tasks and polls >= self.polls_until_success:
                return self._json({"code": 200, "data": {"task_id": task_id, "state": "failed", "credits_consumed": 0}, "msg": "success"})
            if polls < self.polls_until_success:
                state = "queueing" if polls == 1 else "processing"
                return self._json({"code": 200, "data": {"task_id": task_id, "state": state}, "msg": "success"})
            fmt = task["format"]
            return self._json(
                {
                    "code": 200,
                    "data": {
                        "task_id": task_id,
                        "state": "success",
                        "id": f"result-{task_id[:8]}",
                        "credits_consumed": 0,
                        "url": f"{MOCK_DOWNLOAD_HOST}/{task_id}/result.{fmt}?expires=3600",
                        "cover_url": None,
                    },
                    "msg": "success",
                }
            )
        return self._json({"code": 404, "msg": "not found"}, 404)
