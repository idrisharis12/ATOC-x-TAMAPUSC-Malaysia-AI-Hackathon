# Hi3D Special Track — 20 Malaysian AI MVP Specs (5 per Official Pillar)

Detailed engineering & judging catalog for all 4 teammates (`@idrisharis12`, `@NurNabihahMirza`, `@Nexoxeus`, `@effahanifkrz`) working on Phase 0 Issues `#1`–`#5` for **Hi3D Special Track | Imagine Beyond 3D**.

> **Key Judging Rule Applied Across All 20 Concepts:**
> `AI Pre-Processing (LLM/Vision) -> Hi3D Generation / Splitting / Relief / Multi-View -> Irreplaceable Downstream 3D Utility`
> Every concept fails if flattened to a 2D PNG.

---

## Pillar 1: Interactive Entertainment (5 Ideas)

1. **GasingClash 3D (AI Physics Top-Spinning Arena)**
   - **Malaysian Hook & Track:** Digital revival of traditional Malaysian *Gasing* spinning-top battles (`Hi3D Special Track`).
   - **End-to-End Pipeline:** Sketch a top or snap any tabletop object -> Vision LLM computes mass distribution, attack ring sharpness & stamina stats -> **Hi3D (`hitem3dv2.1` -> `.glb`)** -> spawns into a multiplayer Three.js / Cannon-es physics bowl controlled via mobile QR.
   - **Hi3D Spec & Credit Estimate:** `POST /open-api/v1/submit-task` (`model=hitem3dv2.1`, `request_type=3`, `export_format=glb`, ~25 credits/model).
   - **30-Second APU Stage Demo:** Two judges scan QR codes, snap or pick custom tops, and battle live on the projector bowl with real-time spin-RPM knockouts.
   - **Why 2D Fails:** Real 3D convex-hull collisions, center-of-gravity wobble, and angular momentum knockouts require 3D geometry.

2. **WarungForge 3D (Audience-Injected Pasar Malam Physics Party Game)**
   - **Malaysian Hook & Track:** Co-op Malaysian *Pasar Malam* / *Mamak* party chaos game where spectators inject custom 3D props live (`Hi3D Special Track`).
   - **End-to-End Pipeline:** Audience scans QR, snaps an object or types a street-food mashup -> LLM stylizes image + assigns weight/bounciness -> **Hi3D `.glb`** spawns live from the sky into a WebGL/Godot 4 physics stage.
   - **Hi3D Spec & Credit Estimate:** `hitem3dv2.1` fast mode (`export_format=glb`, ~25 credits/prop) + pre-warmed Malaysian food/stall prop cache.
   - **30-Second APU Stage Demo:** Audience member submits a wild Malaysian mashup from their seat -> prop drops into the active 3D kitchen stage with chaotic physics collisions.
   - **Why 2D Fails:** 3D rigid-body stacking, throwing arcs, and 360° prop collisions rely on real meshes.

3. **SketchKart KL (Draw-Your-Chassis Street Racer)**
   - **Malaysian Hook & Track:** Arcade time-trial along a neon KL / Bukit Jalil track driving a vehicle doodled on paper or phone (`Hi3D Special Track`).
   - **End-to-End Pipeline:** Doodle car/kapcai -> Vision cleans side/front silhouette + estimates drag -> **Hi3D `.glb`** chassis -> auto-mounts raycast wheel suspension in Three.js to drive on stage within 30s.
   - **Hi3D Spec & Credit Estimate:** `hitem3dv2.1` (`request_type=3`, `export_format=glb`, ~25 credits/chassis).
   - **30-Second APU Stage Demo:** Draw a quick kapcai silhouette on tablet -> chassis loads onto a 4-wheel suspension rig -> drive over ramps along a Bukit Jalil/KL skyline sprint.
   - **Why 2D Fails:** 3D chase camera, ramps, banking turns, and chassis roll physics require volumetric geometry.

