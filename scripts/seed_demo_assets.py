#!/usr/bin/env python3
"""Pre-generate and cache Hi3D assets for one demo repair, before going on stage.

Runs: photo -> Hi3D image-to-3D (GLB) -> Hi3D split (STL by default) -> files saved in
web/public/cache/repairs/<repair-id>/ and listed in that folder's assets.json.

This spends Hi3D credits (about 20 for the split plus the generation cost), so it asks first.
Use HI3D_MOCK=1 to rehearse the whole flow for free (output is a mock tetrahedron, not real).

Examples:
  HI3D_MOCK=1 python3 scripts/seed_demo_assets.py --repair-id khind-fan-neck-joint --image photos/fan.jpg --yes
  python3 scripts/seed_demo_assets.py --repair-id khind-fan-neck-joint --image photos/fan.jpg
  python3 scripts/seed_demo_assets.py --repair-id khind-fan-neck-joint --skip-generate   # split the cached GLB only
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))

from backend.asset_cache import AssetCache  # noqa: E402
from backend.pipeline import hi3d_mode, start_generate_job, start_split_job  # noqa: E402
from backend.repair_analyzer import load_manifest  # noqa: E402
from backend.server import load_dotenv  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--repair-id", required=True, choices=[s["id"] for s in load_manifest()])
    parser.add_argument("--image", type=Path, help="photo of the appliance or part (PNG/JPEG/WebP, <20 MB)")
    parser.add_argument("--skip-generate", action="store_true", help="reuse the newest cached GLB instead of generating")
    parser.add_argument("--split-type", default="general", choices=["general", "character"])
    parser.add_argument("--level", default="medium", choices=["low", "medium", "high"])
    parser.add_argument("--template", default="a", choices=list("abcdef"))
    parser.add_argument("--joint", default="none", choices=["none", "ball", "dovetail", "pin"])
    parser.add_argument("--format", default="stl", choices=["stl", "glb", "3mf", "obj", "usdz"])
    parser.add_argument("--yes", action="store_true", help="do not ask before spending credits")
    args = parser.parse_args()

    load_dotenv()
    mode = hi3d_mode()
    if mode == "off":
        print("Hi3D keys not found. Put HI3D_ACCESS_KEY and HI3D_SECRET_KEY in .env, or set HI3D_MOCK=1.")
        return 2
    if mode == "live" and not args.yes:
        if input("This uses real Hi3D credits. Continue? [y/N] ").strip().lower() != "y":
            return 1

    cache = AssetCache()
    if mode == "mock":
        print("MOCK MODE: files saved are a placeholder tetrahedron marked mock=true in assets.json; delete them after rehearsing.")
    if not args.skip_generate:
        if not args.image or not args.image.is_file():
            parser.error("--image is required unless --skip-generate")
        print(f"[{mode}] generating 3D model for {args.repair_id} (can take 1-3 min)...")
        job = start_generate_job(args.repair_id, args.image.read_bytes(), filename=args.image.name, background=False)
        print(json.dumps(job, indent=2))
        if job["state"] != "success" or job["fallback"]:
            print("Generation did not produce a new model; stopping.")
            return 1

    glb = cache.find_asset(args.repair_id, "glb", include_mock=mode == "mock")
    if glb is None:
        print("No cached GLB to split.")
        return 1
    print(f"[{mode}] splitting {glb['file']} ({args.split_type})...")
    options = {
        "split_type": args.split_type,
        "level": args.level,
        "template": args.template,
        "joint": args.joint,
        "output_format": args.format,
    }
    mesh = cache.resolve_path(args.repair_id, glb["file"]).read_bytes()
    job = start_split_job(args.repair_id, options, mesh_bytes=mesh, mesh_filename=glb["file"], background=False)
    print(json.dumps(job, indent=2))
    return 0 if job["state"] == "success" and not job["fallback"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
