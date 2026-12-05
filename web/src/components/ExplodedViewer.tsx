import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Eye, EyeOff, Focus, Layers, RefreshCw, RotateCcw, X } from "lucide-react";
import type { LanguageCode, RepairSession } from "../types/repair";
import { computeAutoExplosionVector, computePartOffset } from "../lib/explosionMath";
import { buildAssemblyForSession } from "../lib/proceduralAssemblies";
import { exportObjectToBinarySTL, triggerBinaryDownload } from "../lib/stlExport";
import { UI_COPY } from "../lib/i18n";

type CameraPreset = "iso" | "front" | "back" | "side" | "top";

interface ExplodedViewerProps {
  session: RepairSession;
  language: LanguageCode;
  currentStepNumber: number;
  explodePct: number;
  onExplodePctChange: (pct: number) => void;
  activePartId: string;
  onSelectPart: (partId: string) => void;
  onRegisterStlExporter: (fn: (partId: string, filename: string) => boolean) => void;
  onRegisterCanvasGetter?: (getCanvas: () => HTMLCanvasElement | null) => void;
  simpleMode?: boolean;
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
  explodePct,
  onExplodePctChange,
  activePartId,
  onSelectPart,
  onRegisterStlExporter,
  onRegisterCanvasGetter,
  simpleMode = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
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

  // Reset per-session viewer states when switching models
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

  explodeRef.current = explodePct;
  activePartRef.current = activePartId;
  ghostRef.current = ghostOthers;
  isolateRef.current = isolateSelected;
  stepBuildRef.current = stepByStepBuild;
  stepNumRef.current = currentStepNumber;
  hiddenIdsRef.current = new Set(hiddenPartIds);
  autoSpinRef.current = autoSpin;
  onSelectPartRef.current = onSelectPart;

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const partsMapRef = useRef<Map<string, PartEntry>>(new Map());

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

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020617");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.iso);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    if (onRegisterCanvasGetter) {
      onRegisterCanvasGetter(() => rendererRef.current?.domElement ?? null);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.4;
    controls.maxDistance = 13;
    controlsRef.current = controls;

    // Studio three-point lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(10, 20, 0x334155, 0x1e293b);
    grid.position.y = -1.45;
    scene.add(grid);

    const assemblyHolder = new THREE.Group();
    scene.add(assemblyHolder);

    const arrowHelper = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      0.85,
      0xf97316,
      0.2,
      0.13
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
    const procedural = buildAssemblyForSession(session as Parameters<typeof buildAssemblyForSession>[0]);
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

