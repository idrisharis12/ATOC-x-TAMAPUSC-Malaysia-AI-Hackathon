import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Box, Clock, Cpu, Globe, Play, Square } from "lucide-react";
import { SEEDED_REPAIRS, matchRepairOffline } from "./data/repairs";
import type { AnalyzeRepairResponse, LanguageCode, RepairSession } from "./types/repair";
import { ExplodedViewer } from "./components/ExplodedViewer";
import { RepairScanner } from "./components/RepairScanner";
import { StepTimeline } from "./components/StepTimeline";
import { PrintableFixCard } from "./components/PrintableFixCard";
import { UI_COPY, type StudioIntent } from "./lib/i18n";

function isAssemblyCase(session: RepairSession): boolean {
  return session.id.includes("billy") || session.category.toLowerCase().includes("manual");
}

function resolveInitialSession(): {
  session: RepairSession;
  intent: StudioIntent;
  stepIndex: number;
  partId: string;
  explodePct: number;
} {
  const params = new URLSearchParams(window.location.search);
  const partParam = params.get("part")?.trim();
  const caseParam = params.get("case")?.trim();

  if (partParam) {
    const matched = SEEDED_REPAIRS.find(
      (s) => s.printableFix.partId === partParam || s.parts.some((p) => p.partId === partParam)
    );
    if (matched) {
      const stepIdx = Math.max(
        0,
        matched.steps.findIndex((st) => st.targetPartId === partParam)
      );
      return {
        session: matched,
        intent: isAssemblyCase(matched) ? "assembly" : "repair",
        stepIndex: stepIdx,
        partId: partParam,
        explodePct: matched.steps[stepIdx]?.recommendedExplodePct ?? 0.85,
      };
    }
  }

  if (caseParam) {
    const matched = SEEDED_REPAIRS.find((s) => s.id === caseParam);
    if (matched) {
      return {
        session: matched,
        intent: isAssemblyCase(matched) ? "assembly" : "repair",
        stepIndex: 0,
        partId: matched.steps[0]?.targetPartId ?? matched.parts[0]?.partId ?? "",
        explodePct: matched.steps[0]?.recommendedExplodePct ?? 0.35,
      };
    }
  }

  const fallback = SEEDED_REPAIRS[0];
  return {
    session: fallback,
    intent: "repair",
    stepIndex: 0,
    partId: fallback.steps[0]?.targetPartId ?? fallback.parts[0]?.partId ?? "",
    explodePct: fallback.steps[0]?.recommendedExplodePct ?? 0.35,
  };
}

