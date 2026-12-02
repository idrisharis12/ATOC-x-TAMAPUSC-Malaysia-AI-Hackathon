"""Hi3D Open REST API client and 1-hour expiring asset local cacher for Pasang3D.

Endpoints documented in docs/HI3D_TRACK_GUIDE.md:
- POST /open-api/v1/auth/token
- POST /open-api/v1/submit-task
- POST /open-api/v1/split/create-task
- GET  /open-api/v1/query-task
- GET  /open-api/v1/split/query-task
- GET  /open-api/v1/depth/query-task
- GET  /open-api/v1/multicolor/query-task
"""

from __future__ import annotations

import base64
import hashlib
import json
import mimetypes
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from typing import Any

DEFAULT_API_BASE = "https://api.hitem3d.ai"
REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CACHE_ROOT = REPO_ROOT / "web" / "public" / "cache" / "repairs"

QUERY_ENDPOINTS = {
    "image": "/open-api/v1/query-task",
    "split": "/open-api/v1/split/query-task",
    "depth": "/open-api/v1/depth/query-task",
    "multicolor": "/open-api/v1/multicolor/query-task",
    "embroidery": "/open-api/v1/embroidery/query-task",
}

SAFE_SEGMENT_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$")


def sanitize_segment(segment: str, field_name: str = "segment") -> str:
    """Reject path traversal or unsafe characters in cache paths."""
    cleaned = segment.strip()
    if not cleaned or ".." in cleaned or "/" in cleaned or "\\" in cleaned:
        raise ValueError(f"Unsafe {field_name}: {segment!r}")
    if not SAFE_SEGMENT_RE.match(cleaned):
        raise ValueError(f"Invalid characters in {field_name}: {segment!r}")
    return cleaned


def validate_remote_url(url: str) -> str:
    """Allow only HTTPS remote download URLs."""
    parsed = urllib.parse.urlparse(url.strip())
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError(f"Only https:// asset URLs are permitted, got: {url!r}")
    return url.strip()


def encode_multipart_form(
    fields: dict[str, str],
    files: list[tuple[str, str, bytes]],
) -> tuple[bytes, str]:
    """Build an RFC-7578 multipart/form-data payload using stdlib only."""
    boundary = f"----Pasang3DBoundary{uuid.uuid4().hex}"
    chunks: list[bytes] = []

    for key, value in fields.items():
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(f'Content-Disposition: form-data; name="{key}"\r\n\r\n'.encode("utf-8"))
        chunks.append(str(value).encode("utf-8"))
        chunks.append(b"\r\n")

    for field_name, filename, content in files:
        safe_name = sanitize_segment(Path(filename).name, "filename")
        ctype = mimetypes.guess_type(safe_name)[0] or "application/octet-stream"
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(
            f'Content-Disposition: form-data; name="{field_name}"; filename="{safe_name}"\r\n'.encode("utf-8")
        )
        chunks.append(f"Content-Type: {ctype}\r\n\r\n".encode("utf-8"))
        chunks.append(content)
        chunks.append(b"\r\n")

    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