    const handlePointerDown = (event: PointerEvent) => {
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
      }
    };
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const targetVec = new THREE.Vector3();
    const desiredFocus = new THREE.Vector3();
    const partWorldCenter = new THREE.Vector3();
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
              std.opacity = Math.max(baseOp, 0.96);
              std.transparent = std.opacity < 0.99;
              if (std.emissive) {
                std.emissive.setHex(0x6b2806);
                std.emissiveIntensity = 0.72;
              }
            } else {
              std.opacity = ghost ? 0.25 : baseOp;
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
    };

    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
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
    <div className="relative flex h-full min-h-[460px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      {/* Top Viewer Toolbar (hidden in simpleMode: elderly-friendly UI) */}
      {!simpleMode && (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-orange-500/15 px-2.5 py-0.5 font-medium text-orange-300 ring-1 ring-orange-500/30">
            {assetSource === "glb" ? "Hi3D Split .GLB" : "3D Split CAD"}
          </span>
          {activePart && (
            <span className="font-medium text-slate-200">
              {activePart.label[language]}{" "}
              {activePart.partCode && (
                <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-orange-300">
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
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
                stepByStepBuild
                  ? "bg-orange-500/20 text-orange-300 ring-1 ring-orange-500/40"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {stepByStepBuild ? copy.viewerBuildMode : copy.viewerFullMode}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsolateSelected((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
              isolateSelected
                ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            {copy.viewerIsolate}
          </button>
          <button
            type="button"
            onClick={() => setGhostOthers((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
              ghostOthers
                ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {ghostOthers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {copy.viewerGhostOthers}
          </button>
          <button
            type="button"
            onClick={() => setShowLayersDrawer((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
              showLayersDrawer
                ? "bg-violet-500/25 text-violet-200 ring-1 ring-violet-500/50"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {copy.viewerLayersBtn} ({session.parts.length})
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
              autoSpin
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {copy.viewerSpin}
          </button>
          <button
            type="button"
            onClick={() => applyCameraPreset("iso")}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 font-medium text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {copy.viewerReset}
          </button>
        </div>
      </div>
      )}

      {/* 3D Canvas + Floating Camera Presets & Anatomi-360-Inspired Layer Drawer */}
      <div className="relative flex-1">
        <div ref={mountRef} className="h-full min-h-[340px] w-full cursor-grab active:cursor-grabbing" />

        {/* Camera Angle Pill Bar — hidden in simpleMode */}
        {!simpleMode && (
        <div className="pointer-events-auto absolute left-3 top-3 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-950/80 p-1 backdrop-blur">
          {(["iso", "front", "back", "side", "top"] as CameraPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyCameraPreset(preset)}
              className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                activePreset === preset
                  ? "bg-orange-500 text-slate-950"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {presetLabels[preset]}
            </button>
          ))}
        </div>
        )}

        {/* Anatomi-360-Inspired Parts & Layers Overlay Drawer */}
        {showLayersDrawer && (
          <div className="absolute bottom-3 left-3 right-3 z-20 max-h-[250px] overflow-hidden rounded-2xl border border-slate-700 bg-slate-950/92 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-100">
                  {copy.viewerLayersTitle}
                </h4>
                <p className="text-[10px] text-slate-400">{copy.viewerLayersHint}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {hiddenPartIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHiddenPartIds([])}
                    className="rounded-md bg-slate-800 px-2 py-1 text-[10px] font-semibold text-emerald-300 hover:bg-slate-700"
                  >
                    {copy.viewerShowAllLayers}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowLayersDrawer(false)}
                  aria-label="Close parts drawer"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="max-h-[190px] divide-y divide-slate-800/80 overflow-y-auto">
              {session.parts.map((part) => {
                const isSelected = part.partId === activePartId;
                const isHidden = hiddenPartIds.includes(part.partId);
                return (
                  <div
                    key={part.partId}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2 text-xs transition ${
                      isSelected ? "bg-orange-500/15" : "hover:bg-slate-900/80"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPart(part.partId)}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/25"
                        style={{ backgroundColor: part.color || "#f97316" }}
                      />
                      <span className={`font-medium ${isHidden ? "text-slate-500 line-through" : "text-slate-200"}`}>
                        {part.label[language]}
                      </span>
                      {part.partCode && (
                        <span className="font-mono text-[10px] text-slate-400">
                          {part.partCode}
                        </span>
                      )}
                    </button>
                    <div className="flex items-center gap-2">
                      {part.quantity && (
                        <span className="font-mono text-[10px] text-slate-400">{part.quantity}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => togglePartVisibility(part.partId)}
                        aria-label={`Toggle visibility for ${part.partId}`}
                        className={`rounded-md p-1 transition ${
                          isHidden
                            ? "bg-slate-900 text-slate-600 hover:text-slate-300"
                            : "bg-slate-800 text-sky-300 hover:bg-slate-700"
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

      {/* Bottom Exploded-View Slider & Part Chips — hidden in simpleMode (auto-animated instead) */}
      {!simpleMode && (
      <div className="border-t border-slate-800 bg-slate-900/90 px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wide text-slate-300">
            {copy.viewerExpandLabel}
          </span>
          <span className="font-mono font-semibold text-orange-400">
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
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-orange-500"
        />
        <div className="mt-2 flex max-h-[68px] flex-wrap gap-1.5 overflow-y-auto">
          {session.parts.map((part) => {
            const selected = part.partId === activePartId;
            return (
              <button
                key={part.partId}
                type="button"
                onClick={() => onSelectPart(part.partId)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                  selected
                    ? "bg-orange-500 text-slate-950"
                    : part.isBrokenTarget
                    ? "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/40 hover:bg-orange-500/25"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {part.label[language]}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* simpleMode: big friendly floating label for the current part */}
      {simpleMode && activePart && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full bg-slate-950/85 px-4 py-2 text-sm font-bold text-white shadow-lg backdrop-blur">
          <span
            className="mr-2 inline-block h-3 w-3 rounded-full ring-2 ring-white/40 align-middle"
            style={{ backgroundColor: activePart.color || "#f97316" }}
          />
          {activePart.label[language]}
        </div>
      )}
    </div>
  );
};
