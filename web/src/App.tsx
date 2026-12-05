import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Film, Globe, Play, Square, Wrench } from "lucide-react";
import { SEEDED_REPAIRS, matchRepairOffline } from "./data/repairs";
import type { AnalyzeRepairResponse, LanguageCode, RepairSession } from "./types/repair";
import { ExplodedViewer } from "./components/ExplodedViewer";
import { RepairScanner } from "./components/RepairScanner";
import { ManualStudio } from "./components/ManualStudio";
import { ScreenWelcome } from "./components/ScreenWelcome";
import { createManualVideoRecorder, type ManualVideoRecorder } from "./lib/manualVideoRecorder";
import { UI_COPY } from "./lib/i18n";

type Screen = "welcome" | "manual-input" | "repair-input" | "guide";

function resolveDeepLinkSession(): RepairSession | null {
  const params = new URLSearchParams(window.location.search);
  const partParam = params.get("part")?.trim();
  const caseParam = params.get("case")?.trim();
  if (partParam) {
    return (
      SEEDED_REPAIRS.find(
        (s) => s.printableFix.partId === partParam || s.parts.some((p) => p.partId === partParam)
      ) ?? null
    );
  }
  if (caseParam) {
    return SEEDED_REPAIRS.find((s) => s.id === caseParam) ?? null;
  }
  return null;
}

