import * as THREE from "three";

function makePartGroup(partId: string, colorHex: string, meshes: THREE.Mesh[]): THREE.Group {
  const group = new THREE.Group();
  group.name = partId;
  group.userData.partId = partId;
  group.userData.baseColor = colorHex;
  for (const m of meshes) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.partId = partId;
    group.add(m);
  }
  return group;
}

function mat(colorHex: string, opts?: { transparent?: boolean; opacity?: number; metalness?: number; roughness?: number }) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: opts?.roughness ?? 0.42,
    metalness: opts?.metalness ?? 0.18,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
  });
}

function buildFridgeShelfAssembly(): THREE.Group {
  const root = new THREE.Group();
  root.name = "panasonic-fridge-shelf-clip";

  const railBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 0.16), mat("#64748b", { roughness: 0.55 }));
  railBase.position.set(0, 0, -0.78);
  const railSlotL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.14), mat("#475569"));
  railSlotL.position.set(-1.32, 0, -0.66);
  const railSlotR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.14), mat("#475569"));
  railSlotR.position.set(1.32, 0, -0.66);
  root.add(makePartGroup("door-liner-rail", "#64748b", [railBase, railSlotL, railSlotR]));

  const trayMat = mat("#38bdf8", { transparent: true, opacity: 0.72, roughness: 0.18, metalness: 0.05 });
  const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.1, 0.95), trayMat);
  trayFloor.position.set(0, -0.25, -0.1);
  const trayFront = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.58, 0.08), trayMat);
  trayFront.position.set(0, 0.05, 0.34);
  const trayLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.95), trayMat);
  trayLeft.position.set(-1.24, 0.02, -0.1);
  const trayRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.95), trayMat);
  trayRight.position.set(1.24, 0.02, -0.1);
  root.add(makePartGroup("acrylic-bottle-tray", "#38bdf8", [trayFloor, trayFront, trayLeft, trayRight]));

  const leftClipBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.38), mat("#94a3b8"));
  leftClipBody.position.set(-1.35, -0.02, -0.45);
  const leftClipLug = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.2), mat("#cbd5e1"));
  leftClipLug.position.set(-1.22, -0.12, -0.35);
  root.add(makePartGroup("left-support-clip", "#94a3b8", [leftClipBody, leftClipLug]));

  const rightMat = mat("#f97316", { roughness: 0.35, metalness: 0.1 });
  const rightBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.66, 0.42), rightMat);
  rightBody.position.set(1.35, -0.02, -0.45);
  const rightDovetail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.22), rightMat);
  rightDovetail.position.set(1.24, -0.05, -0.58);
  rightDovetail.rotation.y = Math.PI / 6;
  const rightSeat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.34), rightMat);
  rightSeat.position.set(1.22, -0.24, -0.34);
  root.add(makePartGroup("right-locking-bracket", "#f97316", [rightBody, rightDovetail, rightSeat]));

  const pinShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.72, 18), mat("#eab308", { metalness: 0.65, roughness: 0.25 }));
  pinShaft.position.set(1.36, 0.08, -0.42);
  const pinCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 18), mat("#facc15", { metalness: 0.55, roughness: 0.3 }));
  pinCap.position.set(1.36, 0.45, -0.42);
  root.add(makePartGroup("retaining-pin", "#eab308", [pinShaft, pinCap]));

  return root;
}

