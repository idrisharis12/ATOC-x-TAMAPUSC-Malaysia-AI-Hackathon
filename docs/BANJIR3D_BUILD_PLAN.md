# Banjir3D — Build Plan (Priority #1 Pivot)

> **Pivot decision (Thu 3 Dec 2026):** Banjir3D (formerly `BanjirSim 3D / MonsoonGuard AI`, Apexelerate `80/100`) is now the **Priority #1 build**. Pasang3D's working codebase becomes the backup/secondary submission.
>
> **Why:** strongest "Local Need & Potential Impact" story (30% of rubric) + Grand Prize + Hi3D Special + Best Social Impact all reachable from one project. Zero Devpost/YC/GitHub overlaps found in diligence.

- **Build window:** Sat 5 Dec 09:00 → Sun 6 Dec 12:00 (submission cutoff), code freeze Sun 10:45.
- **Track fit:** Climate Resilience & Circular Cities × Smart Mobility & Campus Life × Hi3D Special (Spatial Design).
- **Core wedge:** **Doorstep Breach Mode** — *"At what flood height does MY house take water, and what exact barrier stops it?"*

---

## Committed scope (~25 of the 50-item backlog)

Anything not in the committed list is explicitly OUT for the weekend. Half-finished features score worse than polished ones (Prototype Execution = 20%).

### Phase 1 — Core Demo Spine (Sat 09:00–18:00) · 12 items

| # | Item | Owner |
|---|------|-------|
| 2* | Procedural Klang Valley terrain (real OSM tiles post-hackathon; heightfield with river corridors + basins now) | Idris |
| 3 | 3D landmark silhouettes (KLCC, Merdeka 118, TRX, Batu Caves, APU) | Idris |
| 6 | Animated 3D rain driven by **live Open-Meteo** mm/hr | Haidah |
| 7* | River-corridor water propagation (visual spill from Sg. Klang/Langat banks, not uniform plane) | Idris |
| 22 | Camera center/zoom state shared by 2D map + 3D viewport | Idris |
| 25 | 72-hour sky/sun cycle tied to forecast timeline scrub | Haidah |
| 26 | 2D cross-section elevation slice (river → longkang → road → porch → doorstep) | Hani |
| 27 | Deep-link state sharing (`?pin=&water=&look=&shot=`) | Idris |
| 30 | `prefers-reduced-motion` + WCAG AA high-contrast across 3 looks | Hani |
| 33 | Height-ordered appliance lift checklist in doorstep card | Hani |
| 37 | Printable A4 fridge emergency sheet (@media print) | Nabihah |
| — | Address pin (preset neighbourhoods + browser geolocation + elevation sampling) | Idris |

### Phase 2 — Live Data & Malaysian Grounding (Sat 13:00–22:00, parallel) · 8 items

| # | Item | Owner |
|---|------|-------|
| 11 | Proxy for live JPS Public InfoBanjir river gauges, cached 5 min | Nabihah |
| 1 | Hi3D `.glb` Malaysian house archetypes via manifest (terrace, kampung, semi-D) | Nabihah |
| 13 | Port Klang king-tide backflow multiplier for coastal Klang/Meru/Sri Muda | Nabihah |
| 14 | Dam spillway feed (Klang Gates/Batu/Semenyih) — static fallback + live when available | Nabihah |
| 15 | Upstream→downstream floodwave lag table (Hulu Langat → Kajang ~2.5h → Dengkil ~7h) | Nabihah |
| 16 | Historical replay library (Dec '21 Sri Muda, Mar '22 Kuchai Lama, Oct '24 Kajang) | Haidah |
| 21 | Selective UnrealBloom-style glow on overflowing rivers / breached zones | Idris |
| 31 | Multi-entry BOM: gate + kitchen + sliding door → one sandbag/polythene list | Hani |

### Phase 3 — Polish, Pitch & Measured Results (Sun 08:30–10:45) · 5 items

| # | Item | Owner |
|---|------|-------|
| 5* | Subterranean X-ray slider (SMART tunnel + retention ponds reveal) — partial | Idris |
| 20 | PWA: manifest + service worker caching DEM & doorstep cards | Nabihah |
| 36* | Pre-monsoon alert story (Telegram/push demo of threshold breach) — demo-grade | Haidah |
| 41* | Elevation-weighted dry route to nearest PPS (simple corridor line) | Idris |
| — | A/B comprehension test + Sri Muda benchmark → "Measured Results" pitch slide | Hani |

`*` = scoped-down version. Items NOT committed: 4, 8, 9, 10, 12, 17–19, 23, 24, 28, 29, 32, 34, 35, 38–40, 42–50 (nationwide packs, AR, transit overlays — post-hackathon roadmap slides only).

---

## Architecture

```
banjir3d/
├── src/
│   ├── App.tsx              state, deep links, 3 looks, timeline scrub
│   ├── three/Viewport3D.tsx terrain + water + rain + landmarks + sky + bloom-lite
│   ├── terrain/heightfield  procedural Klang Valley elevation (swap for DEM later)
│   ├── components/          AddressBar, FloodSlider, DoorstepCard, PrintSheet
│   ├── data/places.ts       preset pins, landmarks, gauges, lag table, replays
│   └── lib/weather.ts       Open-Meteo (live) + InfoBanjir (proxy→fallback)
└── deploy: Vercel (web) + Supabase Edge Function (InfoBanjir proxy, keeps no-key free tier)
```

- **No auth, no DB in v1** — stateless deep links replace accounts. Supabase used only as the CORS-safe InfoBanjir proxy.
- **Swap path to real data:** heightfield → 30m DEM tiles; procedural houses → Hi3D `.glb`; static gauges → live proxy. Interfaces already shaped for it.

## Pitch skeleton (3 min)

1. Dec 2021, 8pm, Taman Sri Muda — water at the doorstep. Nobody knew *their* number. (15s)
2. Type address → 3D neighbourhood → drag slider to +1.2m → water breaches YOUR porch, not your neighbour's. (60s)
3. Live JPS gauges + Open-Meteo rain → replay Dec '21 vs live now. (45s)
4. Barrier spec + sandbag BOM + A4 fridge sheet + dry route to PPS. (30s)
5. Measured results: A/B comprehension 2D text vs 3D slider; Sri Muda depth benchmark. (20s)
6. Roadmap: PBT council edition, nationwide packs. (10s)
