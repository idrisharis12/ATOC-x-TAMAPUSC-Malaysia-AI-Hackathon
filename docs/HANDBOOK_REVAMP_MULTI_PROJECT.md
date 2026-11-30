# Handbook-Aligned Hi3D Project Revamp & Multi-Project Strategy

Strategic revamp of our Hi3D Special Track portfolio aligned directly to the official [Participant Handbook](PARTICIPANT_HANDBOOK.md) (`Updated 28 Nov 2026`), its **100% judging rubric**, its **RM 5,000 prize-stacking rules**, and the **Multi-Project Submission rule**.

---

## 1. Why the Official Handbook Changes What Wins

Four rules in the Handbook reshape which ideas actually win in **Audi 6, APU KL**:

1. **`Local Need & Potential Impact` Is 30% (Largest Single Weight):**
   - Rubric: **Local Need & Potential Impact (30%)** · Innovation & Creativity (20%) · AI Integration (20%) · Prototype Execution (20%) · Presentation & Pitch (10%).
   - Sections 02 & 05 explicitly require **user testing evidence**, **disclosing limitations**, and **distinguishing measured results from expected benefits**.
   - **Ideas Demoted / Cut as Standalone Entries:** Pure arcade/VJ toys (`Rave3D`, `SketchKart KL`, `GasingClash 3D`, `WarungForge 3D`) lose heavily on the 30% `Local Need` criterion and cannot win `Best Social Impact` or `Best MVP`.
