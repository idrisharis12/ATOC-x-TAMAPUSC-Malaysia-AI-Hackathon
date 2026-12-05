import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Focus, Layers, RefreshCw, RotateCcw, Undo2, X } from "lucide-react";
import type { LanguageCode, RepairSession } from "../types/repair";
import { computeAutoExplosionVector, computePartOffset } from "../lib/explosionMath";
import { buildProceduralAssembly } from "../lib/proceduralAssemblies";
import { exportObjectToBinarySTL, triggerBinaryDownload } from "../lib/stlExport";
import { UI_COPY } from "../lib/i18n";

type CameraPreset = "iso" | "front" | "back" | "side" | "top";

interface ExplodedViewerProps {
  session: RepairSession;
  language: LanguageCode;
  currentStepNumber: number;
  totalSteps: number;
  canUndoStep: boolean;
  canDoStep: boolean;
  onUndoStep: () => void;
  onDoStep: () => void;
  explodePct: number;
  onExplodePctChange: (pct: number) => void;
  activePartId: string;
  onSelectPart: (partId: string) => void;
  onRegisterStlExporter: (fn: (partId: string, filename: string) => boolean) => void;
  onRegisterCanvasGetter?: (getCanvas: () => HTMLCanvasElement | null) => void;
}

interface PartEntry {
  partId: string;
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeVec: [number, number, number];
  introducedAtStep?: number;
  meshes: THREE.Mesh[];
  originalOpacity: Map<THREE.Material, number>;
}

const CAMERA_PRESETS: Record<CameraPreset, [number, number, number]> = {
  iso: [3.2, 2.1, 4.1],
  front: [0, 0.2, 5.2],
  back: [0, 0.2, -5.2],
  side: [5.2, 0.25, 0],
  top: [0.01, 5.4, 0.8],
};

