# Decided Shortlist & Apexelerate Idea Lab Validation

> **Team Decision (Phase 1):** Three top-rated Hi3D concepts validated via **Apexelerate Idea Lab** (`Looks new` across all three: `85/100`, `82/100`, `80/100`) and mapped into our **2-Project Twin-Engine Submission** for **ATOX × TAMAPUSC Malaysia AI Hackathon 2026**.
>
> **Team Roster (All 4 Active):** `@idrisharis12` (Idris), `@NurNabihahMirza` (Nabihah), `@Nexoxeus` (Haidah), `@effahanifkrz` (Hani)
>
> **Locked Priority Build Order:** **#1 `Pasang3D`** ([Master #15](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/15)) -> **#2 `RuangCetak AI`** *(if time permits after Sat 22:00 check)* -> **#3 `BanjirSim 3D`** *(stretch)*

---

## 1. Executive Summary & 2-Project Submission Mapping

Per the [Participant Handbook](PARTICIPANT_HANDBOOK.md) and [Multi-Project Strategy](HANDBOOK_REVAMP_MULTI_PROJECT.md), our 4-person team submits **2 independent projects** powered by **1 shared `packages/hi3d-core` engine** (~80% shared code):

| Submission Slot | Project Concept | Source Ideas & Apexelerate Score | Primary Tracks | Target Award Stack (RM 2,500–3,000) |
| :--- | :--- | :--- | :--- | :--- |
| **Project 1 (Unified Right-to-Repair & Fabrication)** | **`PasangCetak 3D / RepairForge MY`** | **Idea 1 & 2 (`Pasang3D` — 85/100)** + **Idea 3 (`RuangCetak AI` — 82/100)** | `Hi3D Special Track (Product Design / Split API)` × `Inclusive Services` × `Climate Resilience & Circular Cities` | Grand Prize (`RM 1,500`) + Hi3D Special (`RM 500`) + Most Promising Innovation / Best MVP (`RM 500`) |
| **Project 2 (Peak Dec Monsoon Resilience)** | **`BanjirSim 3D / MonsoonGuard AI`** | **Idea 7 (`BanjirSim 3D` — 80/100)** | `Hi3D Special Track (Spatial Design)` × `Climate Resilience & Circular Cities` × `Smart Mobility & Campus Life` | Grand Prize (`RM 1,500`) + Hi3D Special (`RM 500`) + Best Social Impact (`RM 500`) |

*(Note: If the team opts for a pure 3D-fabrication scope, `Pasang3D` and `RuangCetak AI` can also be submitted as separate entries, or paired in any 2-of-3 combination before the Saturday 22:00 MYT checkpoint.)*

---

## 2. Apexelerate Idea Lab Validation Records

### Idea 1 & 2: **Pasang3D / RepairManual 3D** *(Interactive 3D Exploded-View Appliance Repair & IKEA Manual)*
- **Apexelerate Verdict:** **Looks new — `85/100` Originality**
- **Tracks:** `Inclusive Services & Language Accessibility` × `Education, Skills & Employment` × `Hi3D Special Track (Product Design / Splitting)`
- **Closest Matches & External Diligence:**
  - *YC Match:* `Lucid` (Winter 2025 · Active) — general interactive video/3D models, not appliance repair guides.
  - *External Incumbents:* `BILT` and `iFixit` exist outside the match set and rely on hand-authored content rather than generative 3D splitting + printable parts.
- **How to Stand Out (Operationalized for APU Judging):**
  1. Differentiate from BILT/iFixit via **fully generative 3D exploded views from photo/barcode/error-code input**, using **Hi3D Model Splitting & Mechanical Joints (`/open-api/v1/split/create-task`)** for automatic sub-part animation with ball/pin/dovetail joints.
  2. Lean hard into **`.stl` export for printable replacement brackets/parts** — a repair-first angle no manual app offers.
  3. Target underserved, **language-free repair use cases** (error-code-driven troubleshooting for appliances common in ASEAN/Malaysian markets) to anchor `Inclusive Services`.
