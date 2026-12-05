# 05 · APU on-site A/B test kit — 10 participants, measured results

**Owner / facilitator:** Hani (`@effahanifkrz`) · **Issue:** #19 · **Feeds:** Haidah's pitch deck §Measured Results
**Venue:** Audi 6, APU KL · **Design:** within-subject A/B, counterbalanced · **n = 10 target**

> The rubric gives **30 %** to measured results and explicitly penalises presenting expected
> benefits as measured ones. So the kit is built around one rule: **report exactly what
> happened, including the parts where 3D lost.**

---

## 1. What we are testing

| # | Hypothesis | Metric | Claim if supported |
|---|---|---|---|
| H1 | 3D rotation reduces time to seat the clip | seconds, start → "done" | "Median 2D **__ s** vs 3D **__ s**" |
| H2 | 3D reduces orientation errors | error count per participant | "**__** orientation errors with 2D vs **__** with 3D" |
| H3 | 3D raises confidence | 1–5 pictographic scale | "**__/5** vs **__/5** self-rated confidence" |
| H4 | Users prefer 3D for *orientation*, not for *reading* | forced choice + quote | "**__/10** would use 3D again" |

**Not tested:** long-term learning, real repair success at home, cost savings. Say so.

---

## 2. Design (protect it from yourself)

- **Within-subject:** every participant does the same task twice — once with A (paper), once
  with B (3D). This halves the sample-size problem and controls for ability.
- **Counterbalanced:** P01, P03, P05… do **A → B**; P02, P04, P06… do **B → A**. This
  cancels order and fatigue effects.
- **Same task, same object, same words.** Only the representation changes.
- **Wash-out:** reset the physical kit between conditions (new clip seated in the same start
  position, tray off). 60 seconds.
- **No coaching.** One sentence, said once, at the start.
- **Stop rules:** 90 seconds with no progress → record as *not completed*, move on. Do not
  rescue. A rescue invalidates the time, not the participant.

---

## 3. Participants

**Target 10**, recruited in the venue (not teammates, not anyone who has seen the wireframes).

Mix to aim for (adjust to who is actually there — record the real mix):
- ≥ 3 participants aged **55+**
- ≥ 4 who have **never** assembled flat-pack furniture
- ≥ 2 whose first language is **not English**
- all: smartphone users, no prior attempt at this exact fridge clip

**Screen-out:** has replaced this exact fridge shelf clip before · works in appliance repair ·
has seen the prototype today.

**Recruit line (BM):**
> "Kami pelajar APU, tengah uji arahan pemasangan. Boleh luang 8 minit? Kami tak jual apa-apa."

**Recruit line (EN):**
> "We're APU students testing assembly instructions. Could you spare 8 minutes? We're not selling anything."

**Thank-you:** small snack/drink or RM 5 token if budget allows. Say it is a thank-you, not
payment for a positive answer.

---

## 4. Roles

| Role | Who | Job |
|---|---|---|
| **Facilitator** | Hani | Reads the script, holds the object, never helps, asks the closing questions |
| **Logger / timer** | one teammate (rotate) | Runs [`05b-test-logger.html`](05b-test-logger.html), counts errors, writes quotes |
| **Runner** | optional | Recruits the next participant, resets the kit, keeps the queue |

If you are alone: run the logger on a phone and use its timer; skip quotes you cannot write
down, never invent them.

---

## 5. Materials checklist

- [ ] Fridge door bin + shelf, **2 replacement clips** (one spare — it will snap)
- [ ] Printed A4 2D diagram, **laminated** (the control condition)
- [ ] Tablet/laptop on a stand with the 3D condition open, **charged + offline copy loaded**
- [ ] Printed [`05b-test-logger.html`](05b-test-logger.html) paper tally as backup
- [ ] Timer (the logger has one; phone stopwatch as backup)
- [ ] Consent slips (or verbal consent recorded in the logger)
- [ ] 1 kg weight / two 500 ml bottles for the final hold check
- [ ] Wipes, gloves, small tray for broken plastic
- [ ] Snacks / tokens, sign-up sheet, pens
- [ ] Phone camera for one consented photo of the setup (for the deck)

---

## 6. Run sheet (per participant ≈ 10 min)

| Min | What happens | Say |
|---|---|---|
| 0:00 | Greet, screen-out questions | "Adakah anda pernah tukar klip rak peti sejuk ini?" |
| 0:30 | Consent + photo permission | "Boleh saya rekod masa dan komen? Nama tidak diambil." |
| 1:00 | Condition 1: read task, start timer | "Tugas: pasang klip ini supaya rak boleh pegang botol." |
| 1:00 | **Do not help.** Note errors silently | "Saya tak boleh tolong, tapi saya boleh rekod." |
| 4:30 | Stop / done, record, satisfaction | "Dari 1–5, betapa yakin anda tadi?" |
| 5:00 | Reset kit, swap condition | "Sekarang cara kedua, tugas sama." |
| 8:30 | Closing questions + quote | "Yang mana lebih mudah? Kenapa?" |
| 9:30 | Thank, next participant | — |