function buildFanNeckAssembly(): THREE.Group {
  const root = new THREE.Group();
  root.name = "khind-fan-neck-joint";

  const yokeMat = mat("#475569", { roughness: 0.45 });
  const yokeTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.38, 0.9), yokeMat);
  yokeTop.position.set(0, 0.85, 0);
  const yokeArmL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.82, 0.52), yokeMat);
  yokeArmL.position.set(-0.42, 0.36, 0);
  const yokeArmR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.82, 0.52), yokeMat);
  yokeArmR.position.set(0.42, 0.36, 0);
  root.add(makePartGroup("motor-housing-yoke", "#475569", [yokeTop, yokeArmL, yokeArmR]));

  const knuckleMat = mat("#f97316", { roughness: 0.35 });
  const knuckleCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.56, 24), knuckleMat);
  knuckleCore.rotation.z = Math.PI / 2;
  knuckleCore.position.set(0, 0.12, 0);
  const knuckleStem = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.44), knuckleMat);
  knuckleStem.position.set(0, -0.22, 0);
  const ratchetTooth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.14), knuckleMat);
  ratchetTooth.position.set(0, 0.24, 0.31);
  root.add(makePartGroup("tilt-ratchet-knuckle", "#f97316", [knuckleCore, knuckleStem, ratchetTooth]));

  const boltMat = mat("#cbd5e1", { metalness: 0.82, roughness: 0.2 });
  const boltShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.38, 16), boltMat);
  boltShaft.rotation.z = Math.PI / 2;
  boltShaft.position.set(-0.04, 0.12, 0);
  const boltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 6), boltMat);
  boltHead.rotation.z = Math.PI / 2;
  boltHead.position.set(-0.74, 0.12, 0);
  root.add(makePartGroup("m6-pivot-bolt", "#cbd5e1", [boltShaft, boltHead]));

  const knobMat = mat("#0ea5e9", { roughness: 0.32 });
  const knobHub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.24, 20), knobMat);
  knobHub.rotation.z = Math.PI / 2;
  knobHub.position.set(0.74, 0.12, 0);
  const knobWing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.16), knobMat);
  knobWing.position.set(0.84, 0.12, 0);
  root.add(makePartGroup("tension-knob", "#0ea5e9", [knobHub, knobWing]));

  const collarMat = mat("#64748b", { roughness: 0.5 });
  const collarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.95, 24), collarMat);
  collarBody.position.set(0, -0.82, 0);
  root.add(makePartGroup("stand-column-collar", "#64748b", [collarBody]));

  return root;
}

function buildIkeaCornerAssembly(): THREE.Group {
  const root = new THREE.Group();
  root.name = "ikea-lack-cam-bracket";

  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 1.4), mat("#d6b88d", { roughness: 0.72 }));
  topPanel.position.set(0.15, 0.68, 0);
  root.add(makePartGroup("top-shelf-panel", "#d6b88d", [topPanel]));

  const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.75, 1.4), mat("#c4a373", { roughness: 0.75 }));
  sidePanel.position.set(-0.92, -0.32, 0);
  root.add(makePartGroup("side-upright-panel", "#c4a373", [sidePanel]));

  const dowelMat = mat("#a16207", { roughness: 0.8 });
  const dowel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 14), dowelMat);
  dowel1.position.set(-0.92, 0.56, -0.38);
  const dowel2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 14), dowelMat);
  dowel2.position.set(-0.92, 0.56, 0.38);
  root.add(makePartGroup("wood-dowel-pins", "#a16207", [dowel1, dowel2]));

  const camWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 20), mat("#94a3b8", { metalness: 0.8, roughness: 0.25 }));
  camWheel.rotation.x = Math.PI / 2;
  camWheel.position.set(-0.62, 0.35, 0.02);
  const camStud = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 14), mat("#cbd5e1", { metalness: 0.85, roughness: 0.2 }));
  camStud.rotation.z = Math.PI / 2;
  camStud.position.set(-0.78, 0.35, 0.02);
  root.add(makePartGroup("cam-lock-wheel", "#94a3b8", [camWheel, camStud]));

  const braceMat = mat("#f97316", { roughness: 0.35 });
  const braceH = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.78), braceMat);
  braceH.position.set(-0.42, 0.49, 0);
  const braceV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.76, 0.78), braceMat);
  braceV.position.set(-0.73, 0.18, 0);
  const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.12), braceMat);
  gusset.position.set(-0.46, 0.22, 0);
  gusset.rotation.z = Math.PI / 4;
  root.add(makePartGroup("corner-l-brace", "#f97316", [braceH, braceV, gusset]));

  return root;
}