4. **Wayang Boss Forge (Destructible Limb Boss Battler via Split API)**
   - **Malaysian Hook & Track:** Southeast Asian myth boss battler (*Garuda*, *Naga Tasik Chini*) with physically detachable 3D limbs/armor (`Hi3D Special Track`).
   - **End-to-End Pipeline:** Prompt/sketch mythical boss -> **Hi3D `.glb` + Model Splitting API (`/open-api/v1/split/create-task`, 4–6 parts)** -> imports separate head/wings/arms chunks into WebGL/Godot so striking weak points physically detaches that exact 3D limb mid-fight.
   - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` or `hitem3dv2.1` (~25–45 credits) + `/split/create-task` (`split_model_type=character`, ~15 credits) = ~40–60 credits/boss.
   - **30-Second APU Stage Demo:** Boss spawns assembled in 3D arena -> hit glowing wing weak point -> Hi3D-segmented wing physically breaks off with rigid-body tumble and changes boss attack pattern.
   - **Why 2D Fails:** Real-time 3D part detachment powered directly by Hi3D's segmentation API.

5. **EscapeBilik AI (Generative 3D Spatial Mystery Box)**
   - **Malaysian Hook & Track:** Detective puzzle box inspecting 3D Malaysian artifacts (keris, Kopitiam lockbox, Nyonya porcelain) to crack clues (`Hi3D Special Track`).
   - **End-to-End Pipeline:** LLM scripts an interlocking 3-clue case -> **Hi3D (`hi3dv3.0` PBR `.glb` + 2.5D Relief)** embeds clues on undersides, silhouettes, and relief engravings -> players rotate, align perspectives, and fit 3D keys in WebGL.
   - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` (`2048quality`, `pbr=1`, ~45 credits) + `/depth/query-task` relief plaque (~15 credits).
   - **30-Second APU Stage Demo:** Rotate a 3D vintage Kopitiam lockbox to uncover a hidden engraved relief code on its base, then align a 3D keris silhouette shadow to open the vault.
   - **Why 2D Fails:** Perspective-alignment puzzles and hidden underside relief clues require 360° 3D inspection.

---

## Pillar 2: Digital Art (5 Ideas)

6. **SentuhSeni (2.5D Tactile Art & Heritage Plaques for Visually Impaired)**
   - **Malaysian Hook & Double-Dip Track:** Makes Malaysian paintings, mosque/temple motifs, and family photos *touchable* for blind and low-vision users (`Hi3D Special Track` × `Inclusive Services & Language Accessibility`).
   - **End-to-End Pipeline:** Upload 2D artwork/photo -> Vision simplifies into high-contrast semantic depth layers + writes Braille/BM/EN audio guide -> **Hi3D Image-to-Relief API (`/open-api/v1/depth/query-task`)** outputs depth-calibrated tactile **`STL` / `3MF` / `GLB`** plaques ready for 3D printing + WebGL finger-trace audio preview.
   - **Hi3D Spec & Credit Estimate:** Image-to-Relief API (`export_format=stl,glb,3mf`, ~15–25 credits/plaque).
   - **30-Second APU Stage Demo:** Drop a famous Malaysian heritage photo -> instantly generate an interactive tactile elevation mesh with finger-hover BM/EN voice description and 1-click `.stl` download for Bambu/OrcaSlicer.
   - **Why 2D Fails:** Physical Z-axis tactile elevation (`STL`) for human touch cannot exist in 2D.

