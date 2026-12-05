# 06 · Pitch hand-off (Hani → Haidah)

**Purpose:** everything Haidah needs to drop your research and test results into the deck
without rewriting your meaning. Copy is written to be pasted, then filled with real numbers.

---

## 1. Slide 3 — Problem (replace adjectives with mechanism)

**Headline:** *The manual shows the part. It never shows the relationship.*

| Current deck line | Use this instead |
|---|---|
| "People struggle to interpret flat diagrams" | "A flat drawing deletes depth. The user must rotate a 2D picture into a 3D object — and that is where parts get fitted backwards." |
| "Parts are hard to identify" | "Clips, dowels and cam wheels look alike in a pile. The label is 6 pt and points with a hair-thin line." |
| "Steps feel disconnected" | "A diagram is a still frame. There is no before, no after, no rewind — so the user cannot see what their action changed." |
| "Language & confidence barriers" | "One language, technical nouns, small print. In a Malaysian household that excludes someone at the table." |

**One-line thesis (say it, don't put it on the slide):**
> *The user has to build the missing 3D model in their head, at the exact moment they are
> least able to.*

---

## 2. Slide 7 — Measured Results (fill after the test)

**Table to paste:**

| Condition | Completed | Median time | Orientation errors | Confidence /5 |
|---|---|---|---|---|
| A · 2D printed diagram | __ /10 | __ s | __ | __ |
| B · Pasang3D 3D | __ /10 | __ s | __ | __ |

**Sentence to paste (from the logger's draft claim, then edit):**
> In a counterbalanced within-subject test with **10** APU participants (**__** aged 55+),
> median time to fit the fridge shelf clip was **__ s** with the 2D manual versus **__ s** with
> Pasang3D (**__/10** faster with 3D). Orientation errors fell from **__** to **__**, and median
> confidence rose from **__/5** to **__/5**.

**Limitation line (required by the handbook):**
> Exploratory, n = 10, single session, single task. Not a product trial; no long-term learning
> claim.

**If 3D loses on time** (possible — rotation costs seconds), keep the number and pivot:
> "3D was **__ s** slower to first attempt, but eliminated **__** orientation errors — the
> failure that breaks the clip and sends people to buy a whole new shelf."

That is a stronger, more credible slide than a clean sweep.

---

## 3. Where the numbers go in the existing pack

- `docs/pitches/PASANG3D_SUBMISSION_PACK.md` line ~68: replace
  `[Insert Hani's Saturday 10-student APU test average seconds & error-rate delta here]`.
- `docs/pitches/PASANG3D_PITCH_AND_BUSINESS_MODEL.md` rubric row 7:
  replace `Insert Hani's Saturday 10-student APU test data` with the table above.
- Tick the checklist item "Hani's Saturday APU A/B test numbers inserted".

---

## 4. Honest-wording guardrails (rubric protection)

| Never write | Write instead |
|---|---|
| "Users completed 40 % faster" (unmeasured) | "Median time fell from __ s to __ s (n = 10)" |
| "Eliminates user error" | "Orientation errors fell from __ to __ in this task" |
| "Works for the elderly" | "__ of __ participants aged 55+ completed without help" |
| "AI detects the part" (if not wired) | "Photo-to-part matching is the next milestone" |
| "Validated by users" | "Exploratory on-site test, n = 10" |

If a judge asks for the raw data: the CSV from the logger is the answer. Keep it on the
laptop, exported before the pitch.

---

## 5. What Hani hands over (checklist)

- [ ] `01-pain-points-and-demo-cases.md` → slide 3 + demo choice justification
- [ ] `02-visual-system.md` → design-credibility slide (palette, badges, contrast values)
- [ ] `03-wireframes.html` → screenshot of mobile + desktop side by side for the "product" slide
- [ ] `04-feature-ideation.md` → "what's different from BILT/iFixit" slide
- [ ] `05-apu-ab-test-kit.md` §9 filled → measured-results slide
- [ ] CSV export → appendix / backup slide
- [ ] Two quotes (one per condition) → problem or results slide
- [ ] One photo of the two test stations → proves the test happened

---

## 6. 60-second live demo script (if Hani drives the screen)

| Sec | Do | Say |
|---|---|---|
| 0–8 | Hold up the broken clip | "This RM 1.60 clip is why a RM 145 shelf gets thrown away." |
| 8–20 | Open case, step 1, rotate once | "The manual shows it flat. Here I can turn it." |
| 20–35 | Jump to step 3, rotate to the back on purpose | "Watch: the app warns me before I fit it backwards." |
| 35–48 | Tap Next → Before You Screw gate | "It asks one question before the irreversible move — flush?" |
| 48–60 | Done screen | "Fixed for RM 1.60 instead of RM 145. That is the whole pitch." |

**Failure drill:** if the tablet dies, use `03-wireframes.html` from the laptop, offline. If the
laptop dies, use the printed A4 storyboard and the physical clip — never debug on stage.

---

## 7. Judge Q&A (short answers, no hedging)

- **"Is this BILT?"** "BILT is English-first and furniture-first. We are icon-first,
  elderly-first, and repair-first — clip-level spares, not just flat-pack."
- **"Is the test real?"** "Ten participants at APU today, A/B within-subject, counterbalanced.
  Here is the table and the raw CSV."
- **"Why would a manufacturer pay?"** "Fewer support calls and fewer spare-part returns. The
  badge sheet prints on the part bag for free."
- **"Can it scale?"** "The pipeline is Hi3D split → cached GLB → React viewer. Every new part is
  content, not code."
- **"What did you not build?"** "Scanning, AR, accounts. We cut them to make one repair
  experience genuinely work."