export const ExplodedViewer: React.FC<ExplodedViewerProps> = ({
  session,
  language,
  currentStepNumber,
  totalSteps,
  canUndoStep,
  canDoStep,
  onUndoStep,
  onDoStep,
  explodePct,
  onExplodePctChange,
  activePartId,
  onSelectPart,
  onRegisterStlExporter,
  onRegisterCanvasGetter,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hasProgressiveSteps = session.parts.some((p) => p.introducedAtStep !== undefined);

  const [ghostOthers, setGhostOthers] = useState(true);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [stepByStepBuild, setStepByStepBuild] = useState(hasProgressiveSteps);
  const [autoSpin, setAutoSpin] = useState(false);
  const [showLayersDrawer, setShowLayersDrawer] = useState(false);
  const [hiddenPartIds, setHiddenPartIds] = useState<string[]>([]);
  const [activePreset, setActivePreset] = useState<CameraPreset>("iso");
  const [assetSource, setAssetSource] = useState<"procedural" | "glb">("procedural");

  const copy = UI_COPY[language];

  useEffect(() => {
    setStepByStepBuild(session.parts.some((p) => p.introducedAtStep !== undefined));
    setIsolateSelected(false);
    setHiddenPartIds([]);
    setShowLayersDrawer(false);
    setActivePreset("iso");
  }, [session.id, session.parts]);

  const explodeRef = useRef(explodePct);
  const activePartRef = useRef(activePartId);
  const ghostRef = useRef(ghostOthers);
  const isolateRef = useRef(isolateSelected);
  const stepBuildRef = useRef(stepByStepBuild);
  const stepNumRef = useRef(currentStepNumber);
  const hiddenIdsRef = useRef<Set<string>>(new Set(hiddenPartIds));
  const autoSpinRef = useRef(autoSpin);
  const onSelectPartRef = useRef(onSelectPart);
  const onUndoStepRef = useRef(onUndoStep);
  const onDoStepRef = useRef(onDoStep);

  explodeRef.current = explodePct;
  activePartRef.current = activePartId;
  ghostRef.current = ghostOthers;
  isolateRef.current = isolateSelected;
  stepBuildRef.current = stepByStepBuild;
  stepNumRef.current = currentStepNumber;
  hiddenIdsRef.current = new Set(hiddenPartIds);
  autoSpinRef.current = autoSpin;
  onSelectPartRef.current = onSelectPart;
  onUndoStepRef.current = onUndoStep;
  onDoStepRef.current = onDoStep;

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const partsMapRef = useRef<Map<string, PartEntry>>(new Map());
  const floatingLabelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onRegisterStlExporter((partId: string, filename: string) => {
      const entry = partsMapRef.current.get(partId);
      if (!entry) return false;
      const stlBuffer = exportObjectToBinarySTL(entry.object);
      triggerBinaryDownload(stlBuffer, filename);
      return true;
    });
  }, [onRegisterStlExporter]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Pure white studio cyclorama so tactile product materials pop clearly
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ffffff");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.iso);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    if (onRegisterCanvasGetter) {
      onRegisterCanvasGetter(() => renderer.domElement);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.4;
    controls.maxDistance = 13;
    controlsRef.current = controls;

    // Warm gallery studio lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xeae4d8, 0.96);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.38);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf6f3ec, 0.65);
    fillLight.position.set(-5, 4, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xeef2ee, 0.55);
    rimLight.position.set(-4, 4, -5);
    scene.add(rimLight);

    // Subtle Sand / Oat architectural ground grid
    const grid = new THREE.GridHelper(10, 20, 0xd8cfc0, 0xeae4d8);
    grid.position.y = -1.45;
    scene.add(grid);

    const assemblyHolder = new THREE.Group();
    scene.add(assemblyHolder);

    const arrowHelper = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      0.85,
      0xb28369,
      0.22,
      0.14
    );
    arrowHelper.visible = false;
    scene.add(arrowHelper);

    const partsMap = new Map<string, PartEntry>();
    partsMapRef.current = partsMap;

    const registerAssembly = (rootObj: THREE.Object3D) => {
      assemblyHolder.clear();
      partsMap.clear();
      assemblyHolder.add(rootObj);

      const overallBox = new THREE.Box3().setFromObject(rootObj);
      const overallCenter = overallBox.getCenter(new THREE.Vector3());

      const partSpecs = new Map(session.parts.map((p) => [p.partId, p]));

      rootObj.children.forEach((child, idx) => {
        const partId =
          (child.userData.partId as string | undefined) ||
          child.name ||
          session.parts[idx]?.partId ||
          `part-${idx}`;
        const spec = partSpecs.get(partId);

        const meshes: THREE.Mesh[] = [];
        const originalOpacity = new Map<THREE.Material, number>();
        child.traverse((node) => {
          if ((node as THREE.Mesh).isMesh) {
            const mesh = node as THREE.Mesh;
            mesh.userData.partId = partId;
            if (Array.isArray(mesh.material)) {
              mesh.material = mesh.material.map((m) => m.clone());
              mesh.material.forEach((m) => originalOpacity.set(m, m.opacity));
            } else if (mesh.material) {
              mesh.material = mesh.material.clone();
              originalOpacity.set(mesh.material, mesh.material.opacity);
            }
            meshes.push(mesh);
          }
        });

        const partBox = new THREE.Box3().setFromObject(child);
        const partCenter = partBox.getCenter(new THREE.Vector3());
        const explodeVec =
          spec?.explodeVector ??
          computeAutoExplosionVector(
            [partCenter.x, partCenter.y, partCenter.z],
            [overallCenter.x, overallCenter.y, overallCenter.z]
          );

        partsMap.set(partId, {
          partId,
          object: child,
          restPos: child.position.clone(),
          explodeVec,
          introducedAtStep: spec?.introducedAtStep,
          meshes,
          originalOpacity,
        });
      });
    };

    let cancelled = false;
    const procedural = buildProceduralAssembly(session.id);
    registerAssembly(procedural);
    setAssetSource("procedural");

    if (session.splitGlbUrl) {
      const loader = new GLTFLoader();
      fetch(session.splitGlbUrl, { method: "HEAD" })
        .then((res) => {
          const contentType = res.headers.get("content-type") || "";
          if (!res.ok || contentType.includes("text/html")) return;
          loader.load(
            session.splitGlbUrl,
            (gltf) => {
              if (cancelled) return;
              registerAssembly(gltf.scene);
              setAssetSource("glb");
            },
            undefined,
            () => {
              // Keep procedural CAD assembly active
            }
          );
        })
        .catch(() => {
          // Offline or uncached .glb; procedural CAD assembly already rendered
        });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downInfo: { x: number; y: number; button: number } | null = null;

    const handlePointerDown = (event: PointerEvent) => {
      downInfo = { x: event.clientX, y: event.clientY, button: event.button };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!downInfo) return;
      const dx = event.clientX - downInfo.x;
      const dy = event.clientY - downInfo.y;
      const btn = downInfo.button;
      downInfo = null;

      // Ignore drags (orbit / pan) — only treat clean clicks/taps (<6px) as step or part selection
      if (Math.hypot(dx, dy) > 6) return;

      // Right-click on 3D canvas = Undo furniture step
      if (btn === 2) {
        onUndoStepRef.current();
        return;
      }

      if (btn !== 0) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const visibleMeshes: THREE.Mesh[] = [];
      partsMap.forEach((entry) => {
        if (entry.object.visible) {
          visibleMeshes.push(...entry.meshes);
        }
      });
      const hits = raycaster.intersectObjects(visibleMeshes, false);
      if (hits.length > 0) {
        const hitPartId = hits[0].object.userData.partId as string | undefined;
        if (hitPartId) {
          onSelectPartRef.current(hitPartId);
        }
      } else {
        // Left-click on white studio backdrop = Do next furniture step
        onDoStepRef.current();
      }
    };

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("contextmenu", handleContextMenu);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const targetVec = new THREE.Vector3();
    const desiredFocus = new THREE.Vector3();
    const partWorldCenter = new THREE.Vector3();
    const projectedPos = new THREE.Vector3();
    const tempBox = new THREE.Box3();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const pct = explodeRef.current;
      const activeId = activePartRef.current;
      const ghost = ghostRef.current;
      const isolate = isolateRef.current;
      const buildProgressive = stepBuildRef.current;
      const stepNum = stepNumRef.current;
      const hiddenSet = hiddenIdsRef.current;

      if (autoSpinRef.current) {
        assemblyHolder.rotation.y += 0.005;
      }

      let foundActive = false;

      partsMap.forEach((entry) => {
        const isActive = entry.partId === activeId;
        const hiddenByUser = hiddenSet.has(entry.partId);
        const hiddenByFutureStep =
          buildProgressive &&
          entry.introducedAtStep !== undefined &&
          entry.introducedAtStep > stepNum &&
          !isActive;
        const hiddenByIsolate = isolate && !isActive;

        const isVisible = !hiddenByUser && !hiddenByFutureStep && !hiddenByIsolate;
        entry.object.visible = isVisible;

        if (!isVisible) return;

        const [ox, oy, oz] = computePartOffset(entry.explodeVec, pct, 1.35);
        targetVec.set(entry.restPos.x + ox, entry.restPos.y + oy, entry.restPos.z + oz);
        entry.object.position.lerp(targetVec, 0.14);

        for (const mesh of entry.meshes) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            const std = m as THREE.MeshStandardMaterial;
            const baseOp = entry.originalOpacity.get(m) ?? 1;
            if (isActive) {
              std.opacity = Math.max(baseOp, 0.98);
              std.transparent = std.opacity < 0.99;
              if (std.emissive) {
                std.emissive.setHex(0xb28369);
                std.emissiveIntensity = 0.28;
              }
            } else {
              std.opacity = ghost ? 0.28 : baseOp;
              std.transparent = ghost || baseOp < 0.99;
              if (std.emissive) {
                std.emissive.setHex(0x000000);
                std.emissiveIntensity = 0;
              }
            }
          }
        }

        if (isActive) {
          foundActive = true;
          tempBox.setFromObject(entry.object);
          tempBox.getCenter(partWorldCenter);
          desiredFocus.copy(partWorldCenter);

          const dir = new THREE.Vector3(...entry.explodeVec);
          if (dir.lengthSq() > 0.0001) {
            dir.normalize();
            arrowHelper.position.copy(partWorldCenter);
            arrowHelper.setDirection(dir);
            arrowHelper.visible = true;
          } else {
            arrowHelper.visible = false;
          }
        }
      });

      if (!foundActive) {
        arrowHelper.visible = false;
        desiredFocus.set(0, 0, 0);
      }

      controls.target.lerp(desiredFocus, 0.06);
      controls.update();
      renderer.render(scene, camera);

      // Update live 3D-tracked floating part callout label position
      const labelEl = floatingLabelRef.current;
      if (labelEl) {
        if (foundActive) {
          projectedPos.copy(partWorldCenter).project(camera);
          const inFront = projectedPos.z >= -1 && projectedPos.z <= 1;
          if (inFront) {
            const cw = renderer.domElement.clientWidth || width;
            const ch = renderer.domElement.clientHeight || height;
            const sx = Math.max(88, Math.min(cw - 88, (projectedPos.x * 0.5 + 0.5) * cw));
            const sy = Math.max(58, Math.min(ch - 48, (-projectedPos.y * 0.5 + 0.5) * ch));
            labelEl.style.opacity = "1";
            labelEl.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -135%)`;
          } else {
            labelEl.style.opacity = "0";
          }
        } else {
          labelEl.style.opacity = "0";
        }
      }
    };

    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("contextmenu", handleContextMenu);
      controls.dispose();
      renderer.dispose();
    };
  }, [session]);

  const applyCameraPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...CAMERA_PRESETS[preset]);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const togglePartVisibility = (partId: string) => {
    setHiddenPartIds((prev) =>
      prev.includes(partId) ? prev.filter((id) => id !== partId) : [...prev, partId]
    );
  };

  const activePart = session.parts.find((p) => p.partId === activePartId);
  const presetLabels: Record<CameraPreset, string> = {
    iso: copy.camIso,
    front: copy.camFront,
    back: copy.camBack,
    side: copy.camSide,
    top: copy.camTop,
  };

  return (
    <div className="relative flex h-full min-h-[480px] flex-col overflow-hidden rounded-3xl border border-sand/80 bg-white shadow-editorial">
      {/* Top Viewer Toolbar (Editorial Ivory & Sage) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/60 bg-ivory/80 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-sage px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-sm">
            {assetSource === "glb" ? "HI3D SPLIT .GLB" : "3D STUDIO"}
          </span>
          {activePart && (
            <span className="font-semibold text-ink">
              {activePart.label[language]}{" "}
              {activePart.partCode && (
                <span className="ml-1 rounded-md bg-oat px-1.5 py-0.5 font-mono text-[10px] font-bold text-taupe-dark ring-1 ring-sand">
                  {activePart.partCode} {activePart.quantity ? `· ${activePart.quantity}` : ""}
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasProgressiveSteps && (
            <button
              type="button"
              onClick={() => setStepByStepBuild((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
                stepByStepBuild
                  ? "bg-sage text-white shadow-pill"
                  : "border border-sand bg-white text-taupe-dark hover:bg-oat"
              }`}
            >
              {stepByStepBuild ? copy.viewerBuildMode : copy.viewerFullMode}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsolateSelected((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
              isolateSelected
                ? "bg-clay text-white shadow-pill"
                : "border border-sand bg-white text-taupe-dark hover:bg-oat"
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            {copy.viewerIsolate}
          </button>
          <button
            type="button"
            onClick={() => setGhostOthers((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
              ghostOthers
                ? "bg-sage text-white shadow-pill"
                : "border border-sand bg-white text-taupe-dark hover:bg-oat"
            }`}
          >
            {ghostOthers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {copy.viewerGhostOthers}
          </button>
          <button
            type="button"
            onClick={() => setShowLayersDrawer((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
              showLayersDrawer
                ? "bg-ink text-ivory shadow-pill"
                : "border border-sand bg-white text-taupe-dark hover:bg-oat"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {copy.viewerLayersBtn} ({session.parts.length})
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
              autoSpin
                ? "bg-sage text-white shadow-pill"
                : "border border-sand bg-white text-taupe-dark hover:bg-oat"
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {copy.viewerSpin}
          </button>
          <button
            type="button"
            onClick={() => applyCameraPreset("iso")}
            className="inline-flex items-center gap-1 rounded-xl border border-sand bg-white px-2.5 py-1.5 font-semibold text-taupe-dark transition hover:bg-oat"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {copy.viewerReset}
          </button>
        </div>
      </div>

      {/* Pure White 3D Canvas + Floating 3D Part Callout Label & Controls */}
      <div className="relative flex-1 bg-white">
        <div ref={mountRef} className="h-full min-h-[380px] w-full cursor-grab active:cursor-grabbing" />

        {/* Live 3D-Tracked Callout Label pointing to the active item being assembled */}
        {activePart && (
          <div
            ref={floatingLabelRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute left-0 top-0 z-10 transition-opacity duration-150"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-sage bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur">
              <span
                className="h-3 w-3 shrink-0 rounded-full ring-2 ring-sage/30"
                style={{ backgroundColor: activePart.color || "#9A5B3D" }}
              />
              <div className="whitespace-nowrap">
                <div className="text-[11px] font-extrabold leading-tight text-ink">
                  {activePart.label[language]}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-sage-dark">
                  {activePart.quantity && <span>{activePart.quantity}</span>}
                  {activePart.partCode && <span>· {activePart.partCode}</span>}
                  <span className="uppercase text-taupe">({activePart.jointType})</span>
                </div>
              </div>
            </div>
            <div className="mx-auto h-3 w-0.5 bg-sage" />
            <div className="mx-auto h-2 w-2 rounded-full border-2 border-white bg-sage shadow" />
          </div>
        )}

        {/* Camera Angle Pill Bar */}
        <div className="pointer-events-auto absolute left-3.5 top-3.5 flex items-center gap-1 rounded-2xl border border-sand/80 bg-ivory/95 p-1 shadow-pill backdrop-blur">
          {(["iso", "front", "back", "side", "top"] as CameraPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyCameraPreset(preset)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                activePreset === preset
                  ? "bg-sage text-white shadow-sm"
                  : "text-taupe-dark hover:bg-oat hover:text-ink"
              }`}
            >
              {presetLabels[preset]}
            </button>
          ))}
        </div>

        {/* Floating Step Badge (Top-Right) */}
        <div className="pointer-events-none absolute right-3.5 top-3.5 rounded-2xl border border-sand/80 bg-ivory/95 px-3 py-1.5 font-mono text-xs font-bold text-ink shadow-pill backdrop-blur">
          {copy.stepWord} {currentStepNumber} / {totalSteps}
        </div>

        {/* Tactile Left (Undo Step) & Right (Do Step) Tap Controls on 3D Canvas */}
        <button
          type="button"
          disabled={!canUndoStep}
          onClick={onUndoStep}
          title={`${copy.undoStepBtn} (Right-Click / ←)`}
          className="pointer-events-auto absolute left-3.5 top-1/2 z-10 -translate-y-1/2 inline-flex items-center gap-1 rounded-2xl border border-sand bg-ivory/95 px-3 py-2.5 text-xs font-bold text-ink shadow-pill backdrop-blur transition hover:bg-oat disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          <Undo2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{copy.undoStepBtn}</span>
        </button>

        <button
          type="button"
          onClick={onDoStep}
          title={`${canDoStep ? copy.doStepBtn : "Done — confirm alignment"} (Left-Click / →)`}
          className={`pointer-events-auto absolute right-3.5 top-1/2 z-10 -translate-y-1/2 inline-flex items-center gap-1 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-white shadow-pill transition disabled:opacity-35 ${
            canDoStep ? "bg-sage hover:bg-sage-dark" : "bg-go hover:opacity-90"
          }`}
        >
          <span className="hidden sm:inline">{copy.doStepBtn}</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Editorial Parts & Layers Overlay Drawer */}
        {showLayersDrawer && (
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 max-h-[260px] overflow-hidden rounded-3xl border border-sand bg-white/95 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-sand/60 bg-ivory px-4 py-2.5">
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-sage-dark">
                  {copy.viewerLayersTitle}
                </h4>
                <p className="text-[11px] text-taupe-dark">{copy.viewerLayersHint}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {hiddenPartIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHiddenPartIds([])}
                    className="rounded-xl bg-sage-light px-2.5 py-1 text-[11px] font-bold text-sage-dark ring-1 ring-sage/30 hover:bg-sage hover:text-white"
                  >
                    {copy.viewerShowAllLayers}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowLayersDrawer(false)}
                  aria-label="Close parts drawer"
                  className="rounded-xl p-1 text-taupe-dark hover:bg-oat hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="max-h-[190px] divide-y divide-oat overflow-y-auto">
              {session.parts.map((part) => {
                const isSelected = part.partId === activePartId;
                const isHidden = hiddenPartIds.includes(part.partId);
                return (
                  <div
                    key={part.partId}
                    className={`flex items-center justify-between gap-2 px-4 py-2 text-xs transition ${
                      isSelected ? "bg-sage-light" : "hover:bg-ivory/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPart(part.partId)}
                      className="flex flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full ring-1 ring-sand"
                        style={{ backgroundColor: part.color || "#B28369" }}
                      />
                      <span className={`font-semibold ${isHidden ? "text-taupe line-through" : "text-ink"}`}>
                        {part.label[language]}
                      </span>
                      {part.partCode && (
                        <span className="font-mono text-[10px] text-taupe">{part.partCode}</span>
                      )}
                    </button>
                    <div className="flex items-center gap-2">
                      {part.quantity && (
                        <span className="font-mono text-[10px] font-semibold text-taupe-dark">{part.quantity}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => togglePartVisibility(part.partId)}
                        aria-label={`Toggle visibility for ${part.partId}`}
                        className={`rounded-xl p-1.5 transition ${
                          isHidden
                            ? "bg-oat text-taupe hover:text-ink"
                            : "bg-sage-light text-sage-dark hover:bg-sage hover:text-white"
                        }`}
                      >
                        {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Exploded-View Slider */}
      <div className="border-t border-sand/60 bg-oat/55 px-4 py-3.5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sage-dark">
            {copy.viewerExpandLabel}
          </span>
          <span className="rounded-lg bg-white px-2 py-0.5 font-mono font-bold text-ink ring-1 ring-sand">
            {Math.round(explodePct * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explodePct}
          onChange={(e) => onExplodePctChange(parseFloat(e.target.value))}
          aria-label="3D Exploded-View Slider"
          style={{ accentColor: "#465C4B" }}
          className="h-2.5 w-full cursor-pointer rounded-full bg-sand"
        />
      </div>
    </div>
  );
};