- **Stronger Version MVP Wedge — `Repair3D Parts-on-Demand`:**
  - Narrow the MVP to one high-pain appliance/furniture category: scan an error code or broken part -> get an interactive 3D exploded view plus a printable `.stl` fix.
- **Hi3D Technical Pipeline:** Photo/error-code OCR + Vision model identification -> Hi3D 3D generation + `/open-api/v1/split/create-task` (mechanical joints) -> interactive Three.js exploded-view slider + screw-order highlight + 1-click `.stl` replacement part download.
- **30-Second APU Stage Demo:** Present a broken appliance shelf or unassembled chair -> click "3D Exploded View" -> camera rotates around the 3D model highlighting exact screw order and alignment in real time -> 1-click download of replacement part `.stl`.
- **Saturday On-Site `Measured Results` Test:** A/B comprehension test with 10 APU peers (`2D flat manual` vs `interactive 3D exploded slider`) measuring task completion seconds and part-orientation error rate, plus OrcaSlicer/Bambu watertight `.stl` verification.

---

### Idea 3: **RuangCetak AI / HomeForge 3D** *(Vision-to-Print Home Optimizer & Custom Repair Bracket Engine)*
- **Apexelerate Verdict:** **Looks new — `82/100` Originality**
- **Tracks:** `Climate Resilience & Circular Cities (Repair vs. Replace, Circular Economy)` × `Hi3D Special Track (Product Design / CAD)`
- **Closest Matches & External Diligence:**
  - *YC Matches:* `Bernard` (Summer 2026 · Active, AI staffing for home appliance repair companies) and `Homejoy` (Summer 2010 · Acquired, home-services marketplace) — zero overlap with photo-to-3D-printable custom parts.
- **How to Stand Out (Operationalized for APU Judging):**
  1. Narrow to a **single high-frequency failure category** (shelf pegs, curtain clips, hinge spacers, cable organizers) backed by a **validated parametric dimension library** so prints fit first try.
  2. Add a **community re-use layer** where users share verified printable designs for common Malaysian fittings, reducing redundant generation and shipping waste.
  3. Partner with / quote **local Malaysian makerspaces & print farms** for same-city pickup in MYR, quantifying avoided shipping emissions for `Climate Resilience & Circular Cities`.
- **Stronger Version MVP Wedges:**
  - **`PegKit`:** Focus exclusively on replacing small broken fittings (shelf pegs, curtain clips, hinge spacers) via photo measurement + curated, tested parametric template library (guarantees functional tolerances).
  - **`RepairPrint MY`:** Repair-first mobile app where users photograph broken plastic parts and get a slicer-ready `.stl`/`.3mf` file plus nearest local print-farm quote in MYR (`~RM 1.80` PLA vs `RM 50–150` replacement).
- **Hi3D Technical Pipeline:** Photo of cluttered space or broken fitting -> Multimodal AI dimension/problem assessment -> `PegKit` parametric template + Hi3D custom geometry -> mobile AR fit preview (`USDZ` / `GLB` QR) -> slicer-ready `.stl`/`.3mf` + MYR print cost estimate.
- **30-Second APU Stage Demo:** Snap photo of messy charger cables or broken clip on the judging table -> AI detects problem & dimensions -> generates custom interlocking organizer/clip -> judges scan QR code to inspect fit in AR on the table -> show Bambu Studio/OrcaSlicer preview & MYR quote.
- **Saturday On-Site `Measured Results` Test:** Measure photo-to-AR-to-STL generation time (`<60s`), dimensional tolerance verification on 5 real household fittings, and calculated MYR cost + gram/CO2 savings vs online parcel replacement.

---

### Idea 7: **BanjirSim 3D / MonsoonGuard AI** *(Hyper-Local 3D Monsoon Flood & Elevation Simulator with Geolocation Precautions)*
- **Apexelerate Verdict:** **Looks new — `80/100` Originality**
- **Tracks:** `Climate Resilience & Circular Cities` × `Smart Mobility & Campus Life` × `Hi3D Special Track (Spatial Design)`
- **Closest Matches & External Diligence:**
  - *Matches:* `0` Devpost / `0` YC / `0` GitHub overlaps in search set.
  - *External Diligence:* Global NOAA inundation viewers exist, and Malaysia's `publicinfobanjir` provides 2D data/alerts, but **no interactive 3D doorstep breach simulator + barrier spec generator** exists for Malaysian households.
