# Banjir3D — Submission & Compliance Checklist (ILMUcode Jom Bina T&Cs)

> Source: T&Cs pinned by Visvar (YTL AI Labs) 2 Dec + ATOC x TAMAPUSC repo docs.
> **⚠ Date conflict — resolve in #support:** repo docs say both forms due **Sun 6 Dec 12:00 noon MYT** (Attrax + Feishu); T&C message says online form due **8 Dec 11:59am MYT**. Plan for 6 Dec; use any extra days only for the 8 Dec form if confirmed.

## Hard requirements

| # | Requirement | Status | Owner | Notes |
|---|---|---|---|---|
| 1 | Live Work Link judges can use | `TODO` | Idris | Vercel primary (`banjir3d/` root), GitHub Pages fallback (workflow added, free for life). URL must stay alive until **14 Dec** (or Finals Day if Top 10). |
| 2 | Demo video, **max 2 min** | `TODO` | Haidah | Script below — rehearse twice, screen-record at 1080p. |
| 3 | Project description incl. GitHub repo link | `TODO` | Hani | Repo must be **public with commit history intact**. Confirm repo visibility NOW. |
| 4 | **Real User proof** (recording/screenshots/statement + their agreement) | `TODO` | Hani | See plan below — start Sat, not Sunday morning. |
| 5 | Substantial code written 1–8 Dec via ILMUcode | ✅ | — | Commits 3–4 Dec 2026, authored in ILMUcode sessions. Do not rewrite history; do not force-push. |
| 6 | Credit third-party components | ✅ | — | `banjir3d/README.md` §Credits. Keep updating as deps are added. |
| 7 | No sensitive personal data collected/shown | ✅ | — | App is stateless: no accounts, no analytics, no location stored server-side. State this in the description. Real-user proof must not expose anyone's data without agreement. |
| 8 | Disclosure of AI tools used | `TODO` | Idris | Rubric requires it: state ILMUcode (GLM) wrote the substantial code, human team directed design/testing/pitch. |

## Real User plan (scoring axis, not paperwork)

1. **Pick 1–2 users:** one homeowner in a flood-prone area (Sri Muda / Meru / Kajang — a relative or neighbour) + one APU student for the campus pin. Tell them it's for the hackathon and get verbal + written agreement **before** they use it.
2. **Session (10 min, screen-record):** they pick their own address → drag slider to the height they remember from their last flood → open the doorstep card → read back what they'd do. Capture the moment they recognise their own experience.
3. **Artefacts:** 1–2 min recording, 3 screenshots, one-paragraph statement ("I am __, I live in __. The water reached __ cm in Dec 2021. The app showed my doorstep breaching at __ m which matches.") — store in `docs/user-proof/` (with their consent).
4. **Bonus measured result for pitch:** time them answering "at what water height do you lose power?" with the app vs. reading a JPS text alert. That's the A/B comprehension test.

## 2-minute demo video script (target 1:50)

| Time | Beat | On screen |
|---|---|---|
| 0:00–0:10 | "Dec 2021. 8pm, Taman Sri Muda. Nobody knew *their* number." | Dec 2021 replay auto-playing, water rising |
| 0:10–0:30 | Define: 3D flood sim for your exact address | City shot, landmarks, pan to KL |
| 0:30–0:55 | Core demo: pin Sri Muda, drag slider past doorstep breach | Doorstep Dive, ring turns red, breach banner |
| 0:55–1:15 | Action output: barrier spec, sandbag BOM, A4 print sheet | Doorstep card + print preview |
| 1:15–1:30 | Live data: Open-Meteo rain + InfoBanjir gauges + king tide | Gauge strip, live badge |
| 1:30–1:45 | Real user clip (their recorded reaction, 10–15s) | User screen recording |
| 1:45–1:55 | Share link + close: "Know your number, before the monsoon." | `?pin=sri-muda&water=1.2` URL |

## Pre-submission freeze (Sun 6 Dec 10:45)

- [ ] `npm run build` clean in `banjir3d/`
- [ ] Smoke test passes (headless Chromium script — zero console errors)
- [ ] Deployed URL tested on a phone (judges will try mobile)
- [ ] Video exported ≤ 2:00 and uploaded
- [ ] User proof stored and consent confirmed
- [ ] Repo public, README links live URL
- [ ] Forms: Attrax + Feishu (+ 8 Dec online form if separate)
