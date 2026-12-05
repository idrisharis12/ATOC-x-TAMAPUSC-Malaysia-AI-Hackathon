# Pasang3D · UX & Research Pack (Hani / `@effahanifkrz`)

**Issue:** [#19](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/19) — Product UI/UX Design, Feature Ideation & Appliance User Research
**Master:** [#15](https://github.com/idrisharis12/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/issues/15)
**Status:** deliverables authored · `TODO` → ready for review

---

## What is in here

| # | File | Deliverable | Consumer |
|---|---|---|---|
| 1 | [`01-pain-points-and-demo-cases.md`](01-pain-points-and-demo-cases.md) | Why 2D manuals fail + **3 locked demo cases** (mapped to the session IDs already seeded in the app) | Nabihah & Idris (build), Haidah (pitch) |
| 2 | [`02-visual-system.md`](02-visual-system.md) | Zero-language visual system: verified contrast palette, part badges, tool/rotation icons, step progression, accessibility rules | Haidah (React/Tailwind) |
| 3 | [`03-wireframes.html`](03-wireframes.html) | **Interactive wireframes** — mobile + desktop, 6 screens, live rotation, contrast + BM/EN toggles, annotation layer | Haidah, judges |
| 4 | [`04-feature-ideation.md`](04-feature-ideation.md) | 12 micro-features scored by impact/effort, top 3 specced for build against existing components | Idris, Haidah, pitch |
| 5 | [`05-apu-ab-test-kit.md`](05-apu-ab-test-kit.md) | 10-person A/B protocol, BM/EN script, metrics definitions, analysis + reporting template | You (facilitator), Haidah (deck) |
| 6 | [`05b-test-logger.html`](05b-test-logger.html) | Offline test logger: timer, error counter, quotes, CSV export, printable tally | You (on the day) |
| 7 | [`06-pitch-handoff.md`](06-pitch-handoff.md) | Slide-ready claims, the exact sentence to fill with measured numbers, honest-wording guardrails | Haidah |
| 8 | [`Pasang3D-UIUX-Pack.pdf`](Pasang3D-UIUX-Pack.pdf) | **All 11 interface pages in one PDF** (cover, visual system, 7 screens, BM/Big & Clear, a11y hand-off) | Everyone / judges |

## How to run the wireframes / logger

Both are **single-file, offline, no build step**:

```powershell
start docs\ux\03-wireframes.html
start docs\ux\05b-test-logger.html
```

The wireframes ship with a print/PDF layout — add `?print=1`:

```powershell
start docs\ux\03-wireframes.html?print=1
```

Regenerate the PDF (Edge is installed on the machine):

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" `
  --headless=new --disable-gpu --no-pdf-header-footer `
  --print-to-pdf="docs\ux\Pasang3D-UIUX-Pack.pdf" `
  --virtual-time-budget=5000 `
  "file:///C:/EFFA/ATOC-x-TAMAPUSC-Malaysia-AI-Hackathon/docs/ux/03-wireframes.html?print=1"
```

They are also copied to `web/public/ux/` so they ship with the Vite app at
`/ux/03-wireframes.html`, `/ux/05b-test-logger.html` and `/ux/Pasang3D-UIUX-Pack.pdf`.

## Consistency rule (important)

The wireframes and the research use the **same part IDs, colours and 4-step sequences** as
`web/public/cache/repairs/manifest.json`. Do not rename parts in the UI without updating
the manifest — the badge system depends on the mapping.

## Open items for the team

- [ ] Haidah: adopt badge shapes/colours from §2 of the visual system (currently the app
      uses Tailwind slate/sky/orange only).
- [ ] Idris: confirm whether the header stopwatch (App.tsx) can export its elapsed time,
      or whether the logger stays the source of truth for timing.
- [ ] Nabihah: `web/src/lib/i18n.ts` ships `en | ms | zh`; Tamil is not covered. The
      icon-first spec is what keeps Tamil-speaking users functional — do not remove icons.
- [ ] You: run the 10-person test, paste results into `06-pitch-handoff.md` §2.