export default function App() {
  const deepLinked = useRef(resolveDeepLinkSession()).current;
  const [screen, setScreen] = useState<Screen>(deepLinked ? "guide" : "welcome");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [activeSession, setActiveSession] = useState<RepairSession>(deepLinked ?? SEEDED_REPAIRS[0]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activePartId, setActivePartId] = useState(
    (deepLinked ?? SEEDED_REPAIRS[0]).steps[0]?.targetPartId ?? ""
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastTelemetry, setLastTelemetry] = useState<string | null>(null);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [stlStatus, setStlStatus] = useState<string | null>(null);

  // Auto-play: the exploded view animates every step without any slider
  const [isPlaying, setIsPlaying] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [videoStatus, setVideoStatus] = useState<string | null>(null);
  const canvasGetterRef = useRef<(() => HTMLCanvasElement | null) | null>(null);
  const recorderRef = useRef<ManualVideoRecorder | null>(null);
  const stlExporterRef = useRef<((partId: string, filename: string) => boolean) | null>(null);
  const copy = UI_COPY[language];

  const applySession = useCallback((session: RepairSession) => {
    setActiveSession(session);
    setActiveStepIndex(0);
    setActivePartId(session.steps[0]?.targetPartId ?? session.parts[0]?.partId ?? "");
    setStlStatus(null);
  }, []);

  // Guide auto-advance: play the whole build like a video
  useEffect(() => {
    if (screen !== "guide" || !isPlaying) return;
    const total = activeSession.steps.length;
    const id = window.setInterval(() => {
      setActiveStepIndex((idx) => {
        const next = idx + 1 >= total ? 0 : idx + 1;
        const step = activeSession.steps[next];
        if (step) setActivePartId(step.targetPartId);
        return next;
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, [screen, isPlaying, activeSession.steps]);

  const handleSelectStep = useCallback(
    (idx: number) => {
      const step = activeSession.steps[idx];
      if (!step) return;
      setIsPlaying(false);
      setActiveStepIndex(idx);
      setActivePartId(step.targetPartId);
    },
    [activeSession.steps]
  );

  const stepForward = useCallback(() => handleSelectStep(Math.min(activeSession.steps.length - 1, activeStepIndex + 1)), [handleSelectStep, activeSession.steps.length, activeStepIndex]);
  const stepBack = useCallback(() => handleSelectStep(Math.max(0, activeStepIndex - 1)), [handleSelectStep, activeStepIndex]);

  // Keyboard: arrows still work for stage demos
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen !== "guide") return;
      if (e.key === "ArrowRight") stepForward();
      if (e.key === "ArrowLeft") stepBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, stepForward, stepBack]);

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
      const res = await fetch("/api/analyze-repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, errorCode, imageName, imageBase64, liveApi: true }),
      });
      if (res.ok) {
        const data: AnalyzeRepairResponse = await res.json();
        applySession(data.session);
        setLastTelemetry(`${data.matchedBy} · ${data.latencyMs}ms`);
      } else {
        const matched = matchRepairOffline(`${query} ${imageName}`, errorCode);
        applySession(matched);
        setLastTelemetry(`Instant Cache · ${Math.max(1, Math.round(performance.now() - t0))}ms`);
      }
    } catch {
      const matched = matchRepairOffline(`${query} ${imageName}`, errorCode);
      applySession(matched);
      setLastTelemetry("Offline Fallback · <5ms");
    } finally {
      setScreen("guide");
      setIsAnalyzing(false);
    }
  };

  const handleManualExtracted = useCallback(
    (_ref: unknown) => {
      // extraction shows the parts; jump to the 3D manual guide (BILLY model)
      const billy = SEEDED_REPAIRS.find((s) => s.id === "ikea-billy-bookcase");
      if (billy) applySession(billy);
      setScreen("guide");
    },
    [applySession]
  );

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
    setStlStatus(
      ok
        ? `✓ ${filename} — ready for OrcaSlicer / Bambu Studio`
        : "3D part mesh not ready yet; wait a second and retry."
    );
  };

  const handleRegisterCanvasGetter = useCallback((getCanvas: () => HTMLCanvasElement | null) => {
    canvasGetterRef.current = getCanvas;
    recorderRef.current = null;
  }, []);

  const handleToggleRecord = useCallback(() => {
    if (!canvasGetterRef.current) return;
    if (!recorderRef.current) {
      recorderRef.current = createManualVideoRecorder(
        () => canvasGetterRef.current?.() ?? null,
        (filename) => {
          setVideoStatus(`✓ ${filename}`);
          setIsRecording(false);
        },
        () => setVideoStatus("Recording not supported in this browser"),
        activeSession.id
      );
    }
    if (isRecording) {
      recorderRef.current.stop();
    } else {
      const ok = recorderRef.current.start();
      if (ok) {
        setIsRecording(true);
        setVideoStatus(null);
        setIsPlaying(true);
      }
    }
  }, [isRecording, activeSession.id]);

  const handleQrDeepLink = useCallback((url: URL) => {
    const part = url.searchParams.get("part")?.trim();
    const caseId = url.searchParams.get("case")?.trim();
    const matched = SEEDED_REPAIRS.find(
      (s) =>
        (part && (s.printableFix.partId === part || s.parts.some((p) => p.partId === part))) ||
        (caseId && s.id === caseId)
    );
    if (matched) {
      applySession(matched);
      setScreen("guide");
    }
  }, [applySession]);

  // ── WELCOME (TNG-style camera) ──────────────────────────────────────────
  if (screen === "welcome") {
    return (
      <ScreenWelcome
        language={language}
        onLanguageChange={setLanguage}
        onStartScanManual={() => setScreen("manual-input")}
        onStartScanPart={() => setScreen("repair-input")}
        onQrDeepLink={handleQrDeepLink}
      />
    );
  }

  // ── INPUT screens: one simple form, big text ─────────────────────────────
  if (screen === "manual-input" || screen === "repair-input") {
    const isManual = screen === "manual-input";
    return (
      <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
        <header className="flex items-center justify-between px-5 pt-6">
          <button
            type="button"
            onClick={() => setScreen("welcome")}
            className="flex items-center gap-1.5 text-sm font-bold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" /> {language === "ms" ? "Kembali" : language === "zh" ? "返回" : "Back"}
          </button>
          <LanguagePill language={language} onLanguageChange={setLanguage} open={langMenuOpen} setOpen={setLangMenuOpen} />
        </header>
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-5 pb-10">
          <h1 className="text-2xl font-black">
            {isManual ? copy.welcomeManualBtn : copy.welcomeRepairBtn}
          </h1>
          {isManual ? (
            <ManualStudio language={language} onManualExtracted={handleManualExtracted} onUploadError={() => {}} />
          ) : (
            <RepairScanner
              sessions={SEEDED_REPAIRS}
              activeSessionId={activeSession.id}
              language={language}
              onSelectSession={(s) => {
                applySession(s);
                setScreen("guide");
              }}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              lastTelemetry={lastTelemetry}
            />
          )}
        </main>
      </div>
    );
  }

  // ── GUIDE: the 3D build, auto-playing, big Next/Back only ────────────────
  const step = activeSession.steps[activeStepIndex];
  const fix = activeSession.printableFix;

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-lg shadow-lg shadow-orange-500/20">
            🔧
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight text-white">
              Baiki<span className="text-orange-400">3D</span>
            </h1>
            <p className="text-[10px] text-slate-400">{activeSession.applianceName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isRecording && (
            <span className="animate-pulse rounded bg-red-600/30 px-2 py-0.5 font-mono text-[10px] font-bold text-red-300">
              ● REC
            </span>
          )}
          <LanguagePill language={language} onLanguageChange={setLanguage} open={langMenuOpen} setOpen={setLangMenuOpen} />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-6">
        {/* 3D viewer: auto-animated exploded view, no slider */}
        <div className="relative flex-1 overflow-hidden rounded-3xl border border-slate-800">
          <ExplodedViewer
            session={activeSession}
            language={language}
            currentStepNumber={step?.stepNumber ?? 1}
            explodePct={step?.recommendedExplodePct ?? 0.7}
            onExplodePctChange={() => {}}
            activePartId={activePartId}
            onSelectPart={(pid) => {
              const idx = activeSession.steps.findIndex((s) => s.targetPartId === pid);
              if (idx >= 0) handleSelectStep(idx);
            }}
            onRegisterStlExporter={handleRegisterStlExporter}
            onRegisterCanvasGetter={handleRegisterCanvasGetter}
            simpleMode
          />
        </div>

        {/* Step instruction: one BIG trilingual line + progress */}
        <div className="mt-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-black text-orange-300">
              {copy.bigStepOf
                .replace("{n}", String(step?.stepNumber ?? activeStepIndex + 1))
                .replace("{total}", String(activeSession.steps.length))}
            </span>
            {step?.hardwareCallout && (
              <span className="rounded-full bg-slate-800 px-3 py-1 font-mono text-[10px] text-slate-300">
                {step.hardwareCallout}
              </span>
            )}
          </div>
          <p className="mt-3 text-lg font-bold leading-snug text-white">
            {step?.instruction[language] ?? ""}
          </p>

          {/* progress dots */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {activeSession.steps.map((s, i) => (
              <button
                key={s.stepNumber}
                type="button"
                aria-label={`Step ${s.stepNumber}`}
                onClick={() => handleSelectStep(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === activeStepIndex
                    ? "w-8 bg-orange-500"
                    : i < activeStepIndex
                      ? "w-2.5 bg-orange-500/40"
                      : "w-2.5 bg-slate-700"
                }`}
              />
            ))}
          </div>

          {/* ONLY the big controls: Back / Play / Next */}
          <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <button
              type="button"
              onClick={stepBack}
              disabled={activeStepIndex === 0}
              className="flex items-center justify-center gap-2 rounded-2xl bg-slate-800 px-6 py-4 text-base font-bold text-white transition hover:bg-slate-700 active:scale-95 disabled:opacity-30"
            >
              <ArrowLeft className="h-6 w-6" />
              {copy.bigPrevStep}
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause" : "Play"}
              className={`flex h-14 w-14 items-center justify-center rounded-full transition active:scale-95 ${
                isPlaying ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30" : "bg-slate-800 text-slate-200"
              }`}
            >
              {isPlaying ? <Square className="h-5 w-5" /> : <Play className="h-6 w-6" />}
            </button>
            <button
              type="button"
              onClick={stepForward}
              disabled={activeStepIndex >= activeSession.steps.length - 1}
              className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 py-4 text-base font-black text-slate-950 transition hover:bg-orange-400 active:scale-95 disabled:opacity-30"
            >
              {copy.bigNextStep}
              <ArrowRight className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Repair flow: printable part + savings + video save, big and simple */}
        {fix && (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownloadSTL}
              className="flex items-center gap-3 rounded-3xl border border-emerald-700/50 bg-emerald-500/10 px-5 py-4 text-left transition hover:bg-emerald-500/20 active:scale-[0.98]"
            >
              <Wrench className="h-7 w-7 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-black text-white">
                  {copy.bigPrintPart} · <span className="text-emerald-300">{fix.partName}</span>
                </p>
                <p className="text-xs text-slate-400">
                  {copy.savePrefix} RM {fix.estimatedCostMyr.toFixed(2)} · {fix.printMinutes} min · PLA
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={handleToggleRecord}
              className="flex items-center gap-3 rounded-3xl border border-red-800/50 bg-red-500/10 px-5 py-4 text-left transition hover:bg-red-500/20 active:scale-[0.98]"
            >
              <Film className="h-7 w-7 shrink-0 text-red-400" />
              <div>
                <p className="text-sm font-black text-white">{isRecording ? copy.recordStop : copy.bigSaveVideo}</p>
                <p className="text-xs text-slate-400">{videoStatus ?? copy.savingsModalSubtitle}</p>
              </div>
            </button>
          </div>
        )}
        {stlStatus && (
          <p className="mt-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-center text-xs font-semibold text-emerald-300">
            {stlStatus}
          </p>
        )}
      </main>
    </div>
  );
}

const LANG_LABELS: Record<LanguageCode, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  zh: "中文",
};

/** Expandable language pill, right-aligned, reused on every screen. */
function LanguagePill({
  language,
  onLanguageChange,
  open,
  setOpen,
}: {
  language: LanguageCode;
  onLanguageChange: (l: LanguageCode) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full bg-slate-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700"
      >
        <Globe className="h-4 w-4" />
        {language === "ms" ? "BM" : language === "zh" ? "中文" : "EN"}
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-xl border border-slate-700 bg-slate-900/95 shadow-xl">
          {(["en", "ms", "zh"] as LanguageCode[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                onLanguageChange(lang);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold transition ${
                language === lang ? "bg-orange-500/20 text-orange-300" : "text-slate-200 hover:bg-slate-800"
              }`}
            >
              <span className="text-xs opacity-70">{lang === "ms" ? "BM" : lang === "zh" ? "中" : "EN"}</span>
              {LANG_LABELS[lang]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
