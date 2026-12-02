import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Clock, Cpu, Globe, Play, Square } from "lucide-react";
import { SEEDED_REPAIRS, matchRepairOffline } from "./data/repairs";
import type { AnalyzeRepairResponse, LanguageCode, RepairSession } from "./types/repair";
import { ExplodedViewer } from "./components/ExplodedViewer";
import { RepairScanner } from "./components/RepairScanner";
import { StepTimeline } from "./components/StepTimeline";
import { PrintableFixCard } from "./components/PrintableFixCard";

export default function App() {
  const [sessions, setSessions] = useState<RepairSession[]>(SEEDED_REPAIRS);
  const [activeSession, setActiveSession] = useState<RepairSession>(SEEDED_REPAIRS[0]);
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [explodePct, setExplodePct] = useState<number>(SEEDED_REPAIRS[0].steps[0].recommendedExplodePct);
  const [activePartId, setActivePartId] = useState<string>(SEEDED_REPAIRS[0].steps[0].targetPartId);
  const [useLiveBackend, setUseLiveBackend] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [lastTelemetry, setLastTelemetry] = useState<string | null>("Instant Cache · <5ms");
  const [stlStatus, setStlStatus] = useState<string | null>(null);

  // Built-in APU Saturday A/B User-Test Stopwatch for Hani (#19) Measured Results
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const stlExporterRef = useRef<((partId: string, filename: string) => boolean) | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => +(s + 0.1).toFixed(1)), 100);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Hydrate from Python backend if running locally
  useEffect(() => {
    fetch("/api/repairs")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.sessions?.length) {
          setSessions(data.sessions);
        }
      })
      .catch(() => {
        // Offline static mode works seamlessly via SEEDED_REPAIRS
      });
  }, []);

  const applySession = useCallback((session: RepairSession) => {
    setActiveSession(session);
    setActiveStepIndex(0);
    setExplodePct(session.steps[0]?.recommendedExplodePct ?? 0.35);
    setActivePartId(session.steps[0]?.targetPartId ?? session.parts[0]?.partId ?? "");
    setStlStatus(null);
  }, []);

  const handleSelectStep = (idx: number) => {
    const step = activeSession.steps[idx];
    if (!step) return;
    setActiveStepIndex(idx);
    setActivePartId(step.targetPartId);
    setExplodePct(step.recommendedExplodePct);
  };

  const handleSelectPartFrom3D = useCallback(
    (partId: string) => {
      setActivePartId(partId);
      const stepIdx = activeSession.steps.findIndex((s) => s.targetPartId === partId);
      if (stepIdx >= 0) {
        setActiveStepIndex(stepIdx);
      }
    },
    [activeSession.steps]
  );

  const handleAnalyze = async ({
    query,
    errorCode,
    imageName,
    imageBase64,
  }: {
    query: string;
    errorCode: string;
    imageName: string;
    imageBase64?: string;
  }) => {
    setIsAnalyzing(true);
    const t0 = performance.now();
    try {
      if (useLiveBackend) {
        const res = await fetch("/api/analyze-repair", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, errorCode, imageName, imageBase64, liveApi: true }),
        });
        if (res.ok) {
          const data: AnalyzeRepairResponse = await res.json();
          applySession(data.session);
          setLastTelemetry(`${data.matchedBy} · ${data.latencyMs}ms`);
          return;
        }
      }
      const matched = matchRepairOffline(`${query} ${imageName}`, errorCode);
      applySession(matched);
      setLastTelemetry(`Instant Cache · ${Math.max(1, Math.round(performance.now() - t0))}ms`);
    } catch {
      const matched = matchRepairOffline(`${query} ${imageName}`, errorCode);
      applySession(matched);
      setLastTelemetry("Offline Fallback · <5ms");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRegisterStlExporter = useCallback(
    (fn: (partId: string, filename: string) => boolean) => {
      stlExporterRef.current = fn;
    },
    []
  );

  const handleDownloadSTL = () => {
    const targetId = activeSession.printableFix.partId;
    const filename = `${activeSession.id}-${targetId}.stl`;
    const ok = stlExporterRef.current?.(targetId, filename);
    if (ok) {
      setStlStatus(`Exported binary ${filename} — ready for OrcaSlicer / Bambu Studio.`);
    } else {
      setStlStatus("3D part mesh not ready yet; wait a second and retry.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-slate-950 shadow-lg shadow-orange-500/20">
              <Box className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">
                Pasang3D <span className="font-normal text-orange-400">· RepairManual 3D</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                Hi3D Model Splitting Exploded Guide &amp; Printable Replacement Parts (MY)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* APU Saturday User-Test Stopwatch */}
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono text-slate-200">{elapsedSec.toFixed(1)}s</span>
              <button
                type="button"
                onClick={() => {
                  if (timerRunning) {
                    setTimerRunning(false);
                  } else {
                    setElapsedSec(0);
                    setTimerRunning(true);
                  }
                }}
                className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-slate-700"
              >
                {timerRunning ? <Square className="inline h-2.5 w-2.5" /> : <Play className="inline h-2.5 w-2.5" />}{" "}
                {timerRunning ? "Stop" : "APU Test"}
              </button>
            </div>

            {/* Dual-Track Demo Switch */}
            <button
              type="button"
              onClick={() => setUseLiveBackend((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                useLiveBackend
                  ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                  : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/35"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              {useLiveBackend ? "Live Backend API" : "Instant Verified Cache"}
            </button>

            {/* Trilingual Toggle */}
            <div className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs">
              <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
              {(["en", "ms", "zh"] as LanguageCode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-md px-2 py-1 font-semibold uppercase transition ${
                    language === lang ? "bg-orange-500 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {lang === "ms" ? "BM" : lang === "zh" ? "中文" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          <RepairScanner
            sessions={sessions}
            activeSessionId={activeSession.id}
            onSelectSession={applySession}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            lastTelemetry={lastTelemetry}
          />
          <PrintableFixCard
            fix={activeSession.printableFix}
            applianceName={activeSession.applianceName}
            onDownloadSTL={handleDownloadSTL}
            stlDownloadStatus={stlStatus}
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">{activeSession.applianceName}</h2>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {activeSession.category}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">{activeSession.summary[language]}</p>
          </div>
          <div className="flex-1">
            <ExplodedViewer
              session={activeSession}
              language={language}
              explodePct={explodePct}
              onExplodePctChange={setExplodePct}
              activePartId={activePartId}
              onSelectPart={handleSelectPartFrom3D}
              onRegisterStlExporter={handleRegisterStlExporter}
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <StepTimeline
            steps={activeSession.steps}
            activeStepIndex={activeStepIndex}
            language={language}
            onSelectStep={handleSelectStep}
          />
        </div>
      </main>
    </div>
  );
}