7. **Peranakan Kiln AI (Generative Ceramic, Pewter & Brass PBR Atelier)**
   - **Malaysian Hook & Track:** Digital craft studio inspired by Royal Selangor pewter, Baba-Nyonya porcelain, and Terengganu brassware (`Hi3D Special Track`).
   - **End-to-End Pipeline:** Sketch vessel silhouette + pick heritage craft -> LLM generates multi-view reference -> **Hi3D (`hi3dv3.0` `pbr=1` + `request_type=2` re-texturing)** -> studio HDRI WebGL gallery swapping live between glazed porcelain, hammered pewter, and gold-leaf batik.
   - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` (`2048quality`, `pbr=1`, ~45 credits) + `request_type=2` re-texturing (~10–15 credits/skin).
   - **30-Second APU Stage Demo:** Orbit a sculpted Nyonya vase under dynamic studio HDRI lighting and live-toggle between pewter, porcelain, and batik PBR material passes.
   - **Why 2D Fails:** PBR specular reflections, fresnel glaze, and 360° silhouette form require real 3D PBR maps.

8. **WayangBayang 3D (Shadow-Projection Sculpture Studio)**
   - **Malaysian Hook & Track:** Modern *Wayang Kulit* shadow-installation art—abstract 3D sculptures engineered to cast dramatic shadows onto a *kelir* screen when lit at the right angle (`Hi3D Special Track`).
   - **End-to-End Pipeline:** Enter a Malaysian *peribahasa* or motif -> LLM designs sculptural prompt -> **Hi3D `.glb`** placed on a virtual stage with movable `SpotLight` shadow projection + downloadable `.stl` desk lamp sculpture.
   - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` (`request_type=1` mesh or `3` textured, `export_format=glb,stl`, ~30–45 credits).
   - **30-Second APU Stage Demo:** Drag a virtual spotlight around a 3D sculpture on stage and watch crisp *Wayang Kulit*-style shadows morph across the *kelir* backdrop, then export `.stl`.
   - **Why 2D Fails:** Volumetric shadow projection changing dynamically with 3D light angles requires a 3D mesh.

9. **RimbaTerrarium AI (Generative Rainforest Micro-Biome Sculptor)**
   - **Malaysian Hook & Track:** Digital & AR Malaysian rainforest terrariums (Rafflesia, pitcher plants, hornbill, karst) shaped by live weather or mood (`Hi3D Special Track` × `Climate Resilience`).
   - **End-to-End Pipeline:** Describe mood or snap desk corner -> LLM curates 3–4 tropical elements -> **Hi3D modular `.glb`** assets auto-scattered onto a glass terrarium base with water/wind shaders + **`USDZ` AR** desk placement.
   - **Hi3D Spec & Credit Estimate:** 3× `hitem3dv2.1` modular flora/fauna props (~75 credits/pack) exported in `GLB` + `USDZ`.
   - **30-Second APU Stage Demo:** Type a mood -> AI composes a glowing Malaysian rainforest jar in WebGL -> scan QR to drop the animated terrarium onto the judging table in AR.
   - **Why 2D Fails:** Multi-asset spatial depth, glass refraction, and AR desk placement require a 3D scene graph.

10. **TotemStack MY (Modular Interlocking Art Toys via Split + Joints)**
    - **Malaysian Hook & Track:** Collectible designer art totems inspired by Sarawak/Sabah woodcarving motifs and blind-box culture (`Hi3D Special Track`).
    - **End-to-End Pipeline:** Prompt stylized totem -> **Hi3D `.glb` -> Split API (`dovetail` / `pin` joints)** slices into swappable head/torso/base modules -> WebGL mix-and-match combiner + multicolor `3MF` slicer export.
    - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` (~45 credits) + `/split/create-task` (`character_joint_type=dovetail` or `pin`, ~15 credits) + Multicolor `3MF` (~15 credits).
    - **30-Second APU Stage Demo:** Swap carved heads, torsos, and bases from 3 generated totems live in WebGL, inspect the auto-engineered `dovetail` sockets in exploded view, and export a Bambu `3MF`.
    - **Why 2D Fails:** 3D socket alignment and print-ready mechanical `pin`/`dovetail` connectors are pure 3D geometry.

---

## Pillar 3: Product Design (5 Ideas)

11. **Gerai3D (`BazaarForge AI` — Single-Photo SME 3D/AR Cross-Border Studio)**
    - **Malaysian Hook & Double-Dip Track:** Turns 1 phone photo from a Malaysian Shopee/TikTok/Pasar Malam seller into an interactive 3D studio turntable + zero-app iPhone AR + trilingual (BM / EN / Simplified Chinese) cross-border listing in 60s (`Hi3D Special Track` × `SMEs & Cross-Border Commerce`).
    - **End-to-End Pipeline:** Snap item -> `rembg` cutout + Vision extracts category/size -> **Hi3D (`hi3dv3.0` PBR)** exports **`GLB` + `USDZ`** -> generates BM/EN/ZH listing + MY–SG–CN HS-code/shipping estimate + live AR QR code on stage.
    - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` (`2048quality`, `pbr=1`, `export_format=glb,usdz`, ~45 credits/product).
    - **30-Second APU Stage Demo:** Snap a physical item from the judging table (async live queue) + showcase cached Malaysian SME products (sambal jar, batik bag) -> judges scan a QR code and drop the product onto their desk in true-scale iPhone/Android AR alongside auto-generated BM/EN/ZH listings.
    - **Why 2D Fails:** True-scale AR table placement (`USDZ`) and 360° buyer inspection solve cross-border trust in ways flat photos cannot.