- **How to Stand Out (Operationalized for APU Judging):**
  1. Focus the flood slider on **actionable outputs**: auto-generated sandbag/barrier heights, electrical cut-off thresholds, and evacuation routes per address — not just water rendering.
  2. Ground the 3D terrain in **Malaysian official datasets** (`publicinfobanjir`, DID / JPS drainage risk data, historical Taman Sri Muda / Klang Valley flood records).
  3. Add **pre-monsoon subscription alerts** that re-run the breach simulation automatically when forecast rainfall updates.
- **Stronger Version MVP Wedges:**
  - **`Doorstep Breach Mode`:** Narrow to a single-address breach predictor: *"At what flood height (`+0.3m`–`+2.0m`) does my house first take water, and what exact barrier height stops it?"*
  - **`Campus Flood Drill`:** Apply the 3D flood simulator to **APU Bukit Jalil campus** for evacuation drills and `Smart Mobility & Campus Life` route planning.
  - **`Council Edition`:** B2B mode for local councils (`MBPJ`, `MBSA` Shah Alam) to prioritize sandbag deployment and drainage maintenance by predicted breach points.
- **Hi3D Technical Pipeline:** Postcode / geolocation pin (e.g., *Taman Sri Muda, Shah Alam* or *APU Bukit Jalil*) -> query local topography & JPS/DID drainage risk -> Hi3D 3D neighborhood block & barrier defense assets -> interactive Three.js water-rise slider (`+0.5m`, `+1.0m`, `+2.0m`) -> doorstep breach alert + barrier spec & PPS evacuation route.
- **30-Second APU Stage Demo:** Type `"Taman Sri Muda, Shah Alam"` -> 3D neighborhood block loads -> drag flood slider to `+1.2m` -> water renders in real time breaching ground floors -> AI flags vulnerable entries and outputs exact sandbag/floodgate barrier defense specs.
- **Saturday On-Site `Measured Results` Test:** Benchmark predicted breach depths against historical Taman Sri Muda flood records + A/B comprehension speed test with APU peers (`2D text rainfall alert` vs `3D doorstep water slider`).

---

## 3. 4-Collaborator Phase 1 Execution Matrix (`Pasang3D` Priority #1)

| Collaborator | Role & Issue | Core Deliverables for `Pasang3D` |
| :--- | :--- | :--- |
| **`@idrisharis12`** *(Idris)* | **Overall Lead, Full-Stack & 3D Engine** ([#16](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/16)) | App scaffold & TypeScript contracts, interactive Three.js / `<model-viewer>` exploded-view viewport (`ball`/`pin`/`dovetail` joint animation + AR QR), `.stl` OrcaSlicer proof, PR reviews & deployment. |
| **`@NurNabihahMirza`** *(Nabihah)* | **Backend & AI/Hi3D Pipeline** ([#17](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/17)) | `hi3d-core` Open API & `/open-api/v1/split/create-task` orchestration, 1-hour signed-URL local `.glb`/`.stl` offline cache, `POST /api/analyze-repair` Vision error-code/barcode analyzer, and seeded demo cache. |
| **`@Nexoxeus`** *(Haidah)* | **Frontend UI/UX & Business Pitch** ([#18](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/18)) | React/Tailwind repair studio screens built from Hani's wireframes (scanner, step cards, trilingual toggle, `.stl` RM savings modal), ASEAN Right-to-Repair startup business model, Attrax + Feishu forms & 3-minute stage pitch. |
| **`@effahanifkrz`** *(Hani)* | **Product UI/UX Designer, Ideation & Research** ([#19](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/19)) | Top 3 Malaysian appliance/furniture repair case research, zero-language-barrier UI/UX wireframes & visual icons, standout UX micro-feature ideation, and Saturday 10-person APU A/B user test (`Measured Results`). |
