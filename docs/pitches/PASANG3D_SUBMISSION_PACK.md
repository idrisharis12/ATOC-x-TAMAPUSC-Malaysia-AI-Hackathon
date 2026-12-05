# Pasang3D — Official Dual Submission Pack (Attrax + Feishu)

> **Hard Deadline:** **Sunday, 6 December 2026, 12:00 NOON MYT (UTC+8)**
> **Mandatory Dual Submission:**
> 1. **Demo Submission (Attrax):** [https://portfolio.attrax.ai/tamapusc](https://portfolio.attrax.ai/tamapusc)
> 2. **Project & PPT Submission (Feishu):** [https://wcndia7nxaeh.feishu.cn/share/base/form/shrcn2Pf29vzhdVW7FlA7ErT3Zg](https://wcndia7nxaeh.feishu.cn/share/base/form/shrcn2Pf29vzhdVW7FlA7ErT3Zg)
>
> *Prepared by `@Nexoxeus` (Haidah) for Issue [#18](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/18). Fill bracketed `[TBD]` fields before Sunday 10:45 AM freeze.*

---

## 1. Core Metadata (Copy-Paste Ready)

- **Project Title:** `Pasang3D (RepairManual 3D)`
- **Tagline (≤100 chars):** `Snap a broken appliance part → interactive trilingual 3D exploded guide + 1-click printable .STL.`
- **Selected Tracks:**
  - **Special Track:** `Hi3D Special Track | Imagine Beyond 3D`
  - **Main Track Alignment:** `Inclusive Services & Language Accessibility` · `Climate Resilience & Circular Cities`
- **Team Members (4 Active):**
  - **Idris Haris** (`@idrisharis12`) — Project Lead, Full-Stack Integration & 3D Exploded-View Engine
  - **Nur Nabihah Mirza** (`@NurNabihahMirza`) — Backend API, Vision Error-Code Analyzer & Hi3D Splitting Pipeline
  - **Nurul Haidah** (`@Nexoxeus`) — Frontend UI/UX Implementation, Business Model & Pitch Strategy
  - **Effa Hanif** (`@effahanifkrz`) — Product UI/UX Design, Feature Ideation & APU User Research
- **Team Contact:** `[Insert primary WhatsApp / email contact]`
- **GitHub Repository (Public):** `https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon`
- **Live Demo URL:** `[Insert deployed Vercel / GitHub Pages URL before Sun 10:45 AM]`
- **Demo Video Link (Backup + Local Copy):** `[Insert public YouTube/Drive link ≤ 2 min]`
- **Pitch Deck Link (+ PDF Backup):** `[Insert public Canva/Google Slides + PDF link]`

---

## 2. Project Description (For Attrax & Feishu Forms)

### Problem & Malaysian User Evidence
Across Malaysia and ASEAN, households routinely discard or wait 7–14 days to repair everyday appliances and flat-pack furniture—such as a **Panasonic door bottle shelf (`RM 145`)**, a **Khind stand fan neck (`RM 129`)**, or an **IKEA LACK shelf (`RM 89`)**—simply because a **RM 1.60–RM 2.40 plastic clip or bracket** snaps. Official service centers rarely sell individual clips, and flat 2D paper manuals fail to convey 3D joint orientation (45° dovetail ribs, ratchet meshing, cam-lock arrow alignment), creating a major accessibility barrier across Malaysia's multilingual households (BM, EN, Chinese).

### Solution & Core User Journey
**Pasang3D** turns any appliance photo, model query, or error code (`E-CLIP`, `SF-TILT`, `LACK-CAM`) into:
1. **Interactive 3D Exploded-View Guide:** Drag a smooth 0–100% exploded-view slider (or click any part / use `←` / `→` keys) to watch sub-components separate along their exact mechanical joint vectors (`dovetail`, `pin`, `screw`), with automatic ghosting of surrounding parts and directional orientation alerts.
2. **Zero-Language-Barrier Trilingual Studio:** Instant one-click switching across **English, Bahasa Melayu (BM), and 中文**, paired with universal action iconography (`Unscrew`, `Pull`, `Align`, `Print Part`, `Snap In`) and a step-completion progress tracker.
3. **1-Click Watertight Binary `.STL` Export & RM Savings Breakdown:** Generates a slicer-ready binary `.stl` mesh directly from the isolated broken 3D part (compatible with OrcaSlicer / Bambu Studio), alongside an interactive **RM Savings & Local Print-Farm Breakdown Modal** comparing DIY filament (`RM 1.60–2.40`) and Klang Valley makerspace pickup (`~RM 8–9`) against OEM replacement (`RM 89–145`), plus a deep-linked **Mobile QR** handoff (`?part=<partId>`).

### AI & Hi3D Contribution
- **Why 3D & AI Are Functionally Irreplaceable:** Flat 2D instructions cannot convey 3D internal interlocking angles, and 2D text chatbots cannot output physical fabrication geometry.
- **Pipeline Architecture:**
  1. **Multimodal Vision & Error-Code Matcher** (`backend/repair_analyzer.py`) identifies the appliance assembly and broken component from photo/code/text input.
  2. **Hi3D Open API Integration** (`backend/hi3d_client.py`) orchestrates Image-to-3D generation (`/open-api/v1/submit-task`) and **Hi3D Model Splitting with Mechanical Joints** (`/open-api/v1/split/create-task`), immediately downloading expiring 1-hour Hi3D URLs into persistent local cache.
  3. **Dual-Track Resilience:** Supports both Live Backend API mode and `<5ms` Instant Verified Offline Cache mode so users on low-bandwidth connections (and live demos) never stall.

---

## 3. Mandatory Compliance Disclosures (Handbook Section 05)

### Sources, Models, Tools & Data Used
- **3D AI Platform:** Hi3D Open API (`hi3dv3.0` / `hitem3dv2.1` + Model Splitting API `/open-api/v1/split/create-task`).
- **Frontend Stack:** React 18, TypeScript, Vite, Tailwind CSS, Three.js (`OrbitControls`, `GLTFLoader`), Lucide React icons, `qrcode`.
- **Backend & Testing:** Python standard-library HTTP backend (`backend/server.py`), Playwright Chromium E2E suite (`web/scripts/e2e_smoke.mjs`), custom watertight Binary STL serializer (`web/src/lib/stlExport.ts`).
- **AI Coding Assistance Disclosure:** AI coding assistants were used during the hackathon window for scaffolding, boilerplate acceleration, and test generation; all architecture decisions, Malaysian repair research, UI/UX design, testing, and pitch validation were directed and verified by the 4-member human team.
- **Privacy & Data Safety:** Stateless application—zero user accounts, zero tracking, zero PII stored server-side. Uploaded broken-part photos are processed purely for session identification and never exposed publicly.

### Prior Work vs. Built During This Hackathon (4–6 Dec 2026)
- **Prior Work:** None. The repository was bootstrapped fresh for ATOX × TAMAPUSC Malaysia AI Hackathon 2026.
- **Built During Event:** Full Pasang3D React/Three.js exploded-view engine, binary `.stl` exporter, Python Hi3D API client & repair analyzer, 3 verified Malaysian repair cases with trilingual EN/BM/中文 copy, RM Savings Breakdown modal, Mobile QR deep-linking, and automated Chromium E2E test suite.

### Testing Evidence (Measured Results vs. Expected Benefits)
- **Measured During Hackathon (Verified Facts):**
  - Automated Chromium E2E test (`web/scripts/e2e_smoke.mjs`) passes all 3 Malaysian repair cases with **0 console/page errors**, verifying valid binary STL header/triangle counts (`84 + 50 × triangles`), trilingual switching (`EN → BM → 中文`), photo upload preview, exploded-view slider, and QR generation.
  - Built-in **APU Test Stopwatch** in the header records live A/B comprehension timing (`2D flat manual` vs `Pasang3D 3D exploded view`): `[Insert Hani's Saturday 10-student APU test average seconds & error-rate delta here]`.
- **Expected Future Benefits (Clearly Distinguished):**
  - 98–99% household part cost savings (`RM 1.60–2.40` DIY filament or `~RM 8–9` local print farm vs `RM 89–145` OEM assemblies) and 0.4–0.65 kg e-waste diverted per repaired appliance once deployed with partner Malaysian print farms.

### Current Limitations & Next Steps
- **Limitations:**
  1. Single-photo generative 3D meshes can vary by ±1–3mm without a physical scale reference; our current prototype guarantees functional fit on verified parametric Malaysian models while photo-only arbitrary parts remain visual/prototype guides.
  2. Most households do not own a 3D printer, requiring local print-farm fulfillment to realize full circular impact.
- **Immediate Next Steps (Post-Hackathon 90 Days):**
  1. Add **RM 1 coin / credit-card scale calibration** in the camera scanner for sub-0.3mm tolerance on arbitrary broken parts.
  2. Integrate live checkout with **Klang Valley makerspaces & 3D print farms** (same-day pickup / Lalamove).
  3. Expand verified ASEAN catalog to 50+ common appliances (Midea, Pensonic, Elba, Sharp, IKEA MY).

---

## 4. Sunday 10:45 AM Pre-Submission Verification Checklist

- [ ] `npm run build` passes cleanly in `web/` with zero TypeScript errors
- [ ] `web/scripts/e2e_smoke.mjs` passes all 3 scenarios + RM Savings modal verified
- [ ] Deployed Live URL tested on mobile (including `?part=...` QR scan deep-link)
- [ ] Hani's Saturday APU A/B test numbers inserted into Section 3 above & Pitch Slide 7
- [ ] Pitch Deck exported to **PDF backup** + local playable backup demo video saved on laptop
- [ ] Submitted to **Attrax** ([portfolio.attrax.ai/tamapusc](https://portfolio.attrax.ai/tamapusc)) before **12:00 noon MYT**
- [ ] Submitted to **Feishu Form** ([Feishu link](https://wcndia7nxaeh.feishu.cn/share/base/form/shrcn2Pf29vzhdVW7FlA7ErT3Zg)) before **12:00 noon MYT**
- [ ] Confirm all shared URLs open publicly in an Incognito window
