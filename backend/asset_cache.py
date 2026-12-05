"""Local cache for Hi3D result files (GLB / STL / USDZ ...) plus a JSON manifest per repair.

Why this exists: Hi3D result URLs expire one hour after a task finishes. The backend downloads
each file as soon as a task succeeds and keeps it under

    web/public/cache/repairs/<repair_id>/<file>

Vite serves that folder as static files, so the frontend loads /cache/repairs/<repair_id>/<file>
in milliseconds with no Wi-Fi. Every saved file is listed in

    web/public/cache/repairs/<repair_id>/assets.json

(the "asset manifest"). The hand-written demo data stays in the top-level manifest.json and is
never rewritten by this module.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import tempfile
import time
import urllib.parse
from pathlib import Path
from typing import Any, Callable

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CACHE_ROOT = REPO_ROOT / "web" / "public" / "cache" / "repairs"
PUBLIC_PREFIX = "/cache/repairs"
ASSET_MANIFEST_NAME = "assets.json"

SAFE_SEGMENT_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$")


def sanitize_segment(segment: str, field_name: str = "segment") -> str:
    """Reject path traversal or unsafe characters so a request can never write outside the cache."""
    cleaned = str(segment).strip()
    if not cleaned or ".." in cleaned or "/" in cleaned or "\\" in cleaned:
        raise ValueError(f"Unsafe {field_name}: {segment!r}")
    if not SAFE_SEGMENT_RE.match(cleaned):
        raise ValueError(f"Invalid characters in {field_name}: {segment!r}")
    return cleaned


def validate_remote_url(url: str) -> str:
    """Allow only https:// download URLs (Hi3D always returns https)."""
    parsed = urllib.parse.urlparse(str(url).strip())
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError(f"Only https:// asset URLs are permitted, got: {url!r}")
    return str(url).strip()


class AssetCache:
    def __init__(self, cache_root: Path | None = None) -> None:
        self.cache_root = Path(cache_root) if cache_root else DEFAULT_CACHE_ROOT

    # ---- paths -------------------------------------------------------------------------------
    def resolve_path(self, repair_id: str, filename: str) -> Path:
        safe_repair = sanitize_segment(repair_id, "repair_id")
        safe_file = sanitize_segment(filename, "filename")
        target = (self.cache_root / safe_repair / safe_file).resolve()
        if self.cache_root.resolve() not in target.parents:
            raise ValueError("Resolved path escapes cache root")
        return target

    def public_url(self, repair_id: str, filename: str) -> str:
        return f"{PUBLIC_PREFIX}/{sanitize_segment(repair_id, 'repair_id')}/{sanitize_segment(filename, 'filename')}"

    def manifest_path(self, repair_id: str) -> Path:
        return self.resolve_path(repair_id, ASSET_MANIFEST_NAME)

    # ---- manifest ----------------------------------------------------------------------------
    def load_manifest(self, repair_id: str) -> dict[str, Any]:
        path = self.manifest_path(repair_id)
        if not path.is_file():
            return {"repairId": repair_id, "updatedAt": None, "assets": []}
        return json.loads(path.read_text(encoding="utf-8"))

    def list_assets(self, repair_id: str) -> list[dict[str, Any]]:
        """Assets recorded for a repair whose files still exist on disk."""
        assets = []
        for asset in self.load_manifest(repair_id).get("assets", []):
            try:
                if self.resolve_path(repair_id, asset["file"]).is_file():
                    assets.append(asset)
            except (KeyError, ValueError):
                continue
        return assets

    def find_asset(self, repair_id: str, fmt: str, kind: str | None = None, include_mock: bool = False) -> dict[str, Any] | None:
        """Newest cached asset of a format (and optionally kind: 'model' or 'split').

        Mock files (HI3D_MOCK=1 rehearsals) are skipped unless include_mock=True, so a rehearsal
        never becomes the live demo's fallback.
        """
        matches = [
            a
            for a in self.list_assets(repair_id)
            if a.get("format") == fmt and (kind is None or a.get("kind") == kind) and (include_mock or not a.get("mock"))
        ]
        return matches[-1] if matches else None

    def _write_manifest(self, repair_id: str, manifest: dict[str, Any]) -> None:
        # Write to a temp file, then rename: a crash mid-write never leaves half a JSON file.
        path = self.manifest_path(repair_id)
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".assets-", suffix=".json")
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(manifest, fh, indent=2)
            fh.write("\n")
        os.replace(tmp, path)

    # ---- saving ------------------------------------------------------------------------------
    def save_bytes(self, repair_id: str, filename: str, raw: bytes, **meta: Any) -> dict[str, Any]:
        """Store a file and record it in the repair's assets.json. Returns the manifest entry."""
        if not raw:
            raise ValueError("Refusing to cache an empty file")
        target = self.resolve_path(repair_id, filename)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(raw)
        entry = {
            "file": target.name,
            "url": self.public_url(repair_id, target.name),
            "bytes": len(raw),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "cachedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            **{k: v for k, v in meta.items() if v is not None},
        }
        manifest = self.load_manifest(repair_id)
        manifest["assets"] = [a for a in manifest.get("assets", []) if a.get("file") != target.name] + [entry]
        manifest["updatedAt"] = entry["cachedAt"]
        manifest["repairId"] = repair_id
        self._write_manifest(repair_id, manifest)
        return entry

    def download(
        self,
        fetch: Callable[[str], bytes],
        remote_url: str,
        repair_id: str,
        filename: str,
        **meta: Any,
    ) -> dict[str, Any]:
        """Download an expiring signed URL right away and keep the file locally."""
        raw = fetch(validate_remote_url(remote_url))
        return self.save_bytes(repair_id, filename, raw, **meta)
