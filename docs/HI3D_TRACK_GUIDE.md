# Hi3D Special Track | Imagine Beyond 3D — Technical & Strategy Guide

Reference handbook for all 4 collaborators (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`) competing in the **Hi3D Special Track** at **ATOX x TAMAPUSC Malaysia AI Hackathon 2026** (4–6 Dec 2026, APU Kuala Lumpur).

---

## 1. Official Track Brief, Prize Mechanics & Credit Pool

- **Official Scope:** **Hi3D Special Track | Imagine Beyond 3D (Special Award: RM 500)** — *"Use AI 3D tools to explore game environments, interactive characters, digital art, cultural and creative work, product and spatial design, or turn personal memories and stories into models, interactive experiences and product prototypes."*
- **Prize-Stacking Strategy (Official Handbook Section 06):** A project built on Hi3D competes for the dedicated **Hi3D Special Award (RM 500)** AND can legally **combine** it on the same project with an Overall Placement (**Grand Prize RM 1,500** / **First Runner-up RM 1,000** / **Second Runner-up RM 500**) plus other Special Awards (**Best MVP RM 500**, **Best Social Impact RM 500**, **Most Promising Innovation RM 500**) when grounded in a strong Malaysian need (**30% rubric weight**).
- **On-Site Hi3D Creator Workshop:** **Saturday, 5 December 2026, 13:30–14:30 MYT** at **Audi 6, APU KL** (AI 3D tools, text/image-to-3D workflows, and Hi3D Agent iteration).
- **4× Team Hackathon Credit Pool (Claim Before Event):**
  1. Each teammate creates an account at [https://www.hi3d.ai/](https://www.hi3d.ai/) (Google or email verification).
  2. Download **Hi3D Agent** desktop client (Windows / Mac Apple Silicon / Mac Intel): [https://www.hi3d.ai/hi3d-agent](https://www.hi3d.ai/hi3d-agent) and sign in with the same account.
  3. Enter the **exact same sign-up email** on the official [Hi3D Membership Registration Google Sheet](https://docs.google.com/spreadsheets/d/14Boldzg-b_-3WaQraamrI3HzvkxkphMhNy8SHVYdUJU/edit?usp=sharing) to receive **1 free month of Hi3D Pro** (~$19.90/mo value: **1,000 credits/month**, commercial usage rights, unlimited 3D downloads, priority queues, concurrent tasks) **+ bonus hackathon credits**.
  4. Across 4 teammates: **4,000+ Pro credits + 4× bonus credits**.
  - **Credit Consumption Reference** (~$0.02/credit base; failed tasks auto-refund credits):
    - **`hitem3dv2.1` (Fast Mode):** ~25 credits per full model (~160+ models across 4,000 credits)
    - **`hi3dv3.0` (`2048quality`):** ~30 geometry + 10 texture + 5 PBR = **~45 credits** (~88+ high-res PBR models across 4,000 credits)
    - **Post-Processing (Texturing / Splitting / Multicolor):** ~10–20 credits per operation

---

## 2. Platform Architecture & Models

**Hi3D (`hi3d.ai`, formerly `Hitem3D`, developed by Math Magic)** runs proprietary high-resolution 3D foundation models (**Sparc3D** and **Ultra3D**):

- **Core Models:**
  - `hi3dv3.0` (`2048quality` / `2048master`) — High-detail geometry + PBR material maps (best for hero showcase assets, product turntables, close-up digital art).
  - `hitem3dv2.1` — Faster turnaround and lower credit cost (~25 credits; best for rapid iteration and live interactive demos).
- **3 Ways to Integrate Hi3D:**
  1. **Hi3D Web Studio** — Fast manual prototyping, multi-view uploads, relief/splitting UI, direct slicer export.
  2. **`Hi3D Agent` & `hi3d-cli`** — Conversational LLM-driven 3D workflow layer (Web + Windows desktop app + CLI) for multi-step generation, natural-language edits (changing colors, accessories, styles), auto mesh-repair, and **Blender / ComfyUI / Bambu Studio / OrcaSlicer / Creality Print** workflows.
  3. **Hi3D Open REST API (`https://api.hitem3d.ai`)** — Programmatic backend integration for custom web apps, mobile AR experiences, and game engines.

---

## 3. Capabilities, Export Formats & Specialized Modules

### Input & Generation Modes
- **Single-Image to 3D:** Upload 1 photo/sketch (`PNG`, `JPEG`, `WebP`, up to 20 MB).
- **Multi-View to 3D:** Upload 2–4 view angles (`front`, `back`, `left`, `right`) for dramatically higher back-side accuracy.
- **Text-to-3D & Conversational Editing:** Prompt-based creation and multi-step refinement via `Hi3D Agent`.
- **Mode Flags (`request_type`):** `1` = Mesh geometry only · `2` = Texture an existing mesh · `3` = Geometry + Texture (`pbr=1` enables Physically Based Rendering maps).

### Export Formats (Pick the Right One for Your MVP)
| Format | Best Hackathon Use Case |
| :--- | :--- |
| **`GLB` / `GLTF`** | Interactive web viewers (`<model-viewer>`, Three.js, React Three Fiber), WebXR, Godot 4, Unity, Blender |
| **`USDZ`** | **Zero-app iPhone/iPad AR Quick Look** — judges scan a QR code and drop the 3D object onto the physical table in AR immediately |
| **`STL` / `3MF`** | 3D printing, CAD, physical product prototyping, multi-color slicing (Bambu Studio / OrcaSlicer) |
| **`OBJ` (+ `.mtl`) / `FBX`** | Traditional DCC tools, Blender sculpting, character rigging |

### 4 Specialized "Secret Weapon" Modules (Rarely Used by Other Teams)
1. **Model Splitting & Auto Mechanical Joints (`/open-api/v1/split/create-task`):** Splits complex characters or objects (GLB/STL/OBJ up to 200 MB) into **2–6 printable parts** (`character_split_template` `a`–`f` or `general_split_detail_level`: `low`/`medium`/`high`) with automatic interlocking **`ball`, `dovetail`, or `pin` joints** (`merge_joints: yes|no`). Ideal for custom articulated figurines, modular toys, or snap-fit product prototypes.
2. **Image-to-Relief (2.5D Tactile & Engraving Meshes):** Converts 2D photos/art into depth heightmaps and 3D relief meshes (`STL`, `GLB`, `3MF`, `OBJ`, `EXR`, `PNG`). Strong unlock for **tactile art/maps for visually impaired users**, heritage relief plaques, or custom medallions/stamps.
3. **Portrait Mode:** Tuned specifically for human faces and hair geometry (avatars, personalized busts, character creators).
4. **Multicolor & Image-to-Embroidery:** Prepares multi-material color zones for multi-color 3D printers, or translates 2D graphics directly into native machine-embroidery stitch files (`.dst`, `.tbf`) for fashion/batik/merch workflows.

---

## 4. Verified Open REST API Reference (`https://api.hitem3d.ai`)

All generation and post-processing endpoints are **asynchronous** (`submit` -> `task_id` -> poll `query-task` or receive HTTPS Webhook).

### Step 1: Exchange Access/Secret Keys for Bearer Token
```bash
curl --request POST 'https://api.hitem3d.ai/open-api/v1/auth/token' \
  --user "$HI3D_ACCESS_KEY:$HI3D_SECRET_KEY" \
  --header 'Content-Type: application/json'
# Extract: data.accessToken
```

### Step 2: Submit Image-to-3D Generation Task
```bash
curl --request POST 'https://api.hitem3d.ai/open-api/v1/submit-task' \
  --header "Authorization: Bearer $HI3D_TOKEN" \
  --form 'images=@./input.png' \
  --form 'request_type=3' \
  --form 'model=hi3dv3.0' \
  --form 'resolution=2048quality' \
  --form 'export_format=glb' \
  --form 'pbr=1'
# Extract: data.task_id
```

### Step 3: Poll Task Status (by Task Type)
| Task Type | Query Endpoint |
| :--- | :--- |
| Image-to-3D / Texturing | `GET /open-api/v1/query-task?task_id=<id>` |
| Model Splitting | `GET /open-api/v1/split/query-task?task_id=<id>` |
| Multicolor Prep | `GET /open-api/v1/multicolor/query-task?task_id=<id>` |
| Image-to-Relief | `GET /open-api/v1/depth/query-task?task_id=<id>` |
| Image-to-Embroidery | `GET /open-api/v1/embroidery/query-task?task_id=<id>` |

```bash
curl --get 'https://api.hitem3d.ai/open-api/v1/query-task' \
  --header "Authorization: Bearer $HI3D_TOKEN" \
  --data-urlencode "task_id=$HI3D_TASK_ID"
```

**Response Lifecycle (`data.state`):** `created` -> `queueing` -> `processing` -> `success` | `failed`
```json
{
  "code": 200,
  "data": {
    "task_id": "14fb7ecb7b3b467f80cd4bb16e4a44cd",
    "state": "success",
    "credits_consumed": 45,
    "id": "result_id",
    "cover_url": "https://...",
    "url": "https://... (EXPIRES IN 1 HOUR)"
  },
  "msg": "success"
}
```

---

## 5. Three Critical 24-Hour Engineering Gotchas

1. **1-Hour Download URL Expiry:** `data.url` returned by `query-task` **expires after 1 hour**. Your backend MUST immediately download and persist the `.glb`/`.usdz`/`.stl` file to local disk or object storage (`public/models/` or S3/R2) — never store raw expiring Hi3D URLs in your database.
2. **Stage Pitch Latency (30–90s Generation):** Never block a 3-minute APU live pitch waiting on a cold API run over crowded venue Wi-Fi. Use a **dual-track demo**:
   - Trigger a real live generation asynchronously in the background (or use `hitem3dv2.1` fast mode).
   - Simultaneously allow instant switching into pre-generated, locally cached Hi3D `.glb`/`.usdz` showcase assets so judges interact with smooth 60 FPS 3D/AR within the first 30 seconds.
3. **Clean Input Silhouettes:** Strip cluttered backgrounds (`rembg` or LLM/vision segmentation) before sending user photos to `/submit-task` — isolated subjects produce dramatically cleaner geometry and textures.

---

## 6. The 4 Official Pillars & Judge Scoring Signals

| Pillar | What Wins on Stage | Strong Malaysian MVP Angle |
| :--- | :--- | :--- |
| **Interactive Entertainment** | Generated `.glb` enters a playable 3D loop (physics, combat, exploration) — not just a spinning viewer | Phone sketch/photo spawns live into a browser/Godot Malaysian mini-world (`ArenaForge / KampungQuest 3D`) |
| **Digital Art** | Stylistic cohesion, lighting/shaders, 2.5D tactile relief, or multi-step `Hi3D Agent` art direction | Stylized Malaysian heritage/Peranakan/Wayang Kulit 3D art gallery & tactile relief plaques |
| **Product Design** | Clear commercial workflow: 3D/AR (`GLB` + `USDZ`), `.stl` print-readiness, or auto-split mechanical joints | Single-photo Malaysian SME 3D/AR storefront (`Gerai3D`) or snap-fit custom souvenir/packaging studio (`KrafCetak AI`) |
| **Creative Storytelling** | Spatial narrative where inspecting or editing 3D scenes unlocks story, education, or cultural memory | Living Malaysian folklore/heritage interactive 3D dioramas with multilingual audio (`WarisanVerse`) |

### What Separates Winners from Basic Wrappers
- **3D Must Be Functionally Irreplaceable:** If the app works just as well with a flat 2D PNG, it won't win the Hi3D Special Award. Make spatial inspection, zero-app mobile AR (`USDZ`/`GLB`), physical fabrication (`STL` + joints/relief), or real-time 3D gameplay the core unlock.
- **Pipeline > Single API Call:** Chain **AI Pre-Processing (LLM/Vision/Background Removal) -> Hi3D Generation / Splitting / Relief -> Real Interactive Downstream Utility (AR QR, Playable Engine, Slicer/Cost Estimator, or Trilingual Commerce)**.
