# 04 · Feature ideation — what beats BILT / iFixit

**Owner:** Hani (`@effahanifkrz`) · **Build partner:** Idris (engine) + Haidah (UI)
**Rule:** every feature must map to one of the seven failure mechanisms in
[`01-pain-points-and-demo-cases.md`](01-pain-points-and-demo-cases.md). No decoration.
**Time budget:** Sunday 10:45 code freeze. Build max **3**.

---

## 1. Scorecard

Impact = does it help a non-technical/elderly user finish, or does it win the rubric?
Effort = 1 (hours) → 5 (needs new backend/sensors). Risk = demo-failure risk.

| # | Feature | Impact | Effort | Risk | Verdict |
|---|---|---|---|---|---|
| 1 | **Orientation Mistake Alert** | 5 | 3 | Low | **BUILD** |
| 2 | **"Before You Screw" alignment gate** | 5 | 2 | Low | **BUILD** |
| 3 | **"Besar & Jelas" accessibility mode** | 4 | 1 | Low | **BUILD** |
| 4 | Shape-ID badges + printable part tag sheet | 4 | 1 | Low | Cheap win |
| 5 | "Show me" 2-second action loop | 4 | 2 | Low | If time |
| 6 | One-Action spotlight (dim everything else) | 3 | 1 | Low | If time |
| 7 | "You vs expected" checkpoint gallery | 3 | 3 | Med | Roadmap |
| 8 | Resume + step thumbnail strip | 3 | 1 | Low | Cheap win |
| 9 | Read-aloud (BM/EN TTS, icons stay) | 3 | 2 | Med | Roadmap |
| 10 | Visible offline / instant-cache chip | 3 | 1 | Low | Cheap win |
| 11 | Photo scan → part match (AI) | 4 | 5 | High | **Do not claim** |
| 12 | E-code → diagnosis → 3D handoff | 4 | 3 | Med | Roadmap slide |

**Do not build:** AR placement, live camera part detection, user accounts, cloud sync,
social features, full 14-step BILLY flow polish. Each one costs the demo.

---

## 2. Build-now #1 · Orientation Mistake Alert

**Problem it kills:** mechanism #1 — depth deleted; the user fits the part mirrored.
**Trigger (MVP, no sensors):** the user rotates the model past 90°. If the current step's
part is asymmetric (manifest `jointType: dovetail | pin`), the **back face dims to 35 %** and a
**dashed ghost** of the correct orientation pulses.
**Also triggers** on the *wrong* face selection: the front/back chip is the accessible path;
if the user taps "Back" while the step needs the rib inward, the alert shows.
**Copy (no sentence needed):** amber ⚠ badge + arrow + 4 words max.
`Orientation: rib faces the tray.` / `Arah: tulang menghadap rak.`
**Never:** auto-rotate the model to the correct face. The user must perform the motion —
that is the learning.
**Implementation:** `ExplodedViewer.tsx` already owns camera/rotation state. Add
`const showOrientationAlert = step.requiresOrientation && rotationY > 90 && rotationY < 270`.
**Pass/fail:** at step 3, a user who rotates to the back sees the cue within 150 ms.
**Test metric:** orientation errors at step 3 (wrong-face insertion attempts).

---

## 3. Build-now #2 · "Before You Screw" gate

**Problem it kills:** mechanism #6 — no confidence signal before the irreversible action.
**Trigger:** between *align* and the snap/screw/tighten. One screen, two thumbnails
(**your part** vs **expected**), one question, two answers.
**Copy:** `Flush?` / `Rapat?` · `Yes, flush` / `Not yet`.
**"Not yet"** returns to the same step with the correct face highlighted and the ghost on —
it never punishes, and never auto-advances.
**Why it wins the rubric:** it is a *measurable* error-prevention interaction, not a
marketing claim. You can count how many "Not yet" taps happened and how many clips survived.
**Implementation:** a modal state in `StepTimeline.tsx` / `App.tsx`; no backend.
**Pass/fail:** gate appears exactly once per irreversible step; "Not yet" returns without
losing progress; keyboard/screen-reader reachable.
**Test metric:** broken/spoiled parts during the test (target: 0 in condition B).

---

## 4. Build-now #3 · "Besar & Jelas" mode

**Problem it kills:** mechanisms #4 and #5 — language/literacy, bad lighting, tired eyes.
**One switch, three changes:**
- warm white `#FFFDF7` + pure black text, **3 px** borders, no shadows (glare),
- type ×1.25, body ≥ 18 px, targets ≥ 64 px,
- non-essential animation off, haptic tick on step change.
**Why it matters for the pitch:** the judges' own parents are the persona. Show it in 10
seconds: flip the switch and the same screen becomes readable across the room.
**Implementation:** a `big` class on the app root + CSS variables (spec in
[`02-visual-system.md`](02-visual-system.md) §2.4). Zero new components.
**Pass/fail:** every screen still fits 390 px without horizontal scroll; no text clipped.
**Test metric:** satisfaction score for participants aged 55+; quote about readability.

---

## 5. Cheap wins (≤30 minutes each, do them only if the three above are done)

1. **Shape-ID tag sheet** — printable A4 with the four badges, one line of instructions. Hand
   it to the tester with the physical clip; it makes the badge system tangible in the photo.
2. **Offline chip** — surface the existing `<5ms` cache as a visible chip on the home screen.
   It is a real technical differentiator that currently hides in telemetry.
3. **Resume** — persist `{sessionId, stepIndex}` in `localStorage`; show "Continue" on return.
4. **"Show me" loop** — a 2-second silent loop of the action (Lottie/CSS), no text needed.
5. **One-Action spotlight** — dim all parts except the current `targetPartId` during the step.

---

## 6. Roadmap slide (say "next", not "now")

- **Photo → part match (AI):** snap the broken clip, get the part + STL. This is Nabihah's
  vision pipeline direction; do **not** demo it live unless it is actually wired.
- **E-code diagnosis:** washing machine error → symptom tree → part → 3D step. Backend
  analyzer exists; the UI entry point is the roadmap item.
- **Read-aloud BM/EN:** TTS for low-literacy users, with icons still primary.
- **You-vs-expected replay:** checkpoint snapshots compared at the end of the session.

---

## 7. Pitch lines (hand to Haidah)

> "Every competitor tells you **what** to do. Pasang3D checks **whether you did it right** —
> before the clip snaps."

> "We didn't add features. We removed the four places where a first-time repairer stops:
> orientation, part identity, the irreversible moment, and small print."

> "The accessibility mode is not a settings page. It is the same app, readable from across
> a kitchen."

**Rubric mapping:** Orientation Alert → *AI/3D integration* + *prototype*; Before You Screw →
*measured error reduction*; Besar & Jelas → *inclusive services / language accessibility*;
badge sheet → *circular economy* (fix instead of replace).
