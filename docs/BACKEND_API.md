# Pasang3D Backend API (Issue #17)

Backend: zero-dependency Python, `python3 backend/server.py`, port 8765. The Vite dev server forwards `/api/*` to it, so the frontend calls relative paths like `/api/analyze-repair`.

Rules for this contract:
- Fields are only ever **added**, never renamed or removed. The original camelCase fields (`session`, `matchedBy`, `latencyMs`) stay; Issue #17's snake_case fields sit beside them.
- The frontend only ever receives local `/cache/repairs/...` file URLs, never an expiring Hi3D link.
- Errors look like `{"error": "message", "code": "bad_request"}`: 400 bad input, 404 unknown repair or job, 502 Hi3D error, 503 Hi3D not configured.

## Modes

| Mode | How | What happens |
| --- | --- | --- |
| `off` | no Hi3D keys in `.env` | Jobs finish from cached files (`fallback: true`) or fail cleanly |
| `mock` | `HI3D_MOCK=1` | Offline Hi3D simulator; output is a placeholder tetrahedron, `mock: true` |
| `live` | `HI3D_ACCESS_KEY` + `HI3D_SECRET_KEY` in `.env` | Real Hi3D calls; spends credits |

`GET /api/health` reports the mode as `hi3dMode`.

## POST /api/analyze-repair

Request:

```json
{ "query": "Khind stand fan kepala jatuh", "errorCode": "SF-TILT", "imageName": "fan.jpg",
  "imageBase64": "data:image/jpeg;base64,...", "liveApi": true, "lang": "en" }
```

`lang` is `en`, `ms` or `zh` (default `en`). `liveApi: true` tries the vision LLM (ILMU by default) first; it falls back to offline matching after `VISION_TIMEOUT_SECONDS` (8) or on any error.

Response 200 (always 200 for the demo cases):

```json
{
  "session": { "...": "unchanged RepairSession, see web/src/types/repair.ts" },
  "matchedBy": "vision-llm-api | instant-cache-heuristic | default-hero-fallback",
  "fallback": false,
  "confidence": 0.82,
  "warnings": [],
  "appliance_name": "Khind SF1682 16\" Stand Fan Neck",
  "error_code": "SF-TILT",
  "error_diagnosis": "Worn tilt ratchet teeth prevent the fan head from staying angled upward...",
  "steps": [ { "step_number": 1, "part_id": "tension-knob", "action_icon": "unscrew", "instruction": "...", "warning": null } ],
  "replacement_part_id": "tilt-ratchet-knuckle",
  "replacement_part_stl_url": "/cache/repairs/khind-fan-neck-joint/tilt-ratchet-knuckle.stl",
  "estimated_pla_myr": 2.4,
  "oem_price_myr": 129.0,
  "savings_myr": 126.6,
  "latencyMs": 1.2
}
```

`fallback: true` means live AI was requested but the cache answered (show a small "cached" badge). `confidence` is only set when the vision model chose the repair.

## POST /api/hi3d/generate  → 202

```json
{ "repairId": "khind-fan-neck-joint", "imageBase64": "data:image/jpeg;base64,...", "imageName": "fan.jpg",
  "model": "hitem3dv2.1", "resolution": "1536fast", "format": "glb" }
```

Only `repairId` and `imageBase64` are required. Valid resolutions: `hitem3dv2.1` → `1536fast`, `1536pro`; `hi3dv3.0` → `2048quality`, `2048master`.

## POST /api/hi3d/split  → 202

```json
{ "repairId": "khind-fan-neck-joint", "splitType": "general", "level": "medium", "format": "stl" }
{ "repairId": "khind-fan-neck-joint", "splitType": "character", "template": "e", "joint": "dovetail", "merge": "yes", "format": "glb" }
```

- Model source: `modelUrl` (https) if given, else the newest GLB cached for that repair.
- `splitType: "general"` takes `level` (`low|medium|high`) and **no joints**.
- `splitType: "character"` takes `template` (`a`=6 parts … `e`=3, `f`=2), `joint` (`none|ball|dovetail|pin`) and `merge` (`yes|no`). Hi3D documents joints only for this type. Not yet verified live on appliance parts.
- `format`: `stl` (default), `glb`, `3mf`, `obj`, `fbx`, `usdz`.

## GET /api/jobs/{jobId}

```json
{
  "jobId": "split-1a2b3c4d5e6f", "kind": "split", "repairId": "khind-fan-neck-joint",
  "state": "queueing | processing | success | failed",
  "hi3dTaskId": "...", "fallback": false, "mock": false, "error": null,
  "assets": [ { "file": "split-ce47bc96.stl", "url": "/cache/repairs/khind-fan-neck-joint/split-ce47bc96.stl",
                "format": "stl", "kind": "split", "bytes": 482113, "sha256": "...", "hi3dTaskId": "...", "cachedAt": "..." } ]
}
```

Poll every 3 s; stop on `success` or `failed`. The backend gives up after `HI3D_TIMEOUT_SECONDS` (180) and then serves the newest cached file of that format (`fallback: true`, `error` says why). Jobs live in memory and reset when the server restarts; cached files stay.

## GET /api/repairs/{repairId}/assets

Lists files recorded in `web/public/cache/repairs/<repairId>/assets.json` that still exist on disk.

## Seeding demo assets before going on stage

```bash
# rehearse for free (placeholder output, delete the files afterwards)
HI3D_MOCK=1 python3 scripts/seed_demo_assets.py --repair-id khind-fan-neck-joint --image photos/fan.jpg --yes
# real run (asks before spending credits)
python3 scripts/seed_demo_assets.py --repair-id khind-fan-neck-joint --image photos/fan.jpg
```
