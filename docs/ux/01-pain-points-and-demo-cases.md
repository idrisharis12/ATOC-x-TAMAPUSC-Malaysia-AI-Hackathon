# 01 · Repair pain-point research → 3 locked demo cases

**Owner:** Hani (`@effahanifkrz`) · **Issue:** #19 · **Build consumers:** Nabihah & Idris · **Pitch consumer:** Haidah
**Status:** cases locked against the seeded manifest · **No measured numbers yet** (they arrive after the APU test)

> Rubric guardrail: the handbook explicitly separates **measured results** from **expected
> benefits**. Everything below is either a mechanism, an observation, or a hypothesis marked
> **[H]**. Nothing is presented as a test result.

---

## 1. Why 2D manuals fail — seven mechanisms

| # | Mechanism | What the user experiences | Pasang3D response |
|---|---|---|---|
| 1 | **Depth is deleted** | A flat drawing has no occlusion or parallax, so the user must mentally rotate 2D into 3D. Wrong flips and mirrored parts are the predictable error. | Rotatable model; front/back surfaces visually distinct; exploded view. |
| 2 | **Parts are hard to tell apart** | Clips, dowels and cam wheels look alike in a pile; labels are tiny with thin leader lines. | Shape + colour + number badges repeated on the model and on the physical part. |
| 3 | **Steps have no state** | A still frame has no before/after and no rewind. Users can't see what the action changed. | One action per screen, progress dots, checkpoints, "you vs expected". |
| 4 | **Language and literacy** | Text-heavy steps with technical nouns (cam lock, dovetail, M6 pivot). Malaysia's multilingual reality means any one language excludes someone. | Icon-first steps, ≤3-word strings, `en/ms/zh` toggle, optional read-aloud. |
| 5 | **Bad context of use** | Poor light, floor-level work, one hand holding a part, greasy fingers, paper tears. Print can't zoom. | High contrast, ≥56 px targets, single-hand bottom controls, pinch-zoom. |
| 6 | **No confidence signal** | The manual never says "that's right". Uncertainty → guessing → forcing → snapped clip, stripped cam lock, cracked particleboard. | Confirmation gate **before** the irreversible action ("Before You Screw"). |
| 7 | **Manuals are bought by logistics** | Wordless exploded drawings are cheap to ship and need no translation — the comprehension cost is externalised to the customer. | Sell the comprehension saving, not the print saving. |

**Thesis line for the deck:**
> *The manual shows the part, but not the relationship — so the user has to build the missing
> 3D model in their head, at the exact moment they are least able to.*

**Sourcing checklist before any number reaches a slide** (Nabihah/Idris):
manufacturer return/damage data · published BILT/iFixit case studies you have actually read ·
2–3 Malaysian repair-shop interviews. Anything that fails this stays a hypothesis.

---

## 2. Candidate scoring — why these three

Scored 1–5, weighted for a **one-day, on-site APU demo with 10 strangers and one table**.

| Candidate | Familiar (MY) | 3D part visible | Safe & repeatable | Cost / portable | Demo < 3 min | Photo value | Total /30 |
|---|---|---|---|---|---|---|---|
| **Fridge door shelf clip** | 5 | 5 | 5 | 5 | 5 | 5 | **30** |
| **Stand fan neck / tilt knuckle** | 5 | 4 | 4 | 4 | 4 | 4 | **25** |
| **IKEA flat-pack cam joint** | 5 | 4 | 4 | 3 | 4 | 5 | **25** |
| Blender base bracket | 4 | 3 | 2 (blades) | 5 | 4 | 3 | 21 |
| Washing-machine E-code diagnosis | 5 | **1** | 4 | 5 | 3 | 3 | 21 |

**Locked:**

| Priority | Case | Seeded session ID | Steps | Broken / printable part |
|---|---|---|---|---|
| 1 (primary) | Panasonic NR-BL307 door bottle shelf clip | `panasonic-fridge-shelf-clip` | 4 | `right-locking-bracket` · PETG/PLA+ · RM 1.60 vs RM 145 |
| 2 | Khind SF1682 16" stand fan neck | `khind-fan-neck-joint` | 4 | `tilt-ratchet-knuckle` |
| 3 | IKEA flat-pack shelf corner joint | `ikea-lack-cam-bracket` | 4 | `corner-l-brace` |

**Existing depth demo (not an A/B task):** `ikea-billy-bookcase` — 14 steps, used for the
"we can go deep" beat in the pitch.

**Washing-machine error codes are not dropped — they are reclassified.** They fail the
"part relationship in 3D" test (there is no part to rotate), but the backend already has an
E-code analyzer. They become the **diagnose** module on the roadmap: symptom tree → part
identification → then hand off to the 3D step flow. Blender is Case 2's backup if the fan
can't be sourced safely.

---

## 3. Case 1 — PRIMARY — fridge door bottle shelf clip

**Object:** Panasonic NR-BL307 door bottle shelf retainer. **Job:** free the tray, remove the
cracked right bracket, fit the printed replacement the right way round, click the tray back.

