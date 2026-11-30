# Phase 0 Hi3D Pitch Submission — `@idrisharis12`

- **Tracking Issue:** Closes #2 · Refs #1
- **Locked Track:** **Hi3D Special Track | Imagine Beyond 3D (Special Award Available)**
- **Full 20-Idea Technical Catalog (5 per Pillar):** [docs/HI3D_20_IDEAS_CATALOG.md](../HI3D_20_IDEAS_CATALOG.md)

---

## Top 4 Ready-to-Vote Pitch Cards (1 Best-in-Pillar Standout Each)

Formatted directly in the Master Issue `#1` 4-line voting template for team review (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`).

### Pitch 1 — **Gerai3D (`BazaarForge AI`)** *(Recommended #1 Overall · Double-Dip)*
1. **Concept Name & Pillar:** **Gerai3D** — *Product Design* (Double-Dip: *SMEs & Cross-Border Commerce*)
2. **Target User & Malaysian Hook:** Malaysian micro-SMEs, TikTok Shop / Shopee sellers, and Pasar Malam craft makers who lose cross-border MY–SG–CN sales because flat smartphone photos lack buyer trust.
3. **How Hi3D Is Core:** `rembg` background strip -> `hi3dv3.0` (`2048quality`, `pbr=1`) generates **both `GLB` (Web turntable) and `USDZ` (zero-app iPhone AR Quick Look)** paired with trilingual BM / EN / Simplified Chinese listings and MY–SG–CN HS-code/shipping estimates.
4. **30-Second APU Stage Demo:** Snap a physical item on the judging table (async live Hi3D queue) while opening cached Malaysian SME items -> judges scan a QR code and drop the product onto their desk in true-scale 3D/AR on their own phones.

### Pitch 2 — **Wayang Boss Forge** *(Best Interactive Entertainment)*
1. **Concept Name & Pillar:** **Wayang Boss Forge** — *Interactive Entertainment*
2. **Target User & Malaysian Hook:** Indie gamers and Southeast Asian mythology fans fighting generative bosses (*Garuda*, *Naga Tasik Chini*) with physically breakable limbs.
3. **How Hi3D Is Core:** Chains `hitem3dv2.1` Image/Prompt-to-3D `.glb` directly into **Hi3D Model Splitting API (`/open-api/v1/split/create-task`, 4–6 character segments)** so limbs import as separate rigid-body meshes that physically detach when weak points break mid-fight.
4. **30-Second APU Stage Demo:** Boss spawns assembled in a 60 FPS WebGL/Godot arena -> player breaks its glowing wing -> the exact Hi3D-segmented wing tumbles off with physics and shifts the boss into Phase 2.

### Pitch 3 — **SentuhSeni** *(Best Digital Art · Double-Dip)*
1. **Concept Name & Pillar:** **SentuhSeni** — *Digital Art* (Double-Dip: *Inclusive Services & Language Accessibility*)
2. **Target User & Malaysian Hook:** Blind and low-vision Malaysians, special-needs schools, and museums making Malaysian paintings, heritage facades, and family portraits physically touchable.
3. **How Hi3D Is Core:** Vision LLM simplifies 2D artwork into semantic depth regions + Braille/BM/EN narration -> **Hi3D Image-to-Relief API (`/open-api/v1/depth/query-task`)** compiles tactile `STL` / `3MF` / `GLB` relief plaques ready for 3D printing.
4. **30-Second APU Stage Demo:** Upload a heritage artwork -> explore the tactile heightmap live in WebGL with finger-hover voice narration and export a slicer-ready `.stl` plaque in one click.

### Pitch 4 — **BukuTimbul AR** *(Best Creative Storytelling · Double-Dip)*
1. **Concept Name & Pillar:** **BukuTimbul AR** — *Creative Storytelling* (Double-Dip: *Education & Language Accessibility*)
2. **Target User & Malaysian Hook:** Malaysian parents and primary teachers turning children's paper crayon drawings into trilingual (BM / EN / ZH) pop-up 3D AR storybooks.
3. **How Hi3D Is Core:** Vision preserves crayon color fidelity -> Hi3D compiles `GLB` + `USDZ` volumetric characters -> LLM writes a 3-page read-along story anchored to a printable QR story mat.
4. **30-Second APU Stage Demo:** Snap a paper crayon doodle of a Malaysian tapir/tiger -> watch the child's exact drawing stand up in 3D AR on the APU judging table while narrating in BM/EN/ZH.

---

## Zero-Stall APU Live Demo Architecture (Shared Across All 4 Concepts)

Solves both **Hi3D's 30–90s generation latency** over crowded venue Wi-Fi and **Hi3D Open API's 1-hour `data.url` expiration**:

```mermaid
flowchart LR
    A["User Photo / Sketch / Prompt"] --> B["AI Pre-Processor\n(rembg + Vision / LLM Spec)"]
    B --> C["Async Job Queue\nPOST api.hitem3d.ai/open-api/v1/submit-task"]
    C --> D["Poll query-task\n(+ Optional /split or /depth)"]
    D --> E["Immediate Asset Fetcher\n(Saves .glb / .usdz / .stl locally\nbefore 1-hour URL expiry)"]
    E --> F["Persistent Asset Store\n(Pre-Cached Showcase + Live Output)"]
    F --> G["30s Stage Surface\n(Three.js / model-viewer / Godot\n+ Mobile AR QR Code)"]
```

### Engineering Safeguards Baked In
1. **Immediate Local Persistence:** Backend downloads `data.url` immediately upon `state == "success"` so expired 1-hour Hi3D links never break the demo.
2. **Dual-Track Stage Mode:** Live generation submits asynchronously (`hitem3dv2.1` fast mode, ~25 credits) while pre-generated local `.glb`/`.usdz`/`.stl` assets keep the stage demo interactive at 60 FPS inside the first 30 seconds.
3. **4× Credit Pool Budget:** 4 teammates × 1,000 Pro credits + bonus credits (~4,000+ total) comfortably covers iterative testing (~100–160 models) without running dry.
