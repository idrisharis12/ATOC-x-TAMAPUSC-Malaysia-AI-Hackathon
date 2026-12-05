"""Hi3D jobs: submit -> poll -> download into the cache, run in the background.

The HTTP request that starts a job returns at once with a jobId (HTTP 202). The real work runs on
a background thread, and the frontend polls GET /api/jobs/<jobId> every ~3 s.

Demo reliability rule: if Hi3D is not configured, fails, or times out, the job finishes with the
newest file already in the cache for that repair and is marked fallback=true. The demo always has
something to show.
"""

from __future__ import annotations

import os
import threading
import time
import uuid
from typing import Any, Callable

from backend.asset_cache import sanitize_segment
from backend.hi3d_client import FORMAT_CODES, MODEL_RESOLUTIONS, Hi3DClient, Hi3DError, build_split_fields
from backend.hi3d_mock import MockHi3DTransport

_MOCK_TRANSPORT = MockHi3DTransport()


def hi3d_mode() -> str:
    """'mock' when HI3D_MOCK=1, 'live' when keys are set, otherwise 'off' (cache only)."""
    if os.getenv("HI3D_MOCK", "").strip() == "1":
        return "mock"
    return "live" if Hi3DClient().is_configured else "off"


def make_client() -> Hi3DClient:
    if hi3d_mode() == "mock":
        return Hi3DClient(access_key="mock", secret_key="mock", api_base="https://mock-hi3d.invalid", transport=_MOCK_TRANSPORT)
    return Hi3DClient()


class JobStore:
    """Jobs kept in memory (enough for a demo; they reset when the server restarts)."""

    def __init__(self) -> None:
        self._jobs: dict[str, dict[str, Any]] = {}
        self._lock = threading.Lock()

    def create(self, kind: str, repair_id: str) -> dict[str, Any]:
        job = {
            "jobId": f"{kind}-{uuid.uuid4().hex[:12]}",
            "kind": kind,
            "repairId": repair_id,
            "state": "queueing",
            "hi3dTaskId": None,
            "assets": [],
            "fallback": False,
            "mock": hi3d_mode() == "mock",
            "error": None,
            "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        with self._lock:
            self._jobs[job["jobId"]] = job
        return dict(job)

    def update(self, job_id: str, **changes: Any) -> None:
        with self._lock:
            self._jobs[job_id].update(changes)

    def get(self, job_id: str) -> dict[str, Any] | None:
        with self._lock:
            job = self._jobs.get(job_id)
            return dict(job) if job else None


JOBS = JobStore()


def _fallback(client: Hi3DClient, job_id: str, repair_id: str, fmt: str, kind: str, error: str) -> None:
    include_mock = bool((JOBS.get(job_id) or {}).get("mock"))
    cached = client.cache.find_asset(repair_id, fmt, kind, include_mock) or client.cache.find_asset(repair_id, fmt, None, include_mock)
    if cached:
        JOBS.update(job_id, state="success", assets=[cached], fallback=True, error=error)
    else:
        JOBS.update(job_id, state="failed", fallback=True, error=f"{error}; no cached {fmt} for {repair_id}")


def _run(job_id: str, repair_id: str, task_kind: str, asset_kind: str, fmt: str, submit: Callable[[Hi3DClient], str], client: Hi3DClient) -> None:
    try:
        if not client.is_configured:
            raise Hi3DError("Hi3D keys not configured")
        task_id = submit(client)
        JOBS.update(job_id, hi3dTaskId=task_id)
        data = client.wait_for_task(
            task_id,
            task_kind,
            poll_interval=float(os.getenv("HI3D_POLL_SECONDS", "3")),
            timeout=float(os.getenv("HI3D_TIMEOUT_SECONDS", "180")),
            # Hi3D "success" only means the file is ready to download; stay "processing" until it is cached.
            on_update=lambda d: JOBS.update(job_id, state="processing" if d.get("state") == "success" else (d.get("state") or "processing")),
        )
        # Download immediately: Hi3D's url expires one hour after success.
        meta = {"kind": asset_kind, "format": fmt, "hi3dTaskId": task_id, "creditsConsumed": data.get("credits_consumed"), "mock": JOBS.get(job_id)["mock"] or None}
        assets = [client.download_and_cache_asset(data["url"], repair_id, f"{asset_kind}-{task_id[:8]}.{fmt}", **meta)]
        if data.get("cover_url"):
            try:
                assets.append(client.download_and_cache_asset(data["cover_url"], repair_id, f"{asset_kind}-{task_id[:8]}-cover.png", kind="cover", format="png", hi3dTaskId=task_id))
            except (Hi3DError, ValueError, OSError):
                pass  # a missing preview image is not worth failing the job
        JOBS.update(job_id, state="success", assets=assets, creditsConsumed=data.get("credits_consumed"))
    except KeyError:
        _fallback(client, job_id, repair_id, fmt, asset_kind, "Hi3D success response had no url")
    except (Hi3DError, ValueError, OSError) as exc:
        _fallback(client, job_id, repair_id, fmt, asset_kind, str(exc))


def _start(kind: str, repair_id: str, task_kind: str, asset_kind: str, fmt: str, submit: Callable[[Hi3DClient], str], client: Hi3DClient | None, background: bool) -> dict[str, Any]:
    sanitize_segment(repair_id, "repairId")
    job = JOBS.create(kind, repair_id)
    args = (job["jobId"], repair_id, task_kind, asset_kind, fmt, submit, client or make_client())
    if background:
        threading.Thread(target=_run, args=args, daemon=True).start()
    else:
        _run(*args)
    return JOBS.get(job["jobId"]) or job


def start_generate_job(repair_id: str, image_bytes: bytes, filename: str = "input.png", model: str = "hitem3dv2.1", resolution: str = "1536fast", output_format: str = "glb", client: Hi3DClient | None = None, background: bool = True) -> dict[str, Any]:
    """Image -> 3D model. Arguments are validated before the job starts (ValueError = HTTP 400)."""
    if model not in MODEL_RESOLUTIONS or resolution not in MODEL_RESOLUTIONS[model]:
        raise ValueError(f"Invalid model/resolution: {model}/{resolution}")
    if output_format not in FORMAT_CODES:
        raise ValueError(f"Invalid format: {output_format}")
    if not image_bytes:
        raise ValueError("imageBase64 is required")

    def submit(c: Hi3DClient) -> str:
        return c.submit_image_task(image_bytes, filename=filename, model=model, resolution=resolution, output_format=output_format)

    return _start("generate", repair_id, "image", "model", output_format, submit, client, background)


def start_split_job(repair_id: str, split_options: dict[str, Any], mesh_url: str | None = None, mesh_bytes: bytes | None = None, mesh_filename: str = "model.glb", client: Hi3DClient | None = None, background: bool = True) -> dict[str, Any]:
    """Model -> printable parts. split_options are checked up front (ValueError = HTTP 400)."""
    build_split_fields(**split_options)
    if not mesh_url and not mesh_bytes:
        raise ValueError("Provide modelUrl, or source 'cached-glb' with a GLB already cached for this repair")
    fmt = split_options.get("output_format", "glb")

    def submit(c: Hi3DClient) -> str:
        return c.submit_split_task(mesh_url=mesh_url, mesh_bytes=mesh_bytes, mesh_filename=mesh_filename, **split_options)

    return _start("split", repair_id, "split", "split", fmt, submit, client, background)
