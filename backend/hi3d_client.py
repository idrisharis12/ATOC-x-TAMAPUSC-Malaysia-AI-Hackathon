"""Hi3D Open REST API client for Pasang3D.

Request fields follow the official reference (checked 5 Dec 2026):
- POST /open-api/v1/auth/token           https://docs.hi3d.ai/en/api/api-reference/list/get-token
- POST /open-api/v1/submit-task          https://docs.hi3d.ai/en/api/api-reference/list/create-task
- POST /open-api/v1/split/create-task    https://docs.hi3d.ai/en/api/api-reference/list/split-create-task
- GET  /open-api/v1/[split/]query-task   https://docs.hi3d.ai/en/api/api-reference/list/query-task

How the flow works (all Hi3D jobs are asynchronous):
  1. get_access_token()   access key + secret key (Basic auth)  ->  Bearer token
  2. submit_*_task()      upload image or model                 ->  task_id
  3. wait_for_task()      poll query-task every few seconds     ->  state "success" + data.url
  4. data.url expires after 1 hour, so the pipeline downloads it at once (see asset_cache.py).

Keys are read from environment variables (loaded from the local .env). They are never logged
or returned to the frontend.
"""

from __future__ import annotations

import base64
import json
import mimetypes
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from typing import Any, Callable

from backend.asset_cache import DEFAULT_CACHE_ROOT, AssetCache, sanitize_segment, validate_remote_url

DEFAULT_API_BASE = "https://api.hitem3d.ai"

QUERY_ENDPOINTS = {
    "image": "/open-api/v1/query-task",  # image-to-3D and texturing share this path
    "split": "/open-api/v1/split/query-task",
    "depth": "/open-api/v1/depth/query-task",
    "multicolor": "/open-api/v1/multicolor/query-task",
    "embroidery": "/open-api/v1/embroidery/query-task",
}

# Hi3D expects an integer for the output format.
FORMAT_CODES = {"obj": 1, "glb": 2, "stl": 3, "fbx": 4, "usdz": 5, "3mf": 6}

# Valid resolution values per image-to-3D model (from the create-task reference).
MODEL_RESOLUTIONS = {
    "hitem3dv1.5": {"512", "1024", "1536", "1536pro"},
    "hitem3dv2.0": {"1536", "1536pro"},
    "hitem3dv2.1": {"1536fast", "1536pro"},
    "hi3dv3.0": {"2048quality", "2048master"},
}

SPLIT_TYPES = {"character", "general"}
SPLIT_LEVELS = {"low", "medium", "high"}
CHARACTER_TEMPLATES = {"a", "b", "c", "d", "e", "f"}  # a=6 parts ... f=2 parts
JOINT_TYPES = {"none", "ball", "dovetail", "pin"}
TERMINAL_STATES = {"success", "failed"}

# A transport sends one HTTP request and returns (status_code, body_bytes).
# Tests and mock mode swap in a fake one, so no real network is needed.
Transport = Callable[[str, str, dict[str, str], bytes | None, float], tuple[int, bytes]]


class Hi3DError(RuntimeError):
    """Hi3D answered with an error (bad keys, failed task, unexpected response)."""

    def __init__(self, message: str, code: Any = None, status: int | None = None) -> None:
        super().__init__(message)
        self.code = code
        self.status = status


class Hi3DTimeout(Hi3DError):
    """A task did not finish within the polling time limit."""


def urllib_transport(method: str, url: str, headers: dict[str, str], body: bytes | None, timeout: float) -> tuple[int, bytes]:
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()


