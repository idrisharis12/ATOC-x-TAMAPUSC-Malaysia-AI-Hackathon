# Hi3D Special Track — 20 Malaysian AI MVP Ideas (5 per Official Pillar)

Brainstorming catalog for all 4 teammates (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`) working on Phase 0 Issues `#1`–`#5` for **Hi3D Special Track | Imagine Beyond 3D**.

> **Key Judging Rule Applied Across All 20 Concepts:**
> `AI Pre-Processing (LLM/Vision) -> Hi3D Generation / Splitting / Relief / Multi-View -> Irreplaceable Downstream 3D Utility`
> Every concept fails if flattened to a 2D PNG.

---

## Pillar 1: Interactive Entertainment (5 Ideas)

1. **GasingClash 3D (AI Physics Top-Spinning Arena)**
   - **Malaysian Hook:** Digital revival of Malaysian *Gasing* spinning-top battles.
   - **Pipeline:** Sketch a top or snap any tabletop object -> Vision LLM computes mass distribution, attack ring sharpness & stamina stats -> **Hi3D (`hitem3dv2.1` `.glb`)** -> spawns into a multiplayer Three.js / Cannon-es physics bowl controlled via mobile QR.
   - **Why 2D Fails:** Real 3D convex-hull collisions, center-of-gravity wobble, and angular momentum knockouts require 3D geometry.

2. **WarungForge 3D (Audience-Injected Pasar Malam Physics Party Game)**
   - **Malaysian Hook:** Co-op Malaysian *Pasar Malam* / *Mamak* chaos game where spectators drop custom 3D props live into the match.
   - **Pipeline:** Audience scans QR, snaps an object or types a street-food mashup -> LLM stylizes image + assigns weight/bounciness -> **Hi3D `.glb`** drops live from the sky into a WebGL/Godot 4 physics stage.
   - **Why 2D Fails:** 3D rigid-body stacking, throwing arcs, and 360° prop collisions rely on real meshes.

3. **SketchKart KL (Draw-Your-Chassis Street Racer)**
   - **Malaysian Hook:** Arcade time-trial along a neon KL / Bukit Jalil track driving a vehicle doodled on paper/phone.
   - **Pipeline:** Doodle car/kapcai -> Vision cleans side/front silhouette + estimates drag -> **Hi3D `.glb`** chassis -> auto-mounts raycast wheel suspension in Three.js to drive on stage within 30s.
   - **Why 2D Fails:** 3D chase camera, ramps, banking turns, and suspension roll require volumetric geometry.

4. **Wayang Boss Forge (Destructible Limb Boss Battler via Split API)**
   - **Malaysian Hook:** Southeast Asian myth boss battler (*Garuda*, *Naga Tasik Chini*) with physically detachable 3D limbs/armor.
   - **Pipeline:** Prompt/sketch mythical boss -> **Hi3D `.glb` + Model Splitting API (`/split/create-task`, 4–6 parts)** -> imports separate head/wings/arms chunks into WebGL/Godot so striking weak points physically breaks off that exact 3D limb mid-fight.
   - **Why 2D Fails:** Real-time 3D part detachment powered directly by Hi3D's segmentation API.

5. **EscapeBilik AI (Generative 3D Spatial Mystery Box)**
   - **Malaysian Hook:** Detective puzzle box inspecting 3D Malaysian artifacts (keris, Kopitiam lockbox, Nyonya porcelain) to unlock clues.
   - **Pipeline:** LLM writes interlocking 3-clue mystery -> **Hi3D (`hi3dv3.0` PBR `.glb` + 2.5D Relief)** embeds clues on undersides, silhouettes, and relief engravings -> players rotate, align perspectives, and fit 3D keys in WebGL.
   - **Why 2D Fails:** Perspective-alignment puzzles and hidden underside relief clues require 360° 3D inspection.

---

## Pillar 2: Digital Art (5 Ideas)

6. **SentuhSeni (2.5D Tactile Art & Heritage Plaques for Visually Impaired)** *(Double-Dip: Inclusive Accessibility)*
   - **Malaysian Hook:** Makes Malaysian paintings, mosque/temple motifs, and family photos *touchable* for blind/low-vision users.
   - **Pipeline:** Upload 2D artwork/photo -> Vision simplifies into high-contrast semantic depth layers + writes Braille/BM/EN audio guide -> **Hi3D Image-to-Relief API (`/depth/query-task`)** outputs depth-calibrated tactile **`STL` / `3MF` / `GLB`** plaques for 3D printing + WebGL finger-trace audio preview.
   - **Why 2D Fails:** Physical Z-axis tactile elevation (`STL`) for human touch cannot exist in 2D.

7. **Peranakan Kiln AI (Generative Ceramic, Pewter & Brass PBR Atelier)**
   - **Malaysian Hook:** Digital craft studio inspired by Royal Selangor pewter, Baba-Nyonya porcelain, and Terengganu brassware.
   - **Pipeline:** Sketch vessel silhouette + pick heritage craft -> LLM generates multi-view reference -> **Hi3D (`hi3dv3.0` `pbr=1` + `request_type=2` re-texturing)** -> studio HDRI WebGL gallery swapping live between glazed porcelain, hammered pewter, and gold-leaf batik.
   - **Why 2D Fails:** PBR specular reflections, fresnel glaze, and 360° silhouette form require real 3D PBR maps.

8. **WayangBayang 3D (Shadow-Projection Sculpture Studio)**
   - **Malaysian Hook:** Modern *Wayang Kulit* shadow-installation art — abstract 3D sculptures engineered to cast dramatic shadows onto a *kelir* screen when lit at the right angle.
   - **Pipeline:** Enter a Malaysian *peribahasa* or motif -> LLM designs sculptural prompt -> **Hi3D `.glb`** placed on a virtual stage with movable `SpotLight` shadow projection + downloadable `.stl` desk lamp sculpture.
   - **Why 2D Fails:** Volumetric ray/shadow projection changing dynamically with 3D light angles requires a 3D mesh.

9. **RimbaTerrarium AI (Generative Rainforest Micro-Biome Sculptor)**
   - **Malaysian Hook:** Digital & AR Malaysian rainforest terrariums (Rafflesia, pitcher plants, hornbill, karst) shaped by live weather or mood.
   - **Pipeline:** Describe mood or snap desk corner -> LLM curates 3–4 tropical elements -> **Hi3D modular `.glb`** assets auto-scattered onto a glass terrarium base with water/wind shaders + **`USDZ` AR** desk placement.
   - **Why 2D Fails:** Multi-asset spatial depth, glass refraction, and AR desk placement require a 3D scene graph.

10. **TotemStack MY (Modular Interlocking Art Toys via Split + Joints)**
    - **Malaysian Hook:** Collectible designer art totems inspired by Sarawak/Sabah motifs and blind-box culture.
    - **Pipeline:** Prompt stylized totem -> **Hi3D `.glb` -> Split API (`dovetail` / `pin` joints)** slices into swappable head/torso/base modules -> WebGL mix-and-match combiner + multicolor `3MF` slicer export.
    - **Why 2D Fails:** 3D socket alignment and print-ready mechanical `pin`/`dovetail` connectors are pure 3D geometry.

---

## Pillar 3: Product Design (5 Ideas)

11. **Gerai3D (`BazaarForge AI` — Single-Photo SME 3D/AR Cross-Border Studio)** *(Double-Dip: SMEs & Cross-Border Commerce)*
    - **Malaysian Hook:** Turns 1 smartphone photo from a Malaysian Shopee/TikTok/Pasar Malam seller into an interactive 3D studio turntable + zero-app iPhone AR + BM/EN/ZH cross-border listing in 60s.
    - **Pipeline:** Snap item -> `rembg` cutout + Vision extracts category/size -> **Hi3D (`hi3dv3.0` PBR)** exports **`GLB` + `USDZ`** -> generates BM/EN/Simplified Chinese listing + MY–SG–CN HS-code/shipping estimate + live AR QR code on stage.
    - **Why 2D Fails:** True-scale AR table placement (`USDZ`) and 360° inspection solve cross-border buyer trust in ways flat photos cannot.

12. **SnapToy Studio (Articulated Action Figure & Mascot Factory)**
    - **Malaysian Hook:** Custom poseable chibi figurines for campus clubs, indie creators, and graduation gifts.
    - **Pipeline:** Selfie (**Hi3D Portrait Mode**) or mascot sketch -> `Hi3D Agent` styles chibi -> **Hi3D Split API (`character_split_template` + `ball` joints)** builds poseable ball-jointed limbs + **Multicolor API (`3MF`)** + computes filament grams & RM unit cost.
    - **Why 2D Fails:** Mechanical `ball` joints, manifold repair, and slicer volume cost calculation require 3D CAD/mesh processing.

13. **KotakFit AI (Irregular Product-to-Custom Packaging & Insert Generator)** *(Double-Dip: SMEs + Circular Cities)*
    - **Malaysian Hook:** Stops broken sambal/ceramic/perfume parcels and excess bubble wrap for Malaysian micro-brands.
    - **Pipeline:** Snap irregular product + 1 height measurement (cm) -> **Hi3D metric-scaled `.glb`** -> boolean cavity script computes exact contoured protective insert (`STL` mold + cardboard die-line SVG) with animated 3D drop-in fit check.
    - **Why 2D Fails:** Volumetric cavity subtraction and clearance checks around an irregular product require its 3D geometry.

14. **RuangKita AR (Bilik Sewa & Secondhand Furniture Room-Fit Check)**
    - **Malaysian Hook:** Helps APU students & KL condo renters test if a Carousell/Shopee desk or chair actually fits their small room before buying.
    - **Pipeline:** Paste listing photo + width in cm -> Vision cleans background -> **Hi3D** generates real-scale **`GLB` + `USDZ`** -> scan QR to place directly on your dorm floor via WebXR / iOS AR Quick Look with clearance dimension lines.
    - **Why 2D Fails:** Real-world centimeter floor-footprint & doorway/corner clearance testing in AR requires a scaled 3D model.

15. **SulamKraf 3D (Baju Raya Hardware & Machine-Embroidery Co-Designer)**
    - **Malaysian Hook:** Bridges Malaysian modest fashion & streetwear creators from motif sketch to physical garment hardware + stitch files.
    - **Pipeline:** Upload bunga raya / songket sketch -> splits into **machine-embroidery file** (**Hi3D Image-to-Embroidery** `.dst`/`.tbf`) + **3D kerongsang/brooch/button hardware** (**Hi3D Relief/Mesh** metallic PBR `.glb` + castable `.stl`), previewed on a 3D garment drape.
    - **Why 2D Fails:** Produces castable `.stl` hardware + `.dst` industrial stitch paths + 3D garment preview simultaneously.

---

## Pillar 4: Creative Storytelling (5 Ideas)

16. **WarisanVerse (Living Malaysian Folklore Miniature Theater)**
    - **Malaysian Hook:** Interactive 3D diorama stages bringing *Puteri Gunung Ledang*, *Mahsuri*, and heritage crafts alive for schools & museums.
    - **Pipeline:** Speak/type story scene in BM/EN/ZH -> LLM director scripts 3 props/characters + bilingual narration -> **Hi3D `.glb`** props arranged on a rotating miniature WebGL stage with camera cuts and clickable artifact lore + classroom `.stl` downloads.
    - **Why 2D Fails:** Spatial stage choreography, 360° artifact hotspots, and printable classroom props require 3D scenes.

17. **Kenangan3D (Spoken Elder Memory-to-3D Keepsake Box)** *(Double-Dip: Community Wellbeing)*
    - **Malaysian Hook:** Turns grandparents' spoken stories (*"kedai kopi papan 1970, basikal tua atuk"*) into rotatable 3D keepsake dioramas with spatial voice memories.
    - **Pipeline:** 30s voice recording in BM/Mandarin/Cantonese/Tamil/EN -> Speech+LLM extracts era artifacts -> **Hi3D** reconstructs `.glb` keepsakes on a pedestal with spatial audio pins anchored to 3D coordinates + **`USDZ` AR** table projection.
    - **Why 2D Fails:** Spatialized voice pins anchored onto a rotatable 3D memory pedestal & AR projection cannot work as a flat image.

18. **BukuTimbul AR (Crayon Drawing-to-Pop-Up 3D AR Storybook)** *(Double-Dip: Education & Language Accessibility)*
    - **Malaysian Hook:** Turns a Malaysian child's paper crayon drawing into a trilingual (BM/EN/ZH) pop-up AR storybook starring their exact character.
    - **Pipeline:** Snap child's drawing -> Vision preserves crayon texture -> **Hi3D** builds **`GLB` + `USDZ`** 3D character -> LLM generates 3-page read-along story while the character pops up volumetrically above a QR story mat on the judging table.
    - **Why 2D Fails:** Watching a child's flat doodle stand up in 3D AR on physical paper is an unmistakable spatial transformation.

19. **Saksi3D (Voice-to-3D Traffic & Flood Incident Reconstructor)** *(Double-Dip: Smart Mobility / Climate)*
    - **Malaysian Hook:** Turns messy Manglish/BM accident or flood witness descriptions (*"kereta putih keluar simpang kiri..."*) into clear, multi-angle 3D timeline replays for JPJ/insurance clarity.
    - **Pipeline:** Voice description + 1 damage photo -> LLM extracts lane geometry & collision keyframes -> **Hi3D** generates vehicle/obstacle `.glb` props and animates a scrubbable 3D birds-eye + driver-POV replay.
    - **Why 2D Fails:** Switching between driver blind-spot POV and overhead trajectory scrubbing requires a true 3D spatial timeline.

20. **MuziumPoket (Multi-View Scan-to-3D Micro-Museum & Surface Pin Curator)**
    - **Malaysian Hook:** Lets regional Malaysian museums, clan houses, and campus clubs digitize real artifacts into annotated 3D exhibitions without LiDAR gear.
    - **Pipeline:** Snap 2–4 angles of a physical object -> **Hi3D Multi-View (`multi_images`)** builds accurate **`GLB` + `USDZ`** -> AI curator researches provenance and attaches numbered 3D surface pins onto specific carvings/details inside a walk-through WebGL gallery.
    - **Why 2D Fails:** Multi-view 360° reconstruction + 3D surface-normal annotation pins require real 3D meshes.

---

## Best-in-Pillar Quick Shortlist (Top 4 Standouts)

| Pillar | Top Standout | Key Hi3D Feature Used | Why It Crushes Stage Judging |
| :--- | :--- | :--- | :--- |
| **Interactive Entertainment** | `#4 Wayang Boss Forge` (or `#1 GasingClash 3D`) | `hitem3dv2.1` + Split API (`/split/create-task`) | Live playable 3D physics/destructible limbs—instant crowd reaction |
| **Digital Art** | `#6 SentuhSeni` | Image-to-Relief (`/depth/query-task`) -> `STL`/`GLB` | Unmistakable accessibility impact + physical tactile 3D relief output |
| **Product Design** | `#11 Gerai3D` (or `#12 SnapToy Studio`) | `hi3dv3.0` PBR `GLB` + `USDZ` (or Split `ball` joints) | Strongest Watcha/ATOX commercial monetization + zero-app iPhone AR QR |
| **Creative Storytelling** | `#18 BukuTimbul AR` | `GLB` + `USDZ` AR Pop-Up | Snap a paper doodle on stage -> pops off the table in 3D AR in seconds |
