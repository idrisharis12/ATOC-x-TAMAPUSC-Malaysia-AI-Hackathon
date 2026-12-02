import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Eye, EyeOff, RotateCcw, RefreshCw } from "lucide-react";
import type { LanguageCode, RepairSession } from "../types/repair";
import { computeAutoExplosionVector, computePartOffset } from "../lib/explosionMath";
import { buildProceduralAssembly } from "../lib/proceduralAssemblies";
import { exportObjectToBinarySTL, triggerBinaryDownload } from "../lib/stlExport";

interface ExplodedViewerProps {
  session: RepairSession;
  language: LanguageCode;
  explodePct: number;
  onExplodePctChange: (pct: number) => void;
  activePartId: string;
  onSelectPart: (partId: string) => void;
  onRegisterStlExporter: (fn: (partId: string, filename: string) => boolean) => void;
}

interface PartEntry {
  partId: string;
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeVec: [number, number, number];
  meshes: THREE.Mesh[];
  originalOpacity: Map<THREE.Material, number>;
}

export const ExplodedViewer: React.FC<ExplodedViewerProps> = ({
  session,
  language,
  explodePct,
  onExplodePctChange,
  activePartId,
  onSelectPart,
  onRegisterStlExporter,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [ghostOthers, setGhostOthers] = useState(true);
  const [autoSpin, setAutoSpin] = useState(false);
  const [assetSource, setAssetSource] = useState<"procedural" | "glb">("procedural");

  const explodeRef = useRef(explodePct);
  const activePartRef = useRef(activePartId);
  const ghostRef = useRef(ghostOthers);
  const autoSpinRef = useRef(autoSpin);
  const onSelectPartRef = useRef(onSelectPart);

  explodeRef.current = explodePct;
  activePartRef.current = activePartId;
  ghostRef.current = ghostOthers;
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
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.2, 2.3, 4.1);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.6;
    controls.maxDistance = 12;
    controlsRef.current = controls;

    // Studio three-point lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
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
      0.9,
      0xf97316,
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
            // Clone materials per mesh so ghosting one part never mutates siblings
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
          meshes,
          originalOpacity,
        });
      });
    };

    // Attempt to load real cached Hi3D split .glb first; fall back cleanly to procedural CAD assembly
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

    const handlePointerDown = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const allMeshes: THREE.Mesh[] = [];
      partsMap.forEach((entry) => allMeshes.push(...entry.meshes));
      const hits = raycaster.intersectObjects(allMeshes, false);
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
      const h = container.clientHeight || 420;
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

      if (autoSpinRef.current) {
        assemblyHolder.rotation.y += 0.005;
      }

      let foundActive = false;

      partsMap.forEach((entry) => {
        const [ox, oy, oz] = computePartOffset(entry.explodeVec, pct, 1.35);
        targetVec.set(entry.restPos.x + ox, entry.restPos.y + oy, entry.restPos.z + oz);
        entry.object.position.lerp(targetVec, 0.14);

        const isActive = entry.partId === activeId;
        for (const mesh of entry.meshes) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            const std = m as THREE.MeshStandardMaterial;
            const baseOp = entry.originalOpacity.get(m) ?? 1;
            if (isActive) {
              std.opacity = Math.max(baseOp, 0.92);
              std.transparent = std.opacity < 0.99;
              if (std.emissive) {
                std.emissive.setHex(0x451a03);
                std.emissiveIntensity = 0.65;
              }
            } else {
              std.opacity = ghost ? 0.22 : baseOp;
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

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(3.2, 2.3, 4.1);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const activePart = session.parts.find((p) => p.partId === activePartId);

  return (
    <div className="relative flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-orange-500/15 px-2.5 py-0.5 font-medium text-orange-300 ring-1 ring-orange-500/30">
            {assetSource === "glb" ? "Hi3D Split .GLB" : "3D Split CAD Preview"}
          </span>
          {activePart && (
            <span className="font-medium text-slate-200">
              {activePart.label[language]}{" "}
              <span className="text-slate-400">({activePart.jointType} joint)</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setGhostOthers((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
              ghostOthers
                ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {ghostOthers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            Ghost Others
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
              autoSpin
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Spin
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 font-medium text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div ref={mountRef} className="relative flex-1 cursor-grab active:cursor-grabbing" />

      <div className="border-t border-slate-800 bg-slate-900/90 px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wide text-slate-300">
            3D Exploded-View Slider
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
        <div className="mt-2 flex flex-wrap gap-1.5">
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
    </div>
  );
};