2. **Multi-Project Game Theory (2 Independent Shots at Top 10):**
   - Handbook Page 1 & 5: *"A team may submit multiple projects; each project is presented and scored separately, but **only one project per team may receive awards**. A placement award **may be combined with special awards** on that project."*
   - **Why 2 Projects (and NOT 4–5):**
     - No overnight APU campus access (`Sat 14:30–18:00` + Sat night off-site + `Sun 09:00–12:00` before **12:00 noon hard dual-form cutoff**).
     - Each project requires **2 mandatory submissions** (`Attrax Demo` + `Feishu Project & PPT`) + live demoing from `13:00–15:00`.
     - For a **4-person team** (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`), **2 Projects (2×2 strike pairs) sharing 1 reusable `packages/hi3d-core` engine** doubles your odds of reaching the **Top 10 Finals (`15:00–16:30`)** without diluting execution quality.
3. **Prize-Stacking Math (`RM 2,500–3,000` Single-Project Ceiling):**
   - Because only ONE project per team receives awards, **each of the 2 projects must independently target stacked awards**:
     - Overall Placement (**Grand Prize `RM 1,500`** / 1st Runner-up `RM 1,000` / 2nd Runner-up `RM 500`)
     - **PLUS** stackable Special Awards (**`Hi3D Special Award RM 500`** + **`Best MVP RM 500`** / **`Best Social Impact RM 500`** / **`Most Promising Innovation RM 500`**).
4. **Expanded Official Hi3D Track Scope (Handbook Page 2 & 3):**
   - Explicitly encourages *"game environments, interactive characters, digital art, cultural and creative work, product and spatial design, or **turn personal memories and stories into models, interactive experiences and product prototypes**"* — and even cites *"Create a small stylised kiosk for a Malaysian campus"* on Page 3.

---

## 2. The 6 Revamped Handbook-Optimized Tier-1 Projects

Every project below scores strongly on **30% Local Need**, uses **Hi3D as a functionally irreplaceable 3D unlock**, targets **RM 2,500+ stacked awards**, and includes an **On-Site Saturday Measured Results Protocol** runnable right inside Audi 6 APU before Sunday 12:00 noon.

### 1. **Gerai3D v2 (`BazaarForge`)** — *Chat-Order & Single-Photo-to-3D/AR MSME Storefront*
- **Tracks:** `Hi3D Special Track (Product & Spatial Design)` × `SMEs & Cross-Border Commerce`
- **Handbook Upgrade:** Directly matches Handbook Page 2 SME wording (*"multilingual customer support, content or the **conversion of chat orders into inventory and sales records**"*). Pairs **Single-Photo -> Hi3D `GLB` + zero-app iOS `USDZ` AR Showroom** with **Manglish / BM / Mandarin WhatsApp & TikTok Chat-Order-to-Inventory Extraction** (*"kak nak 2 balang sambal + 1 kotak raya hantar PJ"* -> structured SKU/qty ledger).
- **Hi3D Pipeline:** `rembg` cutout -> `hi3dv3.0` (`2048quality`, `pbr=1`, `GLB` + `USDZ`) -> immediate local cache -> `<model-viewer>` studio turntable + mobile AR QR + trilingual copy & live order ledger.
- **Target Award Stack (`RM 2,500` ceiling):** Grand Prize (`RM 1,500`) + Hi3D Special Award (`RM 500`) + **Best MVP (`RM 500`)**.
- **Measured Results vs. Expected Benefits (Sat APU Test):**
  - *Measured:* End-to-end trilingual 3D+AR listing creation time (`<60s` vs `45m` manual baseline across 5 real Malaysian SME items) + chat-order SKU/qty parsing accuracy across 20 Manglish/BM/ZH test orders.
  - *Expected:* Higher cross-border MY–SG–CN buyer conversion and lower return rates.

### 2. **PasangCetak 3D (`RepairForge MY`)** — *Photo-to-3D Exploded Repair Manual & Printable Replacement Part*
- **Tracks:** `Hi3D Special Track (Product Design / Split API)` × `Climate Resilience & Circular Cities` × `Inclusive Services`
- **Handbook Upgrade:** Unifies `@Nexoxeus`'s `#2 Pasang3D` + `#3 RuangCetak AI` into one Right-to-Repair circular household engine. Snap a broken appliance clip, fan bracket, or confusing flat-pack -> **Hi3D Image-to-3D + Model Splitting API (`/split/create-task` with `pin`/`ball`/`dovetail` joints)** outputs **both** a language-free interactive 3D exploded assembly/repair slider **and** a slicer-ready `.stl`/`.3mf` replacement bracket with `USDZ` AR fit check + RM filament cost (`~RM 1.80` PLA vs `RM 150` replacement).
- **Target Award Stack (`RM 2,500–3,000` ceiling):** Grand Prize (`RM 1,500`) + Hi3D Special Award (`RM 500`) + **Most Promising Innovation (`RM 500`)** / **Best Social Impact (`RM 500`)**.
- **Measured Results vs. Expected Benefits (Sat APU Test):**
  - *Measured:* A/B comprehension test with 10 APU peers (`2D flat diagram` vs `interactive 3D exploded slider` — task completion time & part-order error rate) + verified watertight `.stl` slice time/grams in OrcaSlicer/Bambu Studio.
  - *Expected:* Reduced household plastic/appliance landfill waste across KL condos & campuses.

### 3. **SentuhWarisan (`TactileBridge 3D`)** — *2.5D Tactile Relief Maps & Cultural Plaques for Blind/Low-Vision Malaysians*
- **Tracks:** `Hi3D Special Track (Digital Art / Cultural Work)` × `Inclusive Services & Language Accessibility`
- **Handbook Upgrade:** Unifies `#6 SentuhSeni` + `@Nexoxeus`'s `#8 SuaraRasa` directly around Handbook Page 2 (*"accessible information, or voice tools for low-bandwidth settings"*). Upload an **Audi 6 APU floor diagram**, Malaysian cultural motif (*Wau Bulan*, *Masjid Negara*), or portrait -> Vision simplifies into high-contrast tactile contours + low-bandwidth BM/EN/ZH/TA audio -> **Hi3D Image-to-Relief API (`/depth/query-task`)** compiles a calibrated **2.5D tactile `STL` / `3MF` / `GLB` touch-plaque** with WebGL finger-trace audio preview.
- **Target Award Stack (`RM 2,500` ceiling):** Grand Prize (`RM 1,500`) + Hi3D Special Award (`RM 500`) + **Best Social Impact (`RM 500`)**.
- **Measured Results vs. Expected Benefits (Sat APU Test):**
  - *Measured:* Blindfolded contour/landmark identification accuracy across 8–10 APU testers using raised preview + audio cues, plus verified Z-height contrast (`mm`), manifold check, and PLA cost (`< RM 4`/plaque).
  - *Expected:* Affordable tactile signage & art access for Malaysian special-needs schools, clinics, and museums.

### 4. **JejakAPU 3D (`CampusAccess 3D`)** — *Venue-Native Accessible Spatial Wayfinding & Live Queue Hub*
- **Tracks:** `Hi3D Special Track (Spatial Design)` × `Smart Mobility & Campus Life` × `Inclusive Services`
- **Handbook Upgrade:** Matches Handbook Page 2 (*"campus shuttle, queue or service information, or improve navigation for people with different access needs"*) and Page 3's literal prompt example (*"Create a small stylised kiosk for a Malaysian campus"*). Built right around **Audi 6 & APU KL's main spine** — multilingual chat/voice computes step-free/lift-only routes across an interactive 3D campus view populated with **Hi3D-generated Malaysian campus kiosks & landmarks**, overlaid with live crowd-reported shuttle & lunch queues.
- **Target Award Stack (`RM 2,500` ceiling):** Grand Prize (`RM 1,500`) + Hi3D Special Award (`RM 500`) + **Best MVP (`RM 500`)** / **Best Social Impact (`RM 500`)**.
- **Measured Results vs. Expected Benefits (Sat APU Test):**
  - *Measured:* Real timed physical walk tests from **Audi 6** to 3 APU destinations comparing static 2D campus maps vs `JejakAPU 3D` landmark routing (measured seconds to locate lifts/rooms).
  - *Expected:* Faster accessible wayfinding for APU's 13,000+ international students and mobility-impaired visitors.

### 5. **KenanganKita 3D (`MemoryStage MY`)** — *Multilingual Family Memories-to-3D Keepsake Dioramas*
- **Tracks:** `Hi3D Special Track (Memories & Stories -> Models)` × `Community Health & Wellbeing`
- **Handbook Upgrade:** Built straight from Handbook Page 2's explicit Hi3D phrase (*"turn personal memories and stories into models, interactive experiences and product prototypes"*) + *Community Health & Wellbeing* (*"wellbeing check-ins or coordination tools for students, carers and communities"*). Carers record a 30s elder story (BM/Hokkien/Cantonese/Mandarin/Tamil/EN) or upload 1 vintage photo -> Speech+LLM extracts era artifacts -> **Hi3D (`Hi3D Agent` / API)** compiles an interactive **3D keepsake diorama (`GLB` + `USDZ` AR + printable `.stl`)** with pinned family voice hotspots for strictly non-diagnostic reminiscence sessions.
- **Target Award Stack (`RM 2,500` ceiling):** Grand Prize (`RM 1,500`) + Hi3D Special Award (`RM 500`) + **Best Social Impact (`RM 500`)**.
- **Measured Results vs. Expected Benefits (Sat APU Test):**
  - *Measured:* Multilingual speech-to-artifact extraction accuracy across BM/ZH/EN clips, end-to-end generation timing, and carer usability scores.
  - *Expected:* Higher emotional engagement during intergenerational family visits and eldercare reminiscence sessions *(explicitly non-diagnostic)*.

### 6. **BanjirWatch 3D (`MonsoonReady MY`)** — *December Monsoon 3D Street & Doorstep Flood Simulator*
- **Tracks:** `Hi3D Special Track (Spatial Design)` × `Climate Resilience & Circular Cities`
- **Handbook Upgrade:** Timed directly to peak **December Northeast Monsoon (*Musim Tengkujuh*)** news across Malaysia. Enter postcode + snap 1 photo of your house gate/doorstep -> AI maps local elevation/drainage profile + Vision doorway height -> interactive **3D neighborhood & doorstep water-rise slider (`+0.3m`–`+1.5m`)** with Hi3D building/barrier models, breach depth alert, nearest PPS center, and custom floodgate spec.
- **Target Award Stack (`RM 2,500` ceiling):** Grand Prize (`RM 1,500`) + Hi3D Special Award (`RM 500`) + **Best Social Impact (`RM 500`)** / **Most Promising Innovation (`RM 500`)**.
- **Measured Results vs. Expected Benefits (Sat APU Test):**
  - *Measured:* Elevation/breach depth alignment against historical Klang Valley / Taman Sri Muda flood records + comprehension speed test (`2D text rainfall warning` vs `3D doorstep water slider`).
  - *Expected:* Earlier vehicle/appliance evacuation and reduced household flood damage.

---

## 3. Multi-Project ("Twin-Engine") Execution Playbook for 4 Teammates

### Recommended 2-Project Portfolio Pairings

| Portfolio Combo | Project 1 (Pair A — Commercial / Best MVP Focus) | Project 2 (Pair B — Social Impact / Innovation Focus) | Why This Pair Wins |
| :--- | :--- | :--- | :--- |
| **Combo #1 *(Recommended Highest EV)*** | **`Gerai3D v2`** (SME Chat-Orders + 3D/AR Storefront) | **`PasangCetak 3D`** *(Split API + Circular Repair)* **OR `SentuhWarisan`** *(2.5D Tactile Relief)* | Covers both Watcha/ATOX business judges AND TAMAPUSC/Hi3D impact/deep-tech judges with ~80% shared code |
| **Combo #2 *(Dec Monsoon + Commerce)*** | **`Gerai3D v2`** (SMEs × Hi3D) | **`BanjirWatch 3D`** (Peak Dec Monsoon × Hi3D) | Pairs strongest commercial MVP with the highest-urgency December Malaysian headline |
| **Combo #3 *(APU Home-Court + Memories)*** | **`JejakAPU 3D`** (Tested live in Audi 6 APU) | **`KenanganKita 3D`** (Handbook's exact "personal memories -> 3D models" callout) | Instant physical venue demo + heartfelt human storytelling hedge |

### Shared Core Architecture (`80% Shared Code, 2 Distinct Products`)

Build **`packages/hi3d-core`** ONCE on Saturday `14:30–16:30`, then power both vertical apps from it:

```mermaid
flowchart TB
    CORE["packages/hi3d-core (Built Once Sat Afternoon)\n• api.hitem3d.ai Auth + Async Job Runner (/submit, /split, /depth)\n• Immediate 1-Hour URL Downloader -> Local Cache\n• Reusable <model-viewer> / Three.js / USDZ QR / STL Export\n• Built-in User-Test Timer & Measured Results Logger"]
    CORE --> P1["apps/project-1 (Pair A: 2 Devs)\nCommercial / Best MVP Contender\n+ Separate Attrax Demo & Feishu PPT"]
    CORE --> P2["apps/project-2 (Pair B: 2 Devs)\nSocial Impact / Innovation Contender\n+ Separate Attrax Demo & Feishu PPT"]
```

### Non-Negotiable Operational Guardrails (Zero Burnout, Zero Missed Deadlines)
1. **2×2 Pair Ownership:** Pair A owns Project 1 end-to-end; Pair B owns Project 2 end-to-end (shared `hi3d-core` PRs only).
2. **Saturday 22:00 MYT Kill-Switch Checkpoint:** Because campus has no confirmed overnight access, run a strict sync at `Sat 22:00`. If Project 2 does not have its core happy path working end-to-end, **pivot all 4 members onto Project 1 Sunday morning** (`08:30–11:00`) rather than submitting two shaky apps.
3. **Sunday 10:45 AM Code Freeze -> 11:15 AM Dual-Form Submission Lock:** Submitting 2 projects means **4 official submissions** (`2× Attrax Demo` + `2× Feishu Project & PPT` + `2× offline video backups` + `2× PDF slide decks`) before the **12:00 noon hard cutoff**. Lock code at `10:45 AM` and verify all 4 links publicly by `11:30 AM`.
4. **Sunday `13:00–15:00` Two-Laptop Table Judging Split:** Pair A staffs Laptop 1 (Project 1 live + offline video backup); Pair B staffs Laptop 2 (Project 2 live + offline video backup) so visiting judges score each project cleanly without overlap.