12. **SnapToy Studio (Articulated Action Figure & Mascot Factory)**
    - **Malaysian Hook & Track:** Custom poseable chibi figurines for campus clubs, indie creators, and graduation gifts (`Hi3D Special Track`).
    - **End-to-End Pipeline:** Selfie (**Hi3D Portrait Mode**) or mascot sketch -> `Hi3D Agent` styles chibi -> **Hi3D Split API (`character_split_template` + `ball` joints)** builds poseable ball-jointed limbs + **Multicolor API (`3MF`)** + computes filament grams & RM unit cost.
    - **Hi3D Spec & Credit Estimate:** Portrait/Chibi generation (~45 credits) + `/split/create-task` (`character_joint_type=ball`, ~15 credits) + Multicolor (~15 credits).
    - **30-Second APU Stage Demo:** Show exploded 3D view of an APU mascot/grad figurine with engineered `ball` joints, click to test articulation, and display live RM filament cost + Bambu `3MF` download.
    - **Why 2D Fails:** Mechanical `ball` joints, manifold repair, and slicer volume cost calculation require 3D CAD/mesh processing.

13. **KotakFit AI (Irregular Product-to-Custom Packaging & Insert Generator)**
    - **Malaysian Hook & Double-Dip Track:** Stops broken sambal/ceramic/perfume parcels and excess bubble wrap for Malaysian micro-brands (`Hi3D Special Track` × `SMEs & Circular Cities`).
    - **End-to-End Pipeline:** Snap irregular product + 1 height measurement (cm) -> **Hi3D metric-scaled `.glb`** -> boolean cavity script computes exact contoured protective insert (`STL` mold + cardboard die-line SVG) with animated 3D drop-in fit check.
    - **Hi3D Spec & Credit Estimate:** `hitem3dv2.1` geometry (`request_type=1`, `export_format=glb,stl`, ~20–25 credits).
    - **30-Second APU Stage Demo:** Upload an odd-shaped ceramic jar + enter `14 cm` -> watch the product drop smoothly into its custom-cut 3D foam/pulp cavity and export the printable `STL` tray + box SVG die-line.
    - **Why 2D Fails:** Volumetric cavity subtraction and clearance checks around an irregular product require its 3D geometry.

14. **RuangKita AR (Bilik Sewa & Secondhand Furniture Room-Fit Check)**
    - **Malaysian Hook & Double-Dip Track:** Lets APU students and KL condo renters test if a Carousell/Shopee desk or chair actually fits their small room before buying (`Hi3D Special Track` × `Smart Mobility & Campus Life`).
    - **End-to-End Pipeline:** Paste listing photo + width in cm -> Vision cleans background -> **Hi3D** generates real-scale **`GLB` + `USDZ`** -> scan QR to drop directly onto your dorm floor via WebXR / iOS AR Quick Look with clearance dimension lines.
    - **Hi3D Spec & Credit Estimate:** `hitem3dv2.1` or `hi3dv3.0` (`export_format=glb,usdz`, ~25–45 credits).
    - **30-Second APU Stage Demo:** Paste a Carousell study desk photo + `120 cm` width -> scan QR and place the scaled desk onto the APU floor in AR with red/green doorway clearance indicators.
    - **Why 2D Fails:** Real-world centimeter floor-footprint & corner clearance testing in AR requires a scaled 3D model.