export default function App() {
  const initial = useRef(resolveInitialSession()).current;
  const [sessions, setSessions] = useState<RepairSession[]>(SEEDED_REPAIRS);
  const [activeSession, setActiveSession] = useState<RepairSession>(initial.session);
  const [intent, setIntent] = useState<StudioIntent>(initial.intent);
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [activeStepIndex, setActiveStepIndex] = useState<number>(initial.stepIndex);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [explodePct, setExplodePct] = useState<number>(initial.explodePct);
  const [activePartId, setActivePartId] = useState<string>(initial.partId);
  const [useLiveBackend, setUseLiveBackend] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [lastTelemetry, setLastTelemetry] = useState<string | null>("Instant Cache · <5ms");
  const [stlStatus, setStlStatus] = useState<string | null>(null);

  // Built-in APU Saturday A/B User-Test Stopwatch for Hani (#19) Measured Results
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const stlExporterRef = useRef<((partId: string, filename: string) => boolean) | null>(null);
  const copy = UI_COPY[language];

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
    setIntent(isAssemblyCase(session) ? "assembly" : "repair");
    setActiveStepIndex(0);
    setCompletedSteps([]);
    setExplodePct(session.steps[0]?.recommendedExplodePct ?? 0.35);
    setActivePartId(session.steps[0]?.targetPartId ?? session.parts[0]?.partId ?? "");
    setStlStatus(null);
  }, []);

  const handleIntentChange = useCallback(
    (nextIntent: StudioIntent) => {
      setIntent(nextIntent);
      if (nextIntent === "assembly") {
        const billy = sessions.find((s) => s.id === "ikea-billy-bookcase") ?? sessions.find(isAssemblyCase);
        if (billy && activeSession.id !== billy.id) {
          applySession(billy);
        }
      } else {
        if (isAssemblyCase(activeSession)) {
          const repairCase = sessions.find((s) => !isAssemblyCase(s));
          if (repairCase) applySession(repairCase);
        }
      }
    },
    [activeSession, applySession, sessions]
  );

  const handleSelectStep = useCallback(
    (idx: number) => {
      const step = activeSession.steps[idx];
      if (!step) return;
      setActiveStepIndex(idx);
      setActivePartId(step.targetPartId);
      setExplodePct(step.recommendedExplodePct);
    },
    [activeSession.steps]
  );

  // Keyboard ArrowLeft / ArrowRight navigation for smooth stage demo control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        handleSelectStep(Math.min(activeSession.steps.length - 1, activeStepIndex + 1));
      } else if (e.key === "ArrowLeft") {
        handleSelectStep(Math.max(0, activeStepIndex - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSession.steps.length, activeStepIndex, handleSelectStep]);

  const handleToggleStepComplete = useCallback((stepNumber: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNumber) ? prev.filter((n) => n !== stepNumber) : [...prev, stepNumber]
    );
  }, []);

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
    intent: reqIntent,
  }: {
    query: string;
    errorCode: string;
    imageName: string;
    imageBase64?: string;
    intent?: StudioIntent;
  }) => {
    setIsAnalyzing(true);
    const t0 = performance.now();
    const effectiveIntent = reqIntent ?? intent;
    const effectiveQuery =
      !query.trim() && !errorCode.trim() && effectiveIntent === "assembly"
        ? "ikea billy bookcase"
        : query;

    try {
      if (useLiveBackend) {
        const res = await fetch("/api/analyze-repair", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: effectiveQuery,
            errorCode,
            imageName,
            imageBase64,
            liveApi: true,
          }),
        });
        if (res.ok) {
          const data: AnalyzeRepairResponse = await res.json();
          applySession(data.session);
          setLastTelemetry(`${data.matchedBy} · ${data.latencyMs}ms`);
          return;
        }
      }
      const matched = matchRepairOffline(`${effectiveQuery} ${imageName}`, errorCode);
      applySession(matched);
      setLastTelemetry(`Instant Cache · ${Math.max(1, Math.round(performance.now() - t0))}ms`);
    } catch {
      const matched = matchRepairOffline(`${effectiveQuery} ${imageName}`, errorCode);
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
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-ivory/95 px-5 py-3.5 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage text-white shadow-pill">
              <Box className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-ink">
                  Pasang3D
                </h1>
                <span className="text-xs font-bold text-taupe">RepairManual 3D</span>
              </div>
              <p className="text-xs font-medium text-taupe-dark">{copy.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Featured 1-Click IKEA BILLY 14-Step 3D Manual Launcher */}
            {sessions.some((s) => s.id === "ikea-billy-bookcase") && (
              <button
                type="button"
                onClick={() => handleIntentChange("assembly")}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-bold transition ${
                  activeSession.id === "ikea-billy-bookcase"
                    ? "bg-sage text-white shadow-pill"
                    : "border border-sand bg-white text-ink hover:bg-oat"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {copy.billyQuickLaunch}
              </button>
            )}

            {/* APU Saturday User-Test Stopwatch */}
            <div className="flex items-center gap-1.5 rounded-2xl border border-sand bg-white px-3 py-1 text-xs">
              <Clock className="h-3.5 w-3.5 text-sage" />
              <span className="font-mono font-bold text-ink">{elapsedSec.toFixed(1)}s</span>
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
                className="rounded-xl bg-sage px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-sage-dark"
              >
                {timerRunning ? <Square className="inline h-2.5 w-2.5" /> : <Play className="inline h-2.5 w-2.5" />}{" "}
                {timerRunning ? copy.apuTestStop : copy.apuTestStart}
              </button>
            </div>

            {/* Dual-Track Demo Switch */}
            <button
              type="button"
              onClick={() => setUseLiveBackend((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold transition ${
                useLiveBackend
                  ? "bg-clay-light text-clay-dark ring-1 ring-clay/35"
                  : "bg-sage-light text-sage-dark ring-1 ring-sage/30"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              {useLiveBackend ? copy.liveBackend : copy.instantCache}
            </button>

            {/* Trilingual Toggle */}
            <div className="inline-flex items-center rounded-2xl border border-sand bg-oat p-0.5 text-xs">
              <Globe className="mx-1.5 h-3.5 w-3.5 text-taupe-dark" />
              {(["en", "ms", "zh"] as LanguageCode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-xl px-2.5 py-1 font-bold uppercase transition ${
                    language === lang ? "bg-sage text-white shadow-sm" : "text-taupe-dark hover:text-ink"
                  }`}
                >
                  {lang === "ms" ? "BM" : lang === "zh" ? "中文" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 p-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <RepairScanner
            sessions={sessions}
            activeSessionId={activeSession.id}
            language={language}
            intent={intent}
            onIntentChange={handleIntentChange}
            onSelectSession={applySession}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            lastTelemetry={lastTelemetry}
          />
          <PrintableFixCard
            fix={activeSession.printableFix}
            applianceName={activeSession.applianceName}
            language={language}
            onDownloadSTL={handleDownloadSTL}
            stlDownloadStatus={stlStatus}
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-3xl border border-sand/80 bg-white px-5 py-3.5 shadow-editorial">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink">{activeSession.applianceName}</h2>
              <span className="rounded-full bg-oat px-3 py-0.5 text-[11px] font-semibold text-taupe-dark">
                {activeSession.category}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-taupe-dark">{activeSession.summary[language]}</p>
          </div>
          <div className="flex-1">
            <ExplodedViewer
              session={activeSession}
              language={language}
              currentStepNumber={activeSession.steps[activeStepIndex]?.stepNumber ?? 1}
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
            completedSteps={completedSteps}
            language={language}
            onSelectStep={handleSelectStep}
            onToggleStepComplete={handleToggleStepComplete}
          />
        </div>
      </main>
    </div>
  );
}