def encode_multipart_form(
    fields: dict[str, Any],
    files: list[tuple[str, str, bytes]],
) -> tuple[bytes, str]:
    """Build a multipart/form-data body (the format Hi3D uses for uploads) with the stdlib only."""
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
        chunks.append(f'Content-Disposition: form-data; name="{field_name}"; filename="{safe_name}"\r\n'.encode("utf-8"))
        chunks.append(f"Content-Type: {ctype}\r\n\r\n".encode("utf-8"))
        chunks.append(content)
        chunks.append(b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


def build_split_fields(
    split_type: str = "general",
    level: str = "medium",
    template: str = "a",
    joint: str = "none",
    merge: str = "yes",
    output_format: str = "glb",
) -> dict[str, Any]:
    """Validate split options and return the exact form fields Hi3D expects.

    Per the docs, joints (ball / dovetail / pin) belong to the *character* split, which cuts a
    model with a template (a..f). The *general* split only takes a detail level and has no joint
    field, so asking for a joint with a general split is rejected here instead of being silently
    ignored by Hi3D.
    """
    if split_type not in SPLIT_TYPES:
        raise ValueError(f"splitType must be one of {sorted(SPLIT_TYPES)}, got {split_type!r}")
    if joint not in JOINT_TYPES:
        raise ValueError(f"joint must be one of {sorted(JOINT_TYPES)}, got {joint!r}")
    if merge not in {"yes", "no"}:
        raise ValueError(f"merge must be 'yes' or 'no', got {merge!r}")
    if output_format not in FORMAT_CODES:
        raise ValueError(f"format must be one of {sorted(FORMAT_CODES)}, got {output_format!r}")

    fields: dict[str, Any] = {"model": split_type, "format": FORMAT_CODES[output_format]}
    if split_type == "general":
        if level not in SPLIT_LEVELS:
            raise ValueError(f"level must be one of {sorted(SPLIT_LEVELS)}, got {level!r}")
        if joint != "none":
            raise ValueError(
                "Hi3D only adds ball/dovetail/pin joints to splitType 'character'. "
                "Use splitType 'character' with a template, or joint 'none' for a general split."
            )
        fields["level"] = level
    else:
        if template not in CHARACTER_TEMPLATES:
            raise ValueError(f"template must be one of {sorted(CHARACTER_TEMPLATES)}, got {template!r}")
        fields["part"] = template
        fields["joint"] = joint
        if joint != "none":
            fields["merge"] = merge
    return fields


class Hi3DClient:
    """Small, reusable Hi3D client: auth, submit, poll, download."""

    def __init__(
        self,
        access_key: str | None = None,
        secret_key: str | None = None,
        api_base: str | None = None,
        cache_root: Path | None = None,
        transport: Transport | None = None,
        sleep: Callable[[float], None] = time.sleep,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self.access_key = (access_key if access_key is not None else os.getenv("HI3D_ACCESS_KEY", "")).strip()
        self.secret_key = (secret_key if secret_key is not None else os.getenv("HI3D_SECRET_KEY", "")).strip()
        self.api_base = (api_base or os.getenv("HI3D_API_BASE", DEFAULT_API_BASE)).rstrip("/")
        self.cache = AssetCache(cache_root or DEFAULT_CACHE_ROOT)
        self.cache_root = self.cache.cache_root
        self.transport = transport or urllib_transport
        self._sleep = sleep
        self._clock = clock
        self._cached_token: str | None = None

    @property
    def is_configured(self) -> bool:
        return bool(self.access_key and self.secret_key)

    # ---- low-level HTTP ----------------------------------------------------------------------
    def _decode(self, status: int, raw: bytes) -> dict[str, Any]:
        try:
            payload = json.loads(raw.decode("utf-8") or "{}")
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise Hi3DError(f"Hi3D returned non-JSON (HTTP {status})", status=status) from exc
        if not isinstance(payload, dict):
            raise Hi3DError(f"Unexpected Hi3D response (HTTP {status})", status=status)
        return payload

    def _check(self, status: int, payload: dict[str, Any]) -> dict[str, Any]:
        # Hi3D can answer HTTP 200 with an error in the body, so check both.
        code = payload.get("code")
        if status >= 400 or (code is not None and code != 200):
            msg = payload.get("msg") or payload.get("message") or "unknown error"
            raise Hi3DError(f"Hi3D error {code}: {msg}", code=code, status=status)
        return payload

    def get_access_token(self, force_refresh: bool = False) -> str:
        """Exchange the access key + secret key for a Bearer token (cached until refreshed)."""
        if self._cached_token and not force_refresh:
            return self._cached_token
        if not self.is_configured:
            raise Hi3DError("Hi3D keys missing: set HI3D_ACCESS_KEY and HI3D_SECRET_KEY in your local .env")
        basic = base64.b64encode(f"{self.access_key}:{self.secret_key}".encode("utf-8")).decode("ascii")
        status, raw = self.transport(
            "POST",
            f"{self.api_base}/open-api/v1/auth/token",
            {"Authorization": f"Basic {basic}", "Content-Type": "application/json", "Accept": "application/json"},
            None,
            20,
        )
        payload = self._check(status, self._decode(status, raw))
        token = (payload.get("data") or {}).get("accessToken")
        if not token:
            raise Hi3DError("Hi3D auth returned no accessToken", code=payload.get("code"), status=status)
        self._cached_token = str(token)
        return self._cached_token

    def _authed(self, method: str, path: str, body: bytes | None = None, content_type: str | None = None, timeout: float = 30) -> dict[str, Any]:
        """Call an endpoint with the Bearer token; refresh the token once if Hi3D says 401."""
        for attempt in range(2):
            headers = {"Authorization": f"Bearer {self.get_access_token(force_refresh=attempt > 0)}", "Accept": "application/json"}
            if content_type:
                headers["Content-Type"] = content_type
            status, raw = self.transport(method, f"{self.api_base}{path}", headers, body, timeout)
            if status == 401 and attempt == 0:
                continue
            return self._check(status, self._decode(status, raw))
        raise Hi3DError("Hi3D rejected the refreshed token", status=401)

    # ---- tasks -------------------------------------------------------------------------------
    def submit_image_task(
        self,
        image_bytes: bytes,
        filename: str = "input.png",
        model: str = "hitem3dv2.1",
        resolution: str = "1536fast",
        output_format: str = "glb",
        request_type: int = 3,
        pbr: int = 1,
    ) -> str:
        """Start image-to-3D. Default is the fast, cheaper v2.1 model. Returns the task_id."""
        if model not in MODEL_RESOLUTIONS:
            raise ValueError(f"model must be one of {sorted(MODEL_RESOLUTIONS)}, got {model!r}")
        if resolution not in MODEL_RESOLUTIONS[model]:
            raise ValueError(f"resolution for {model} must be one of {sorted(MODEL_RESOLUTIONS[model])}, got {resolution!r}")
        if output_format not in FORMAT_CODES:
            raise ValueError(f"format must be one of {sorted(FORMAT_CODES)}, got {output_format!r}")
        if not image_bytes:
            raise ValueError("image is empty")
        body, ctype = encode_multipart_form(
            fields={
                "request_type": request_type,
                "model": model,
                "resolution": resolution,
                "format": FORMAT_CODES[output_format],
                "pbr": pbr,
            },
            files=[("images", filename, image_bytes)],
        )
        return self._task_id(self._authed("POST", "/open-api/v1/submit-task", body, ctype, timeout=60))

    def submit_split_task(
        self,
        mesh_url: str | None = None,
        mesh_bytes: bytes | None = None,
        mesh_filename: str = "model.glb",
        **split_options: Any,
    ) -> str:
        """Start a model split from a public https URL or an uploaded file. Returns the task_id.

        split_options: split_type, level, template, joint, merge, output_format (see build_split_fields).
        """
        fields = build_split_fields(**split_options)
        files: list[tuple[str, str, bytes]] = []
        if mesh_bytes:
            files.append(("mesh", mesh_filename, mesh_bytes))
        elif mesh_url:
            fields["mesh_url"] = validate_remote_url(mesh_url)
        else:
            raise ValueError("Provide a model: mesh_url (https) or mesh_bytes")
        body, ctype = encode_multipart_form(fields=fields, files=files)
        return self._task_id(self._authed("POST", "/open-api/v1/split/create-task", body, ctype, timeout=120))

    @staticmethod
    def _task_id(payload: dict[str, Any]) -> str:
        task_id = (payload.get("data") or {}).get("task_id")
        if not task_id:
            raise Hi3DError("Hi3D accepted the request but returned no task_id", code=payload.get("code"))
        return str(task_id)

    def query_task(self, task_id: str, task_kind: str = "image") -> dict[str, Any]:
        """One status check. Returns Hi3D's `data` object (state, url, cover_url, ...)."""
        if task_kind not in QUERY_ENDPOINTS:
            raise ValueError(f"Unsupported task_kind: {task_kind!r}")
        qs = urllib.parse.urlencode({"task_id": sanitize_segment(task_id, "task_id")})
        payload = self._authed("GET", f"{QUERY_ENDPOINTS[task_kind]}?{qs}", timeout=20)
        return payload.get("data") or {}

    def wait_for_task(
        self,
        task_id: str,
        task_kind: str = "image",
        poll_interval: float = 3.0,
        timeout: float = 180.0,
        on_update: Callable[[dict[str, Any]], None] | None = None,
    ) -> dict[str, Any]:
        """Poll until the task succeeds, fails, or the time limit passes."""
        deadline = self._clock() + timeout
        while True:
            data = self.query_task(task_id, task_kind)
            if on_update:
                on_update(data)
            state = data.get("state")
            if state == "success":
                return data
            if state == "failed":
                raise Hi3DError(f"Hi3D task {task_id} failed (credits are refunded by Hi3D)", code="task_failed")
            if self._clock() + poll_interval > deadline:
                raise Hi3DTimeout(f"Hi3D task {task_id} still '{state}' after {int(timeout)} s", code="timeout")
            self._sleep(poll_interval)

    # ---- downloads ---------------------------------------------------------------------------
    def fetch_bytes(self, url: str) -> bytes:
        status, raw = self.transport("GET", validate_remote_url(url), {}, None, 120)
        if status >= 400:
            raise Hi3DError(f"Download failed with HTTP {status}", status=status)
        return raw

    def resolve_cache_path(self, repair_id: str, filename: str) -> Path:
        return self.cache.resolve_path(repair_id, filename)

    def download_and_cache_asset(self, remote_url: str, repair_id: str, filename: str, **meta: Any) -> dict[str, Any]:
        """Save a 1-hour signed URL to web/public/cache/repairs/<repair_id>/ and record it in assets.json."""
        return self.cache.download(self.fetch_bytes, remote_url, repair_id, filename, **meta)