class Hi3DClient:
    """Programmatic client for Hi3D Open REST API + local 1-hour URL caching."""

    def __init__(
        self,
        access_key: str | None = None,
        secret_key: str | None = None,
        api_base: str | None = None,
        cache_root: Path | None = None,
    ) -> None:
        self.access_key = (access_key if access_key is not None else os.getenv("HI3D_ACCESS_KEY", "")).strip()
        self.secret_key = (secret_key if secret_key is not None else os.getenv("HI3D_SECRET_KEY", "")).strip()
        self.api_base = (api_base or os.getenv("HI3D_API_BASE", DEFAULT_API_BASE)).rstrip("/")
        self.cache_root = Path(cache_root) if cache_root else DEFAULT_CACHE_ROOT
        self._cached_token: str | None = None

    @property
    def is_configured(self) -> bool:
        return bool(self.access_key and self.secret_key)

    def _require_credentials(self) -> None:
        if not self.is_configured:
            raise RuntimeError("Hi3D credentials missing: set HI3D_ACCESS_KEY and HI3D_SECRET_KEY in .env")

    def get_access_token(self, force_refresh: bool = False) -> str:
        """Exchange Basic auth access/secret keys for a Bearer token."""
        if self._cached_token and not force_refresh:
            return self._cached_token
        self._require_credentials()
        basic = base64.b64encode(f"{self.access_key}:{self.secret_key}".encode("utf-8")).decode("ascii")
        req = urllib.request.Request(
            f"{self.api_base}/open-api/v1/auth/token",
            data=b"{}",
            method="POST",
            headers={
                "Authorization": f"Basic {basic}",
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        token = (payload.get("data") or {}).get("accessToken")
        if not token:
            raise RuntimeError(f"Hi3D auth failed: {payload}")
        self._cached_token = str(token)
        return self._cached_token

    def submit_image_task(
        self,
        image_bytes: bytes,
        filename: str = "input.png",
        model: str = "hitem3dv2.1",
        resolution: str = "1024",
        export_format: str = "glb",
        request_type: str = "3",
        pbr: str = "1",
    ) -> dict[str, Any]:
        """Submit an async image-to-3D generation task."""
        token = self.get_access_token()
        body, content_type = encode_multipart_form(
            fields={
                "request_type": request_type,
                "model": model,
                "resolution": resolution,
                "export_format": export_format,
                "pbr": pbr,
            },
            files=[("images", filename, image_bytes)],
        )
        req = urllib.request.Request(
            f"{self.api_base}/open-api/v1/submit-task",
            data=body,
            method="POST",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": content_type,
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def submit_split_task(
        self,
        model_url: str,
        joint_type: str = "pin",
        detail_level: str = "medium",
        merge_joints: str = "no",
    ) -> dict[str, Any]:
        """Submit a Hi3D Model Splitting & Mechanical Joints task (/open-api/v1/split/create-task)."""
        if joint_type not in {"pin", "ball", "dovetail"}:
            raise ValueError(f"Unsupported joint_type: {joint_type!r}")
        if detail_level not in {"low", "medium", "high"}:
            raise ValueError(f"Unsupported detail_level: {detail_level!r}")
        if merge_joints not in {"yes", "no"}:
            raise ValueError(f"Unsupported merge_joints: {merge_joints!r}")

        token = self.get_access_token()
        payload = {
            "model_url": validate_remote_url(model_url),
            "joint_type": joint_type,
            "general_split_detail_level": detail_level,
            "merge_joints": merge_joints,
        }
        req = urllib.request.Request(
            f"{self.api_base}/open-api/v1/split/create-task",
            data=json.dumps(payload).encode("utf-8"),
            method="POST",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def query_task(self, task_id: str, task_kind: str = "image") -> dict[str, Any]:
        """Poll Hi3D task status by task kind (image | split | depth | multicolor | embroidery)."""
        if task_kind not in QUERY_ENDPOINTS:
            raise ValueError(f"Unsupported task_kind: {task_kind!r}")
        safe_task = sanitize_segment(task_id, "task_id")
        token = self.get_access_token()
        qs = urllib.parse.urlencode({"task_id": safe_task})
        req = urllib.request.Request(
            f"{self.api_base}{QUERY_ENDPOINTS[task_kind]}?{qs}",
            method="GET",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def resolve_cache_path(self, repair_id: str, filename: str) -> Path:
        """Return a safe local cache path inside web/public/cache/repairs/<repair_id>/<filename>."""
        safe_repair = sanitize_segment(repair_id, "repair_id")
        safe_file = sanitize_segment(filename, "filename")
        target = (self.cache_root / safe_repair / safe_file).resolve()
        root_resolved = self.cache_root.resolve()
        if root_resolved not in target.parents:
            raise ValueError("Resolved path escapes cache root")
        return target

    def download_and_cache_asset(self, remote_url: str, repair_id: str, filename: str) -> dict[str, Any]:
        """Immediately persist Hi3D's 1-hour expiring result URL to local static cache."""
        safe_url = validate_remote_url(remote_url)
        target = self.resolve_cache_path(repair_id, filename)
        target.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(safe_url, method="GET")
        with urllib.request.urlopen(req, timeout=45) as resp:
            raw = resp.read()
        target.write_bytes(raw)
        digest = hashlib.sha256(raw).hexdigest()
        return {
            "cachedPath": str(target),
            "publicUrl": f"/cache/repairs/{sanitize_segment(repair_id, 'repair_id')}/{sanitize_segment(filename, 'filename')}",
            "bytes": len(raw),
            "sha256": digest,
        }
