# 02 · Zero-language-barrier visual system & wireframe spec

**Owner:** Hani (`@effahanifkrz`) · **Implementer:** Haidah (`@Nexoxeus`) in React + Tailwind
**Source of truth for the live prototype:** [`03-wireframes.html`](03-wireframes.html)
**Brand anchor:** the existing Pasang3D moodboard — *warm minimalism: ivory, oat, sand, sage, taupe, clay*.

---

## 1. Design principles (in priority order)

1. **Visual before verbal.** The model, highlight and motion explain the step; text confirms it.
2. **One action at a time.** One part, one verb, one direction. Never two decisions on a screen.
3. **Redundant coding.** Every part is identified by **colour + shape + number**. Lose any one
   (colour-blindness, glare, greyscale print, low literacy) and the part is still identifiable.
4. **Language is a fallback, not the interface.** The screen must be usable with all text hidden.
5. **No dead ends.** Back, replay and "show me" are always reachable with one thumb.
6. **Confirm before irreversible.** The gate sits before the snap/screw/tighten, never after.
7. **Calm, not playful.** This is someone's broken appliance, not a game.

---

## 2. Colour system (contrast verified, not estimated)

Warm neutral canvas from the moodboard. Saturation is reserved for **parts and actions** so
colour always means something.

### 2.1 Canvas & ink

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `ivory` | `#FBF6EE` | App background | — |
| `paper` | `#FFFFFF` | Cards, sheets | — |
| `oat` | `#EFE7DA` | Secondary surface, chips | ink 14.68:1 |
| `sand` | `#E3D5BE` | Dividers, disabled fills | — |
| `taupe` | `#8C7B68` | **Decorative only** (rules, shadows) | 3.79:1 on ivory — **never body text** |
| `ink` | `#191613` | Primary text | **16.75:1** on ivory · 18.02:1 on white |
| `ink-soft` | `#4A4038` | Secondary text, nav | **10.09:1** on white |

### 2.2 Meaning colours (all pass AA with white text)

| Token | Hex | Meaning | White-text contrast |
|---|---|---|---|
| `go` (sage) | `#2F5D45` | Completed / confirmed / safe | **7.57:1** |
| `do` (clay) | `#A8431F` | The part / action of this step | **6.02:1** |
| `warn` | `#8A5A00` | Caution, orientation alert | **5.93:1** |
| `stop` | `#8C1D18` | Danger, wrong action | ~8.4:1 |
| `info` (teal) | `#1F5D5E` | Neutral part 1, hints | **7.54:1** |
| `plum` | `#6B3F6E` | Neutral part 4, secondary data | **8.20:1** |

### 2.3 Part badge colours (4-step fridge case)

Reserved colour per part **and** a shape, so the mapping survives greyscale:

| Step | Part (manifest ID) | Shape | Badge hex | White text |
|---|---|---|---|---|
| ① | `acrylic-bottle-tray` | **circle** | `#1F5D5E` | 7.54:1 |
| ② | `retaining-pin` | **square** | `#4A4038` | 10.09:1 |
| ③ | `right-locking-bracket` *(broken target)* | **diamond** | `#A8431F` | 6.02:1 |
| ④ | `door-liner-rail` | **triangle** | `#2F5D45` | 7.57:1 |

The 3D mesh keeps the app's existing part colours (`#f97316` for the broken target). The badge
colour sits **behind the number**, so the mesh colour and badge colour are allowed to differ —
but the badge must be visually attached to the highlight with a leader dot.

> Rule: max **4 active badges** per step. If a step needs 5, the step is too big — split it.

### 2.4 "Besar & Jelas" accessibility mode

One switch, three changes (no separate app):

- `#FFFDF7` background, **pure `#000` text**, borders `3px`, **no shadows** (glare control).
- Type ×1.25, minimum 18 px body / 28 px step title, targets ≥ **64 px**.
- Badges darken one step and gain a 3 px outline; non-essential animation off (motion and
  vestibular safety); step change fires a short haptic tick on supported devices.

