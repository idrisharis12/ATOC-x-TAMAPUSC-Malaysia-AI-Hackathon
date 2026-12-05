# 07 · Share pack — what to send, and the exact message

**Attachment (send the file, not the link):** `Pasang3D-UIUX-Pack.pdf` (11 pages, A4 landscape)
**Owner:** Hani · **Do not** paste raw GitHub links at Haidah — attach the PDF and keep the
link only as a backup.

---

## 1. Message to Haidah (`@Nexoxeus`) — implementation

> Haidah, interface pack dah siap — PDF attached (11 pages).
>
> Yang paling relevant untuk React:
> • p02 — colour tokens, badge shapes, icon set (Tailwind values included)
> • p04–p09 — the 4-step flow, mobile + desktop side by side
> • p07 — the **Before You Screw** gate (the one feature I want in the demo)
> • p10 — BM + **Besar & Jelas** accessibility variant
>
> Three build items only, in this order: orientation cue → alignment gate → Big & Clear.
> Component mapping is on p11 (ExplodedViewer / StepTimeline / RepairScanner / PrintableFixCard).
> Tokens are in `docs/ux/02-visual-system.md` §8 if you want to copy-paste.
>
> Kalau ada yang tak match dengan komponen kau, tell me — I'll adjust the spec, not the other
> way round.

---

## 2. Message to Idris (`@idrisharis12`) — engine

> Idris, PDF attached — the interface pack for #19.
>
> Two things from the engine side:
> • Keep `explodeVector` and `jointType` in the manifest; the Orientation Mistake Alert reads
>   them to decide when a part is asymmetric (p06).
> • The gate (p07) needs no backend — pure UI state between step 3 and 4.
>
> Nothing else changes in your viewer contract. If the rotation state is exposed, I can wire
> the cue in ~30 lines.

---

## 3. Message to Nabihah (`@NurNabihahMirza`) — backend

> Nabihah, interface pack attached (PDF).
>
> For the backend: the E-code path is deliberately **not** part of the 3D flow — it is a
> separate diagnosis module, because there is no part to rotate (p02, research doc §2).
> The 3D cases are the three seeded ones: fridge clip, Khind fan neck, IKEA LACK.
>
> Test kit + logger are in the same folder if you want to log for me on Saturday.

---

## 4. Group message (WhatsApp / Telegram)

> Team — **Pasang3D UI/UX pack** attached (PDF, 11 pages).
>
> Isi: research (kenapa manual 2D gagal), visual system, semua skrin mobile + desktop,
> Before You Screw gate, BM + Besar & Jelas mode, dan APU A/B test kit.
>
> Untuk pitch: slide 3 (problem) dan slide 7 (measured results) copy dah siap dalam
> `06-pitch-handoff.md` — cuma isi nombor lepas test.
>
> Test hari ini/Sunday pagi: 10 orang, 2 condition, guna `05b-test-logger.html`.
> Siapa boleh tolong log? I need one person on the timer.

---

## 5. Email version (if needed)

**Subject:** Pasang3D — UI/UX interface pack (PDF) + Saturday test kit

Hi all,

Attached is the Pasang3D interface pack (11 pages, PDF):
1. Visual system — palette with verified contrast, part badges, icons, step rules
2. Home + 4-step flow, mobile and desktop
3. Orientation alert + "Before You Screw" alignment gate
4. BM and Besar & Jelas accessibility variants
5. Accessibility acceptance checklist and hand-off

Also in the repo folder `docs/ux/`: research (`01`), visual spec (`02`), feature ideation
(`04`), A/B test protocol (`05`), test logger (`05b`), and the pitch hand-off (`06`).

The test runs at Audi 6: 10 participants, counterbalanced A/B, ~10 minutes each. I need one
logger and one runner.

— Hani

---

## 6. Sending checklist

- [ ] Attach `Pasang3D-UIUX-Pack.pdf` (not the HTML, not a link)
- [ ] Name the file exactly `Pasang3D-UIUX-Pack.pdf` so it stays findable
- [ ] Send Haidah the implementation message, not the group one
- [ ] Keep the GitHub branch link as backup only: `feat/pasang3d-ux-hani-19`
- [ ] Ask for one acknowledgement from Haidah: "tokens + gate understood?"
- [ ] Do not send the PDF before the page count is 11 (regenerate if stale)