/**
 * Full Split IKEA BILLY Bookcase (Oak Effect · Official Manual AA-2289105-4)
 * 14 split component groups matching Steps 1–14 of the IKEA manual.
 */
function buildBillyBookcaseAssembly(): THREE.Group {
  const root = new THREE.Group();
  root.name = "ikea-billy-bookcase";

  const oakMain = mat("#b6936c", { roughness: 0.74, metalness: 0.04 });
  const oakSide = mat("#a37f5a", { roughness: 0.76, metalness: 0.04 });
  const oakShelf = mat("#c3a079", { roughness: 0.7, metalness: 0.04 });
  const oakBack = mat("#8b6c4c", { roughness: 0.82, metalness: 0.02 });
  const holeDark = mat("#4a3726", { roughness: 0.9, metalness: 0.05 });
  const birchDowel = mat("#e0b06d", { roughness: 0.72, metalness: 0.04 });
  const steelMat = mat("#cbd5e1", { metalness: 0.85, roughness: 0.22 });
  const camSteel = mat("#94a3b8", { metalness: 0.82, roughness: 0.25 });
  const pinOrange = mat("#f97316", { roughness: 0.34, metalness: 0.14 });
  const bracketSky = mat("#38bdf8", { metalness: 0.75, roughness: 0.28 });

  // 1. Bottom Fixed Shelf Panel
  const bottomBoard = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.52), oakMain);
  bottomBoard.position.set(0, -1.16, 0.01);
  root.add(makePartGroup("billy-bottom-panel", "#b6936c", [bottomBoard]));

  // 2. Front Plinth / Toe-Kick Strip
  const plinthBoard = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.19, 0.045), oakSide);
  plinthBoard.position.set(0, -1.28, 0.22);
  root.add(makePartGroup("billy-plinth-rail", "#a37f5a", [plinthBoard]));

  // 3. Top Fixed Panel
  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.52), oakMain);
  topBoard.position.set(0, 1.34, 0.01);
  root.add(makePartGroup("billy-top-panel", "#b6936c", [topBoard]));

  // 4. 12x Wooden Dowels (IKEA 101351) — inserted into top, bottom, and plinth ends
  const dowelMeshes: THREE.Mesh[] = [];
  const dowelPositions: [number, number, number][] = [
    // Top panel (4)
    [-0.68, 1.34, -0.15],
    [-0.68, 1.34, 0.16],
    [0.68, 1.34, -0.15],
    [0.68, 1.34, 0.16],
    // Bottom panel (4)
    [-0.68, -1.16, -0.15],
    [-0.68, -1.16, 0.16],
    [0.68, -1.16, -0.15],
    [0.68, -1.16, 0.16],
    // Plinth rail (4)
    [-0.68, -1.24, 0.22],
    [-0.68, -1.32, 0.22],
    [0.68, -1.24, 0.22],
    [0.68, -1.32, 0.22],
  ];
  for (const [x, y, z] of dowelPositions) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 10), birchDowel);
    d.rotation.z = Math.PI / 2;
    d.position.set(x, y, z);
    dowelMeshes.push(d);
  }
  root.add(makePartGroup("billy-wood-dowels", "#e0b06d", dowelMeshes));

  // 5. 8x Cam Lock Screws / Studs (IKEA 118331) — screwed into inner faces of side panels
  const studMeshes: THREE.Mesh[] = [];
  const studCoords: [number, number, number][] = [
    [-0.64, 1.34, -0.07],
    [-0.64, 1.34, 0.09],
    [-0.64, -1.16, -0.07],
    [-0.64, -1.16, 0.09],
    [0.64, 1.34, -0.07],
    [0.64, 1.34, 0.09],
    [0.64, -1.16, -0.07],
    [0.64, -1.16, 0.09],
  ];
  for (const [x, y, z] of studCoords) {
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.14, 10), steelMat);
    stud.rotation.z = Math.PI / 2;
    stud.position.set(x, y, z);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), steelMat);
    head.position.set(x > 0 ? x - 0.065 : x + 0.065, y, z);
    studMeshes.push(stud, head);
  }
  root.add(makePartGroup("billy-cam-screws", "#cbd5e1", studMeshes));

  // Helper to create side panel with iconic BILLY peg-hole rows
  const buildSideMeshes = (xSign: -1 | 1): THREE.Mesh[] => {
    const meshes: THREE.Mesh[] = [];
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.76, 0.54), oakSide);
    board.position.set(xSign * 0.71, -0.01, 0.0);
    meshes.push(board);

    // Shelf peg hole columns on inner face
    const innerX = xSign * 0.679;
    for (let i = 0; i < 14; i++) {
      const hy = -0.92 + i * 0.155;
      for (const hz of [-0.17, 0.17]) {
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.008, 8), holeDark);
        hole.rotation.z = Math.PI / 2;
        hole.position.set(innerX, hy, hz);
        meshes.push(hole);
      }
    }
    return meshes;
  };

  // 6. Right Side Panel
  root.add(makePartGroup("billy-right-side", "#a37f5a", buildSideMeshes(1)));

  // 7. Left Side Panel
  root.add(makePartGroup("billy-left-side", "#a37f5a", buildSideMeshes(-1)));

  // 8. 4x Cam Lock Wheels — Right Side (IKEA 119081, Step 4)
  const camRightMeshes: THREE.Mesh[] = [];
  for (const [y, z] of [
    [1.31, -0.07],
    [1.31, 0.09],
    [-1.19, -0.07],
    [-1.19, 0.09],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 16), camSteel);
    wheel.position.set(0.58, y, z);
    camRightMeshes.push(wheel);
  }
  root.add(makePartGroup("billy-cam-locks-r", "#94a3b8", camRightMeshes));

  // 9. 4x Cam Lock Wheels — Left Side (IKEA 119081, Step 6)
  const camLeftMeshes: THREE.Mesh[] = [];
  for (const [y, z] of [
    [1.31, -0.07],
    [1.31, 0.09],
    [-1.19, -0.07],
    [-1.19, 0.09],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 16), camSteel);
    wheel.position.set(-0.58, y, z);
    camLeftMeshes.push(wheel);
  }
  root.add(makePartGroup("billy-cam-locks-l", "#94a3b8", camLeftMeshes));

  // 10. Folded Backboard Panel (Step 7)
  const backTopHalf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.25, 0.02), oakBack);
  backTopHalf.position.set(0, 0.72, -0.255);
  const backBotHalf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.25, 0.02), oakBack);
  backBotHalf.position.set(0, -0.54, -0.255);
  const foldSeam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.015, 0.024), holeDark);
  foldSeam.position.set(0, 0.09, -0.255);
  root.add(makePartGroup("billy-backboard", "#8b6c4c", [backTopHalf, backBotHalf, foldSeam]));

  // 11. 6x Backboard Fastener Plugs & Pins (IKEA 151705 + 151706, Step 8)
  const backPinMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const px = -0.55 + i * 0.22;
    const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), steelMat);
    plug.rotation.x = Math.PI / 2;
    plug.position.set(px, 1.34, -0.275);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 12), mat("#f8fafc", { roughness: 0.35 }));
    cap.rotation.x = Math.PI / 2;
    cap.position.set(px, 1.34, -0.305);
    backPinMeshes.push(plug, cap);
  }
  root.add(makePartGroup("billy-back-pins", "#f8fafc", backPinMeshes));

  // 12. 2x Anti-Tip Wall L-Brackets & Top Screws (IKEA 106989 / 109041, Steps 9–12)
  const wallBracketMeshes: THREE.Mesh[] = [];
  for (const xPos of [-0.52, 0.52]) {
    const vertArm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.22, 0.02), bracketSky);
    vertArm.position.set(xPos, 1.39, -0.31);
    const horizArm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.02, 0.26), bracketSky);
    horizArm.position.set(xPos, 1.29, -0.19);
    const topScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 10), steelMat);
    topScrew.position.set(xPos, 1.26, -0.13);
    const wallWasher = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 12), steelMat);
    wallWasher.rotation.x = Math.PI / 2;
    wallWasher.position.set(xPos, 1.43, -0.325);
    wallBracketMeshes.push(vertArm, horizArm, topScrew, wallWasher);
  }
  root.add(makePartGroup("billy-wall-brackets", "#38bdf8", wallBracketMeshes));

  // 13. Shelf Support Pins (IKEA 131372 — Printable Replacement Part, Step 13)
  const shelfYLevels = [-0.66, -0.16, 0.34, 0.84];
  const shelfPinMeshes: THREE.Mesh[] = [];
  for (const sy of shelfYLevels) {
    for (const xSign of [-1, 1] as const) {
      for (const sz of [-0.17, 0.17]) {
        // Authentic IKEA 131372 stepped pin + shelf saddle + locating nib
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.07, 12), pinOrange);
        peg.rotation.z = Math.PI / 2;
        peg.position.set(xSign * 0.665, sy - 0.042, sz);
        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.026, 0.048), pinOrange);
        saddle.position.set(xSign * 0.642, sy - 0.042, sz);
        const nib = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.028, 10), pinOrange);
        nib.position.set(xSign * 0.642, sy - 0.02, sz);
        shelfPinMeshes.push(peg, saddle, nib);
      }
    }
  }
  root.add(makePartGroup("billy-shelf-pins", "#f97316", shelfPinMeshes));

  // 14. 4x Adjustable Oak Shelves (Step 14 — matches tall 6-compartment oak BILLY photo)
  const shelfMeshes: THREE.Mesh[] = [];
  for (const sy of shelfYLevels) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.05, 0.5), oakShelf);
    shelf.position.set(0, sy, 0.01);
    shelfMeshes.push(shelf);
  }
  root.add(makePartGroup("billy-adjustable-shelves", "#c3a079", shelfMeshes));

  return root;
}