---

## 3. Typography

| Role | Size (mobile / desktop) | Weight | Notes |
|---|---|---|---|
| Screen title | 28 / 36 | 700 | ≤ 4 words |
| Step title | 24 / 28 | 700 | The verb ("Angkat rak", "Lift the tray") |
| Body | 17 / 18 | 400 | line-height 1.55, max 2 lines |
| Part label | 15 / 16 | 600 | Never truncated mid-word |
| Badge number | 20 / 22 | 800 | Tabular figures |

Font: system UI stack for offline reliability —
`-apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif` (Noto covers 中文/proper BM
glyphs). Sentence case everywhere; no all-caps body text.

---

## 4. Part callout badges

**Anatomy:** 40 px shape (56 px in Big & Clear) → white number centred → optional 6 px leader
dot glued to the mesh highlight → optional 2-word label on the *first* appearance only.

**Three places the same badge must appear:**
1. on the 3D model (highlight + dot),
2. in the step card (badge + 2-word label),
3. on the **printable part tag sheet** — the differentiator. Print the badges on stickers or
   the part bag so the physical pile maps to the screen at a glance. This is what makes the
   system work for someone who cannot read the label.

**Badge rules:** one part = one shape+colour, never reused within a session. Numbers follow
step order, not part list order. A broken target always uses the diamond.

---

## 5. Action & rotation icons

The app already defines five action types in `web/src/types/repair.ts`
(`unscrew | pull | align | snap-in | print-part`). Keep the set closed — do not add a sixth
without a design review.

| Icon | Meaning | Drawing rule |
|---|---|---|
| **unscrew** | rotate clockwise / counter-clockwise | screw head + curved arrow; arrowhead ≥ 6 px |
| **pull** | lift / slide out | hand or part + straight arrow, always showing the *exit* direction |
| **align** | line up before joining | two brackets with a dashed centre line + arrow into it |
| **snap-in** | press until click | part + chevron + small "click" burst (3 strokes) |
| **print-part** | fabricate the spare | 3D-printer gantry + filament coil, or a QR-to-part glyph |

**Rotation affordances** (model controls, separate from actions): drag-to-rotate (hand with
circular arrow), front/back chip, reset, exploded slider, layer toggle. All 28 px stroke 2.5,
`ink` on ivory, never relying on colour alone. On touch, the model is the drag target anywhere
in the canvas; controls sit in a 72 px rail that does not cover the part.

---

## 6. Step progression UX

- **Header:** object name + `Langkah 3 / 4` · `Step 3 of 4`. Numbers, not just dots.
- **Dots:** 4 dots, filled = done, ring = current, outline = future. Dots are tappable for
  review, but review never marks a step complete.
- **Thumbnail strip (desktop):** 4 small step thumbnails under the viewer; on mobile this
  becomes a horizontally scrolled chip row in the bottom sheet.
- **Bottom sheet:** step title, badge + part name, one instruction line, action icon, primary
  button ("Seterusnya" / "Next"). Back is a 56 px ghost button on the left.
- **Progress persists** per object in local storage so a user can resume after lunch.
- **Completion:** 4/4 → checklist screen with the part that was fixed, the money saved, and
  "done" — this is the moment the pitch photo is taken.

**"Before You Screw" gate (build-now feature):**
insert one screen between the *align* step and the irreversible action. Two thumbnails:
*your part* vs *expected part*, one question — **"Flush?"** / **"Rapat?"** — with
`yes / not yet`. "Not yet" returns to the same step with the correct face highlighted. The
gate is a 2-second pause that prevents the expensive mistake.

**"Orientation Alert" cue:**
when the user rotates to the wrong face, the back face dims to 35 % and a ghost outline of the
correct orientation fades in with a 1.5 s pulse. Text is optional: a single amber ⚠ badge plus
the arrow. Never auto-correct the model — the user must perform the rotation.