**Why paper fails here:** the bracket is asymmetric — a 45° dovetail rib, a flat seat and a
pin channel. In a 2D exploded drawing it reads as symmetric, so it is fitted rib-outward,
won't seat, and either snaps or the tray tilts on the next door close. This is the "I gave up
and bought a whole shelf" moment in a Malaysian kitchen.

**Steps (exactly as seeded — keep this order in the wireframe and the test):**

| Step | Icon | Target part | Action | Badge | Check |
|---|---|---|---|---|---|
| 1 | `pull` | `acrylic-bottle-tray` | Lift the clear tray straight up ~15 mm to unhook it | ① | Empty the shelf first; don't lever on the door seal |
| 2 | `unscrew` | `retaining-pin` | Pull the vertical pin up out of the cracked channel | ② | Keep the pin — it is reused |
| 3 | `print-part` | `right-locking-bracket` | Slide the printed bracket onto the right dovetail rail, **rib inward** | ③ | **Orientation Alert** + **Before You Screw** gate |
| 4 | `snap-in` | `door-liner-rail` | Re-insert the pin, lower the tray until a firm click | ④ | Push down, not sideways |

**Kit for Audi 6 (bring doubles — one will snap):**
1 old fridge door bin + 1 shelf · 2 replacement clips (one pre-broken to show, one good) ·
2 laminated A4 2D diagrams · 1 tablet on a stand + 1 phone backup · wipes · gloves ·
1 kg weight (or two 500 ml bottles) for the load check · spare clip · printed consent slips.

**Success criterion:** replacement seated, rib inward, tray clicked down, holds 1 kg for
3 seconds, participant says "done". Facilitator records completion + seconds + errors.

**2D condition:** the manufacturer-style A4 exploded diagram printed and laminated, plus one
text line. No coaching, no pointing.

**3D condition:** the slider prototype (or the live app at `/ux/03-wireframes.html` until
Haidah's React version is ready). Rotation is the only new affordance.

---

## 4. Case 2 — Khind SF1682 stand fan neck

**Pain point:** the tilt ratchet knuckle is keyed. Paper shows the parts side by side but not
which face the key sits on, so users fit it 180° out and the fan droops or won't tilt. The
object is tall, visible and photogenic — good for the pitch photo and for judges walking past.

**Steps (as seeded):** unscrew `tension-knob` → slide out `m6-pivot-bolt` (support the yoke)
→ seat printed `tilt-ratchet-knuckle` into `stand-column-collar` → re-thread bolt and tighten.

**Safety boundary:** unplugged at the wall; blade and guard removed before step 2; never test
tilt at height — fan stays on the table for the demo.

---

## 5. Case 3 — IKEA flat-pack cam joint (LACK)

**Pain point:** cam-lock arrows must point at the hole *before* the 180° turn, and dowels must
sit halfway in the correct face. The classic failure is a panel flipped so the hole is on the
outside — invisible in a line drawing.

**Steps (as seeded):** align `cam-lock-wheel` arrow to the outer edge → seat both
`wood-dowel-pins` halfway → print/seat the `corner-l-brace` → press panels flush, turn cam
180° clockwise, fasten the brace.

**Why third:** most familiar story, slowest to reset between 10 participants, least portable.
Use it as the **pitch narrative** ("this is the IKEA moment everyone knows") while the
measured test runs on Case 1.

---

## 6. Fair A/B rules (protect the 30% rubric)

Both conditions get the same object, same 4 steps, same facilitator, same timer rules. Only
the representation changes.

- **A · 2D:** A4 exploded diagram + original text, laminated. No rotation, no highlight, no checklist.
- **B · Pasang3D:** rotation slider, exploded toggle, shape/colour badges, one action per
  screen, "Before You Screw" gate, confirmation.

**Facilitator must not point** at the diagram or screen. Say once, at the start:
> *"Saya tak boleh tolong, tapi saya boleh rekod."* / *"I can't help, but I can record."*

**Counterbalance:** odd participant numbers start with 2D, even with 3D (or 5/5 split) so
order and fatigue don't favour 3D.

---

## 7. Q&A risks and defensible answers

| Judge question | Answer |
|---|---|
| "Is this just BILT?" | BILT is English-first and furniture-first. We are zero-language, elderly-first and repair-first — clip-level spares and appliance parts, not just flat-pack. |
| "Do you have results?" | "Ten participants, within-subject A/B, at APU. Here are completion rates, median seconds, error counts — including where 3D did **not** help." |
| "Does it need a 3D scanner?" | "No. The demo cases are modelled parts. Scanning is roadmap, not a dependency." |
| "Why would manufacturers pay?" | "Fewer support calls and fewer spare-part returns. The badge sheet can be printed on the part bag at zero marginal cost." |
| "Elderly users can't use 3D." | "That is exactly the hypothesis we tested. Rotation is the only gesture; everything else is tap. If it slowed them down, we report it." |

---

**Build hand-off:** Nabihah & Idris only need Case 1 to be perfect by Sunday 09:00. Cases 2
and 3 can stay at storyboard/photo level in the deck.