/** Box-based assembly for scanned-manual sessions (Flow 1 AI-generated specs). */
function buildScannedBoxAssembly(
  parts: { partId: string; boxSize?: [number, number, number]; restPos?: [number, number, number]; color?: string }[]
): THREE.Group {
  const root = new THREE.Group();
  root.name = "scanned-manual-assembly";

  const sizes = parts.map((p) => p.boxSize ?? [100, 100, 100]);
  const positions = parts.map((p) => p.restPos ?? [0, 0, 0]);
  const maxDim = Math.max(...sizes.flat(), 1);
  const scale = 2.2 / maxDim; // normalize to viewer scale
  const center = new THREE.Vector3(
    ...positions.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]], [0, 0, 0]).map((v) => v / Math.max(positions.length, 1))
  );

  parts.forEach((p, idx) => {
    const [w, h, d] = (sizes[idx] as [number, number, number]).map((v) => v * scale);
    const [x, y, z] = (positions[idx] as [number, number, number]).map((v, i) => (v - center.getComponent(i)) * scale);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: p.color ?? "#b6936c", roughness: 0.8, metalness: 0.05 })
    );
    mesh.position.set(x, y - 1.2, z);
    const group = new THREE.Group();
    group.add(mesh);
    group.userData.partId = p.partId;
    group.name = p.partId;
    root.add(group);
  });
  return root;
}

export function buildAssemblyForSession(session: {
  id: string;
  parts: { partId: string; boxSize?: [number, number, number]; restPos?: [number, number, number]; color?: string }[];
}): THREE.Group {
  if (session.id.startsWith("scanned-") && session.parts.some((p) => p.boxSize)) {
    return buildScannedBoxAssembly(session.parts);
  }
  return buildProceduralAssembly(session.id);
}

export function buildProceduralAssembly(sessionId: string): THREE.Group {
  switch (sessionId) {
    case "ikea-billy-bookcase":
      return buildBillyBookcaseAssembly();
    case "khind-fan-neck-joint":
      return buildFanNeckAssembly();
    case "ikea-lack-cam-bracket":
      return buildIkeaCornerAssembly();
    case "panasonic-fridge-shelf-clip":
    default:
      return buildFridgeShelfAssembly();
  }
}
