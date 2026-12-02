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

export function buildProceduralAssembly(sessionId: string): THREE.Group {
  switch (sessionId) {
    case "khind-fan-neck-joint":
      return buildFanNeckAssembly();
    case "ikea-lack-cam-bracket":
      return buildIkeaCornerAssembly();
    case "panasonic-fridge-shelf-clip":
    default:
      return buildFridgeShelfAssembly();
  }
}
