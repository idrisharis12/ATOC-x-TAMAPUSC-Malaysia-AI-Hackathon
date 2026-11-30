# Strategic Ideation & Track Analysis — ATOX x TAMAPUSC Malaysia AI Hackathon 2026

> **LOCKED TEAM TRACK:** **Hi3D Special Track | Imagine Beyond 3D (Special Award Available)**
> *AI 3D creation for interactive entertainment, digital art, product design, and creative storytelling.*
>
> **Master Convergence Thread:** [Issue #1 — Lock Final MVP Concept](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/1) (all 4 teammates: `@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`)

## 0. Hi3D Four-Pillar Starter Matrix (Brainstorming Fuel)

Use these 4 starter concepts across Hi3D's official pillars as launchpads—or browse all **20 structured ideas (5 per pillar)** in [docs/HI3D_20_IDEAS_CATALOG.md](HI3D_20_IDEAS_CATALOG.md)—when completing Phase 0 issues `#2`, `#3`, `#4`, `#5`:

| Hi3D Pillar | Starter Concept | Core Hi3D Workflow | 30-Second APU Stage Hook |
| :--- | :--- | :--- | :--- |
| **Product Design (× Cross-Border SME)** | **Gerai3D** | Single phone photo -> Hi3D `.glb` turntable + mobile AR QR + trilingual BM/EN/ZH listing | Snap an item on the judging table -> judges spin it in 3D/AR on their phones |
| **Product Design (× Custom 3D Print)** | **KrafCetak AI** | Conversational `Hi3D Agent` customizer for Malaysian cultural souvenirs, packaging & print-ready `.stl` | Chat-edit a custom Raya/Malaysian souvenir live and export a slicer-ready `.stl` + print cost |
| **Creative Storytelling & Digital Art** | **WarisanVerse** | Sketch/archival photo of Wayang Kulit, Wau Bulan, or Nyonya ware -> Hi3D `.glb` diorama + audio story stage | Drop a rough sketch -> interactive 3D heritage diorama with bilingual storytelling |
| **Interactive Entertainment** | **ArenaForge / KampungQuest 3D** | Draw or prompt a prop/creature/weapon on mobile -> Hi3D `.glb` drops live into a playable WebGL/Godot arena | Judges prompt a custom prop on stage and watch it spawn live inside a playable 3D mini-game |

---

## 1. Event Snapshot & Judging Meta

- **Dates & Venue:** Fri 4 Dec 2026 (13:00–14:00 MYT online briefing & matching) · Sat–Sun 5–6 Dec 2026 (in-person build, testing, demos & pitching until 14:30 MYT) at **Asia Pacific University (APU), Kuala Lumpur**.
- **Effective Build Window:** ~24–28 hours of focused in-person engineering + demo polish.
- **Organiser & Sponsor Judging Lens:**
  - **ATOX (Tsinghua & Peking University builders) + Watcha (AI product community):** Heavily favor live, functional AI-native MVPs demonstrated inside the **first 30 seconds**, sharp user personas, and practical commercial ("One-Person Company" / lean startup) viability over concept slideware.
  - **TAMAPUSC (APU):** Values grounded Malaysian usability and live demo reliability inside the APU venue.
  - **Hi3D (Special Award Partner):** Browser + API/CLI (`hi3d-cli`) + `Hi3D Agent` 3D creation platform exporting `.glb`, `.obj`, `.stl`, `.fbx`, `.usdz`.
- **Unfair Team Advantage (Double-Dip Strategy):** Most student hackathon teams build 2D LLM chat wrappers. Combining a **Main Track Malaysian painkiller** with a **Hi3D `.glb` interactive 3D pipeline** qualifies for **both the RM5,000+ main prize pool and the Hi3D Special Award** simultaneously.

### Immediate Pre-Friday Action Item (Before 4 Dec, 13:00 MYT)
- **Stack 4x Hi3D Pro Credits:** Every member (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`) should create a Hi3D account and submit that exact email on the hackathon membership registration sheet to receive **1 free month of Hi3D membership + bonus credits** each.

---

## 2. Track Crowding vs. Expected Value (EV)

| Official Track | Expected Crowd | Winning Differentiation Bar | Team EV |
| :--- | :--- | :--- | :--- |
| **SMEs & Cross-Border Commerce** (× Hi3D) | Medium | Real MY–SG–CN commerce utility + 3D/AR wow-factor | **Very High (Top Pick)** |
| **Hi3D Special Track \| Imagine Beyond 3D** | Low–Medium | Real interactive `.glb` pipeline beyond static gallery | **Very High (Double-Dip)** |
| **Inclusive Services & Language Accessibility** | Medium | Voice-first Manglish/BM/ZH/TA grounded in real MY rules | **High** |
| **Smart Mobility & Campus Life** (× Hi3D) | Medium–High | Venue-native APU spatial/wheelchair routing + live queues | **High (Home-Court)** |
| **Climate Resilience & Circular Cities** | Low–Medium | Concrete RM buyback economics + camera vision grading | **Medium–High** |
| **Community Health & Wellbeing** | High (generic mental-health bots) | Strict non-diagnostic MY clinic/subsidy care coordination | **Medium (Strong if paired with Inclusive)** |
| **Education, Skills & Employment** | Very High (resume/job wrappers) | Auditing real code/project artifacts instead of PDFs | **Low–Medium (Crowded)** |

---

## 3. Six High-Conviction Malaysian AI MVP Concepts

### Playbook A: Double-Dip Power Plays (Hi3D Special Award + Main Track)

#### Concept 1 (Top Pick #1): **Gerai3D (BazaarForge AI)**
- **Tracks:** `SMEs & Cross-Border Commerce` × `Hi3D Special Track`
- **How Might We:** How might Malaysian micro-SMEs, TikTok Shop sellers, and local craft makers turn a single smartphone photo into an **interactive 3D product showroom + trilingual (BM / EN / Simplified Chinese) cross-border listing and mobile AR preview** in under 60 seconds without hiring a RM3,000 studio?
- **Target User:** Malaysian MSMEs (sambal jars, batik apparel, artisanal ceramics, Raya hampers, handmade accessories) selling on Shopee, TikTok Shop, and cross-border MY–SG–CN channels (Xiaohongshu/Taobao).
- **30-Second Live Stage Demo:** Snap a photo of a physical item on the APU judging table -> strip background & trigger **Hi3D** image-to-`.glb` pipeline (with pre-cached Malaysian SME `.glb` gallery + live background generation queue) -> render interactive Three.js / `<model-viewer>` turntable with studio lighting presets -> auto-generate culturally native BM / EN / ZH product copy + HS-code/shipping estimator -> scan QR code so judges spin the item in 3D/AR on their own phones.
- **Why It Wins:** Double-eligible for Main Pool + Hi3D Special Award; directly bridges Malaysia and China/global commerce (strong Watcha/ATOX commercial signal); unmistakable live stage wow-factor.
- **Key Risk & Mitigation:** Hi3D generation latency (30–90s) during a 3-minute pitch -> run async job queue + instant pre-generated Malaysian SME `.glb` showcase so the demo never stalls on APU Wi-Fi.
- **Not Doing (24h Scope Cuts):** No live payment gateway integration, no real Shopee/TikTok Seller OAuth approval flow, no custom 3D mesh sculpting editor.

#### Concept 2 (Top Pick #3): **JejakAPU 3D (Spatial AI Campus & Accessibility Navigator)**
- **Tracks:** `Smart Mobility & Campus Life` × `Inclusive Services` × `Hi3D Special Track`
- **How Might We:** How might international students, visitors, and wheelchair/mobility-impaired users navigate multi-block Malaysian campuses (starting right at **APU Bukit Jalil**) via multilingual voice/chat paired with an **interactive 3D step-free spatial guide and live crowd/queue alerts**?
- **Target User:** APU's 130+ nationality student body, visitors, and mobility-impaired commuters navigating Atrium, academic blocks, surau, lifts, cafeteria queues, and Bukit Jalil LRT shuttle stops.
- **30-Second Live Stage Demo:** Ask in BM, Mandarin, or English: *"Fastest wheelchair-accessible route from Atrium to Block D Lab, and how long is the shuttle queue?"* -> AI computes lift-only/step-free graph path, highlights it on an interactive 3D campus spine featuring **Hi3D-generated Malaysian campus landmarks/wayfinding props**, displays live crowd-reported queue badges, and outputs visual landmark directions.
- **Why It Wins:** Home-court advantage (judges are physically standing inside APU and can test routes immediately) + spans 3 tracks cleanly.
- **Key Risk & Mitigation:** Full campus CAD modeling is impossible in 24h -> model only APU's core spine (Atrium + 3 anchor blocks + shuttle bay) using clean schematic 3D extrusions + Hi3D landmark props.
- **Not Doing (24h Scope Cuts):** No indoor BLE beacon hardware, no full Klang Valley transit coverage, no real-time CCTV computer vision feed.

#### Concept 3: **WarisanVerse (Living Malaysian Heritage & Craft 3D Studio)**
- **Tracks:** `Hi3D Special Track` × `Education, Skills & Employment`
- **How Might We:** How might Malaysian educators, museums, and indie game devs preserve cultural artifacts (Wayang Kulit, Wau Bulan, Peranakan Nyonya ware, Keris motifs) by turning sketches or archival photos into **provenance-grounded, story-annotated 3D museum scenes and downloadable `.glb`/`.stl` packs**?
- **30-Second Live Stage Demo:** Upload a sketch/photo of a Wau Bulan or Nyonya tiffin carrier -> cultural RAG annotates regional motifs (Kelantan vs Terengganu) -> **Hi3D** produces textured `.glb` -> place inside a live interactive WebGL gallery with bilingual audio narration and one-click `.glb`/`.stl` export.
- **Why It Wins:** Purest creative showcase for Hi3D ("digital art, interactive entertainment, creative storytelling") and taps `@idrisharis12`'s existing 3D pipeline experience.
- **Key Risk & Mitigation:** Can read as a "cultural vitamin" vs commercial "painkiller" -> anchor commercial angle on indie game asset packs + tourism/museum interactive kiosks.
- **Not Doing (24h Scope Cuts):** No multi-user metaverse avatars, no blockchain/NFT minting.

---

### Playbook B: Pure High-Impact Malaysian Painkillers (Fastest 24h Execution)

#### Concept 4 (Top Pick #2): **BantuanKita (Multilingual Welfare, Clinic & Service Navigator)**
- **Tracks:** `Inclusive Services & Language Accessibility` × `Community Health & Wellbeing`
- **How Might We:** How might elderly Malaysians, caregivers, and B40 households navigate fragmented public aid and non-diagnostic health programs (STR/SARA, PeKa B40, MySalam, PERKESO, JKM welfare, nearest Klinik Kesihatan) using **voice-first Manglish / BM / Mandarin / Tamil AI** that generates verified eligibility matches and exact document checklists?
- **Target User:** Caregivers, elderly parents, and B40/M40 Malaysians struggling with dense bureaucratic portals and clinic navigation.
- **30-Second Live Stage Demo:** Speak casual spoken Bahasa/Manglish or Mandarin: *"Ayah saya umur 62, baru keluar hospital, bantuan kesihatan apa layak dan dokumen apa perlu bawa ke Klinik Kesihatan Cheras?"* -> Strict citation-grounded RAG matches real Malaysian schemes (PeKa B40, MySalam, JKM), cites official policy sources, outputs an exact IC/referral document checklist, and generates a printable/WhatsApp-ready caregiver prep card.
- **Why It Wins:** Unmistakably Malaysian social painkiller; strictly honors the track's *non-diagnostic service navigation & care coordination* boundary; zero 3D latency risk; super clean 3-person parallel build.
- **Key Risk & Mitigation:** Hallucinating government aid eligibility destroys judge trust -> lock RAG strictly to a curated, source-cited JSON/Markdown knowledge base of 15 verified Malaysian programs with refusal/fallback when outside corpus.
- **Not Doing (24h Scope Cuts):** Zero medical diagnosis or symptom triage, no live scraping of fragile `.gov.my` portals during demo, no MyDigital ID login integration.

#### Concept 5: **KitarKilat (AI Circular Waste-to-Value & Building E-Waste Batcher)**
- **Tracks:** `Climate Resilience & Circular Cities`
- **How Might We:** How might KL campuses (like APU) and condos convert unsorted recyclables and e-waste into **verified RM buyback batches** using smartphone vision grading + threshold-based collector dispatch?
- **30-Second Live Stage Demo:** Point camera at mixed items (cans, PET bottles, cardboard, old laptop charger) -> Vision AI classifies material, flags contamination (*"rinse grease off container #2"*), estimates Klang Valley RM buyback value, and aggregates condo/campus bin weight toward bulk pickup + CO₂e diverted leaderboard.
- **Key Risk & Mitigation:** Single-household pickups lose money -> anchor unit economics on campus/condo aggregation hubs.
- **Not Doing (24h Scope Cuts):** No real logistics fleet GPS API, no IoT smart-bin hardware.

#### Concept 6: **BuktiKerja AI (Verified Project-to-Skill Proof Engine)**
- **Tracks:** `Education, Skills & Employment`
- **How Might We:** How might Malaysian grads and self-taught builders prove real job readiness to SMEs by turning GitHub repos and project deliverables into **evidence-backed skill scorecards and 5-minute interactive micro-simulations**?
- **30-Second Live Stage Demo:** Paste a GitHub repo + Malaysian job description -> Agent audits real commits/architecture, maps evidence to required skills, flags blind spots, and spawns a 5-minute practical debugging challenge + hiring scorecard.
- **Key Risk & Mitigation:** High track crowding (many teams build AI resume tools) -> differentiate strictly via live artifact/code auditing + micro-sim proof, zero resume rewriting.
- **Not Doing (24h Scope Cuts):** No full ATS portal or LinkedIn scraping.

---

## 4. Proposed 3-Collaborator Sprint Split

Once one concept is locked, work streams split cleanly without merge bottlenecks:

| Collaborator | Workstream Ownership | Core Deliverables |
| :--- | :--- | :--- |
| `@idrisharis12` | **AI/Agent Core, Backend & 3D/RAG Pipeline** | FastAPI/Next.js API routes, LLM/Vision/RAG orchestration, Hi3D `.glb` integration & offline demo cache, deployment |
| `@NurNabihahMirza` | **Frontend UI, Interactive Viewer & Mobile Flow** | Responsive web app, 3D `<model-viewer>` / interactive cards, QR mobile preview, loading/fallback states |
| `@Nexoxeus` | **Malaysian Corpus, Multilingual QA & Pitch Choreography** | Curated MY datasets/templates, BM/EN/ZH prompt evaluation, Watcha/ATOX business model, pitch deck & 3-min live demo script |

*(Role assignments can be adjusted once everyone confirms their preferred stack and comfort zones.)*

---

## 5. Next Decision to Lock Before Sprint Kickoff
1. Pick **one primary concept** (Top 3 recommendations: `#1 Gerai3D`, `#2 BantuanKita`, `#3 JejakAPU 3D`).
2. Confirm each collaborator's preferred stack/role (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, plus whether recruiting 1–2 additional teammates on Friday 4 Dec).
3. Lock the concept into `docs/TASKS.md` and generate Phase 0–3 GitHub Issues via `scripts/manage_tasks.py`.