---

## 7. Layouts

### Mobile 390 × 844 (primary — this is what the test runs on)

```
┌──────────────────────────────┐
│ ‹  Panasonic shelf   3/4  ⚙︎  │  56 px header, ink on ivory
├──────────────────────────────┤
│                              │
│        3D VIEWPORT           │  44 % height, ivory walls, floor shadow
│      (drag to rotate)        │  badges + leader dots
│                              │
│  ◐ front/back   ⤢ exploded   │  control rail, 72 px, semi-transparent oat
├──────────────────────────────┤
│ ③ DIAMOND  Right bracket     │  bottom sheet, radius 24 top corners
│ Align the rib inward, then   │  step title 24/700
│ slide onto the rail.         │  2-line max body
│ [ ◀ Back ]   [ Next ▶ ]      │  64 px primary, 56 px ghost
└──────────────────────────────┘
```

### Desktop ≥ 1280

Three columns: **left object/parts rail (280 px)** · **centre 3D viewport (fluid, min 560 px)**
· **right step panel (360 px)**. Same components; the bottom sheet becomes the right panel.
Header spans full width, 72 px. Max content width 1440 px, centred.

### Tablet 768–1024

Two columns: viewport left, step panel right; the object rail collapses into a header menu.

---

## 8. Tailwind tokens for Haidah

```js
// tailwind.config.js → theme.extend.colors
colors: {
  ivory: "#FBF6EE", paper: "#FFFFFF", oat: "#EFE7DA",
  sand: "#E3D5BE", taupe: "#8C7B68",
  ink: { DEFAULT: "#191613", soft: "#4A4038" },
  go: "#2F5D45", do: "#A8431F", warn: "#8A5A00", stop: "#8C1D18",
  info: "#1F5D5E", plum: "#6B3F6E",
},
borderRadius: { card: "24px", sheet: "24px 24px 0 0", chip: "999px" },
```

Suggested component mapping (existing files):

| Spec | Existing component |
|---|---|
| 3D viewport + rotate/explode | `web/src/components/ExplodedViewer.tsx` |
| Step dots, chips, sheet | `web/src/components/StepTimeline.tsx` |
| Object choice / scan | `web/src/components/RepairScanner.tsx` |
| Print/save part card | `web/src/components/PrintableFixCard.tsx` |
| Strings | `web/src/lib/i18n.ts` (`en / ms / zh`) |

---

## 9. Accessibility acceptance criteria (check before Sunday 10:45)

- [ ] Every text/background pair ≥ 4.5:1; large text ≥ 3:1 (values in §2 are the approved pairs).
- [ ] Every part identifiable in greyscale (shape + number, no reliance on hue).
- [ ] All targets ≥ 56 px; ≥ 64 px in Big & Clear.
- [ ] Full flow operable with **text hidden** and **sound off**.
- [ ] Rotation never the only way to complete a step (a front/back chip is enough).
- [ ] No essential info conveyed by animation alone; honours `prefers-reduced-motion`.
- [ ] Works one-handed: primary actions in the bottom third.
- [ ] Keyboard: tabs reach viewer controls, dots, back/next; visible 3 px focus ring.
- [ ] Screen reader: model has a text alternative summarising the step and part.
- [ ] Bahasa Melayu strings fit 2 lines at 390 px (test the longest: "Kurungan Kunci Kanan").

---

## 10. Do / don't

| Do | Don't |
|---|---|
| Keep one saturated colour per step | Rainbow-highlight every part at once |
| Use arrows that show the *exit* direction | Ambiguous double-headed arrows |
| Put the badge on the physical part | Assume the user can map a label list to a pile |
| Say "Rapat?" and show two thumbnails | Write "Ensure proper alignment before proceeding" |
| Let the user rotate | Auto-spin a model the user is trying to inspect |
| Pause before the snap/screw | Congratulate after a broken clip |