15. **SulamKraf 3D (Baju Raya Hardware & Machine-Embroidery Co-Designer)**
    - **Malaysian Hook & Double-Dip Track:** Bridges Malaysian modest fashion & streetwear creators from motif sketch to physical garment hardware + stitch files (`Hi3D Special Track` × `SMEs & Cross-Border Commerce`).
    - **End-to-End Pipeline:** Upload bunga raya / songket sketch -> splits into **machine-embroidery file** (**Hi3D Image-to-Embroidery** `.dst`/`.tbf`) + **3D kerongsang/brooch/button hardware** (**Hi3D Relief/Mesh** metallic PBR `.glb` + castable `.stl`), previewed on a 3D garment drape.
    - **Hi3D Spec & Credit Estimate:** Image-to-Embroidery (`/embroidery/query-task`, ~15 credits) + Image-to-Relief/Mesh (`hi3dv3.0` metallic PBR `.glb` + `.stl`, ~30–45 credits).
    - **30-Second APU Stage Demo:** Drop a single songket flower sketch -> preview matching embroidered collar + 3D metallic kerongsang brooch on a 3D mannequin and export both `.dst` and `.stl`.
    - **Why 2D Fails:** Produces castable `.stl` hardware + `.dst` industrial stitch paths + 3D garment preview simultaneously.

---

## Pillar 4: Creative Storytelling (5 Ideas)

16. **WarisanVerse (Living Malaysian Folklore Miniature Theater)**
    - **Malaysian Hook & Track:** Interactive 3D diorama stages bringing *Puteri Gunung Ledang*, *Mahsuri*, and heritage crafts alive for schools & museums (`Hi3D Special Track` × `Education`).
    - **End-to-End Pipeline:** Speak/type story scene in BM/EN/ZH -> LLM director scripts 3 props/characters + bilingual narration -> **Hi3D `.glb`** props arranged on a rotating miniature WebGL stage with camera cuts, clickable artifact lore, and printable `.stl` classroom props.
    - **Hi3D Spec & Credit Estimate:** 3× `hitem3dv2.1` stage props (`export_format=glb,stl`, ~75 credits/scene).
    - **30-Second APU Stage Demo:** Click through 3 story beats of *Puteri Gunung Ledang* as the 3D camera swoops between Hi3D miniature props with synchronized BM/EN narration.
    - **Why 2D Fails:** Spatial stage choreography, 360° artifact hotspots, and printable classroom props require 3D scenes.

17. **Kenangan3D (Spoken Elder Memory-to-3D Keepsake Box)**
    - **Malaysian Hook & Double-Dip Track:** Turns grandparents' spoken stories (*"kedai kopi papan 1970, basikal tua atuk"*) into rotatable 3D keepsake dioramas with spatial voice memories (`Hi3D Special Track` × `Community Health & Wellbeing`).
    - **End-to-End Pipeline:** 30s voice recording in BM/Mandarin/Cantonese/Tamil/EN -> Speech+LLM extracts era artifacts -> **Hi3D** reconstructs `.glb` keepsakes on a pedestal with spatial audio pins anchored to 3D coordinates + **`USDZ` AR** table projection.
    - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` (`export_format=glb,usdz`, ~45 credits/keepsake).
    - **30-Second APU Stage Demo:** Play an elder's 15-second voice clip -> orbit the generated 3D vintage kampung keepsake and tap glowing 3D memory pins to hear linked family voice notes, then project in AR.
    - **Why 2D Fails:** Spatialized voice pins anchored onto a rotatable 3D memory pedestal & AR projection cannot work as a flat image.

18. **BukuTimbul AR (Crayon Drawing-to-Pop-Up 3D AR Storybook)**
    - **Malaysian Hook & Double-Dip Track:** Turns a Malaysian child's paper crayon drawing into a trilingual (BM / EN / ZH) pop-up AR storybook starring their exact character (`Hi3D Special Track` × `Education` × `Inclusive Services`).
    - **End-to-End Pipeline:** Snap child's drawing -> Vision preserves crayon texture -> **Hi3D** builds **`GLB` + `USDZ`** 3D character -> LLM generates a 3-page read-along story while the character pops up volumetrically above a QR story mat on the judging table.
    - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` or `hitem3dv2.1` (`request_type=3`, `export_format=glb,usdz`, ~25–45 credits/character).
    - **30-Second APU Stage Demo:** Hold up a kid's paper crayon sketch of a Malaysian tapir/tiger -> watch the exact crayon-textured 3D character stand up on the judging table in AR while reading a BM/EN/ZH story page aloud.
    - **Why 2D Fails:** Watching a child's flat doodle stand up in 3D AR on physical paper is an unmistakable spatial transformation.