**Task wording (BM):**
> "Klip rak pintu ini patah. Guna [kertas ini / skrin ini] untuk pasang klip baru supaya rak
> boleh pegang botol. Beritahu saya bila anda rasa sudah siap."

**Task wording (EN):**
> "This door shelf clip is broken. Use [this paper / this screen] to fit the new clip so the
> shelf can hold a bottle. Tell me when you think it's done."

---

## 7. Metric definitions (write these on the tally sheet)

| Metric | Start | Stop | Notes |
|---|---|---|---|
| **Completion** | "Go" | user says done **and** 1 kg holds 3 s | binary; a rescue = not completed |
| **Time** | "Go" | user says done | seconds, 1 decimal; cap 90 s no-progress → 90* |
| **Error** | any of E1–E4 | — | count each attempt, not each second |
| **Help level** | 0–3 | at the moment of help | 0 none · 1 gesture only · 2 verbal hint · 3 physical help |
| **Confidence** | after each condition | 1–5 | pictographic, no words needed |
| **Preference** | after both | A / B / no difference | plus one sentence why |

**Error taxonomy** (so two loggers count the same way):
- **E1 wrong part** — picks the tray/pin instead of the bracket (or vice versa).
- **E2 wrong orientation** — inserts the bracket rib-outward, or tries to seat it upside-down.
- **E3 wrong order / force** — pushes the tray before the pin, forces a part that does not fit.
- **E4 lost place** — asks "which step?", re-reads the same diagram twice, or goes silent >10 s.

A single attempt that fails and is corrected = **1 error**. Repeating the same wrong action
three times = **3 errors** (that is the point — it shows the diagram failed).

---

## 8. Satisfaction & quotes

Three pictographic questions after **each** condition (5 = easiest):

1. How clear was it? / *Jelas?*
2. How confident were you? / *Yakin?*
3. Would you use it again? / *Guna lagi?*

**Quote capture rules:** write the participant's words in their language, do not translate
into marketing speak, and never invent. A usable quote is specific:
> "Saya tak nampak mana bahagian depan." (P07, 62, BM)

Record age band and first language next to the quote **only if the participant agrees** —
otherwise just the participant ID.

---

## 9. Analysis (n = 10, keep it honest)

- Report **median + range**, not means (one 90 s outlier destroys a mean).
- Report **completion out of 10** for each condition.
- Report **total errors** and **errors per participant**.
- Paired comparison: for each participant, `time_3D − time_2D`. Count how many were faster.
  Report "**7/10 were faster with 3D**" — do not run a significance test on n = 10 and do not
  write "p < 0.05".
- If someone was faster on paper, say so and explain (e.g. "P04 had done this repair before").
- Label everything **"exploratory, n = 10, single session"**.

**Worked example of the report sentence (fill the brackets):**
> In a counterbalanced within-subject test with **10** APU participants (**__** aged 55+),
> median time to fit the clip was **__ s** with the 2D manual versus **__ s** with Pasang3D
> (**__/10** faster with 3D). Orientation errors fell from **__** to **__**. Median confidence
> rose from **__/5** to **__/5**. One participant (**P0_**) was faster with paper; we report
> this because the sample is small and exploratory.

**If you only get 6 participants:** report n = 6 everywhere. Never write 10.

---

## 10. Ethics & safety

- Verbal consent before timing; the participant can stop at any time and still gets the token.
- No names in the dataset — `P01…P10` only. Photos only with explicit permission, faces
  optional/avoided.
- Unplug appliances for the fan case; blades removed before handling.
- The clip is small plastic: keep spare, sweep broken pieces, no barefoot area.
- Do not test with a real loaded fridge door (weight test on the table only).
- Delete raw recordings after the numbers and quotes are extracted, or keep them on the
  team drive with consent noted.

---

## 11. Timeline options (it is already Saturday afternoon)

**Plan A — Sunday 08:45–10:30 (recommended, fits before 10:45 freeze):**
08:45 set up both stations · 09:00–10:20 run 10 participants (≈8 min each, 2 min buffer) ·
10:20–10:40 analysis + numbers into the deck.

**Plan B — tonight 17:00–18:00 (if the hall is still busy):**
6 participants max, n = 6 in the report, full analysis by 18:30. A smaller honest sample beats
a fabricated larger one.

**Plan C — during the demo (risky):** do not. A judge watching a participant struggle is not
a controlled test; it is theatre.

---

## 12. Hand-off to Haidah (paste into the deck)

1. The filled report sentence from §9.
2. One table: `Condition | Completed | Median s | Orientation errors | Confidence`.
3. One quote per condition (§8), attributed by ID + age band.
4. One photo of the two stations side by side.
5. The limitation line: *"Exploratory, n = 10, one session, single task; not a product trial."*

Do not put a percentage improvement on a slide unless it is computed from the table above.