19. **Saksi3D (Voice-to-3D Traffic & Flood Incident Reconstructor)**
    - **Malaysian Hook & Double-Dip Track:** Turns messy Manglish/BM accident or flood witness descriptions (*"kereta putih keluar simpang kiri..."*) into clear, multi-angle 3D timeline replays for JPJ/insurance clarity (`Hi3D Special Track` × `Smart Mobility` × `Climate Resilience`).
    - **End-to-End Pipeline:** Voice description + 1 damage photo -> LLM extracts lane geometry & collision keyframes -> **Hi3D** generates vehicle/obstacle `.glb` props and animates a scrubbable 3D birds-eye + driver-POV replay.
    - **Hi3D Spec & Credit Estimate:** `hitem3dv2.1` (`export_format=glb`, ~25 credits/vehicle or obstacle prop).
    - **30-Second APU Stage Demo:** Speak a Manglish traffic junction incident -> scrub a 3D timeline switching instantly between top-down intersection view and the motorcyclist's blind-spot POV.
    - **Why 2D Fails:** Switching between driver blind-spot POV and overhead trajectory scrubbing requires a true 3D spatial timeline.

20. **MuziumPoket (Multi-View Scan-to-3D Micro-Museum & Surface Pin Curator)**
    - **Malaysian Hook & Track:** Lets regional Malaysian museums, clan houses, and campus clubs digitize real artifacts into annotated 3D exhibitions without LiDAR gear (`Hi3D Special Track` × `Inclusive Services`).
    - **End-to-End Pipeline:** Snap 2–4 angles of a physical object -> **Hi3D Multi-View (`multi_images`)** builds accurate **`GLB` + `USDZ`** -> AI curator researches provenance and attaches numbered 3D surface pins onto specific carvings/details inside a walk-through WebGL gallery.
    - **Hi3D Spec & Credit Estimate:** `hi3dv3.0` multi-view (`multi_images`, `2048quality`, `pbr=1`, `export_format=glb,usdz`, ~45 credits/artifact).
    - **30-Second APU Stage Demo:** Upload front/side/back photos of a heritage craft -> walk through a mini 3D museum room and click surface-anchored pins highlighting intricate backside carvings.
    - **Why 2D Fails:** Multi-view 360° reconstruction + 3D surface-normal annotation pins require real 3D meshes.

---

## Best-in-Pillar Quick Shortlist (Top 4 Standouts)

| Pillar | Top Standout | Key Hi3D Feature Used | 24h Build Feasibility (4 Devs) | Why It Crushes Stage Judging |
| :--- | :--- | :--- | :--- | :--- |
| **Interactive Entertainment** | `#4 Wayang Boss Forge` (or `#1 GasingClash 3D`) | `hitem3dv2.1` + Split API (`/split/create-task`) | High (WebGL/Three.js + Cannon-es) | Live playable 3D physics/destructible limbs—instant crowd reaction |
| **Digital Art** | `#6 SentuhSeni` | Image-to-Relief (`/depth/query-task`) -> `STL`/`GLB` | Very High | Unmistakable accessibility impact + physical tactile 3D relief output |
| **Product Design** | `#11 Gerai3D` (or `#12 SnapToy Studio`) | `hi3dv3.0` PBR `GLB` + `USDZ` (or Split `ball` joints) | Very High | Strongest Watcha/ATOX commercial monetization + zero-app iPhone AR QR |
| **Creative Storytelling** | `#18 BukuTimbul AR` | `GLB` + `USDZ` AR Pop-Up | High | Snap a paper doodle on stage -> pops off the table in 3D AR in seconds |
