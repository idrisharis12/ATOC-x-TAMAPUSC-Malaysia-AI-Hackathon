import React, { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Globe, Wrench, BookOpen, ScanLine, X, ChevronDown } from "lucide-react";
import type { LanguageCode } from "../types/repair";
import { UI_COPY } from "../lib/i18n";

interface ScreenWelcomeProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onStartScanManual: () => void;
  onStartScanPart: () => void;
  onQrDeepLink: (url: URL) => void;
}

const LANG_LABELS: Record<LanguageCode, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  zh: "中文",
};

/** TNG-style full-screen camera landing: scan a shared QR or pick a flow. */
export const ScreenWelcome: React.FC<ScreenWelcomeProps> = ({
  language,
  onLanguageChange,
  onStartScanManual,
  onStartScanPart,
  onQrDeepLink,
}) => {
  const copy = UI_COPY[language];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const [cameraState, setCameraState] = useState<"starting" | "live" | "denied" | "off">("starting");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [qrFound, setQrFound] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          video.setAttribute("playsinline", "true");
          await video.play();
          setCameraState("live");
        }
      } catch {
        setCameraState("denied");
      }
    };
    void start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // QR scanning loop: decode ~4x/sec; a valid Pasang3D deep link jumps straight in
  useEffect(() => {
    if (cameraState !== "live") return;
    let lastDecode = 0;
    const tick = (ts: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (ts - lastDecode < 250) return;
      lastDecode = ts;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
      if (code?.data) {
        try {
          const url = new URL(code.data, window.location.origin);
          if (url.searchParams.has("part") || url.searchParams.has("case")) {
            setQrFound(code.data);
            onQrDeepLink(url);
          }
        } catch {
          // not a URL: ignore foreign QR codes
        }
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [cameraState, onQrDeepLink]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950">
      {/* Camera feed (full-bleed) */}
      {cameraState !== "off" && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover opacity-90"
          muted
          playsInline
        />
      )}
      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/40 to-slate-950" />

      {/* QR found flash */}
      {qrFound && (
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 rounded-xl bg-emerald-500/90 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg">
          ✓ QR
        </div>
      )}

      {/* Top bar: app name left, expandable language right */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-2xl font-black text-white shadow-lg shadow-orange-500/30">
            🔧
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white">Baiki<span className="text-orange-400">3D</span></h1>
            <p className="text-[11px] text-slate-300">{copy.tagline}</p>
          </div>
        </div>

        {/* Expandable language button, right side */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setLangMenuOpen((o) => !o)}
            aria-expanded={langMenuOpen}
            aria-label="Language"
            className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
          >
            <Globe className="h-5 w-5" />
            {language === "ms" ? "BM" : language === "zh" ? "中文" : "EN"}
            <ChevronDown className={`h-4 w-4 transition ${langMenuOpen ? "rotate-180" : ""}`} />
          </button>
          {langMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 overflow-hidden rounded-xl border border-slate-700 bg-slate-900/95 shadow-xl backdrop-blur">
              {(["en", "ms", "zh"] as LanguageCode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    onLanguageChange(lang);
                    setLangMenuOpen(false);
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
      </header>

      {/* Camera denied notice */}
      {cameraState === "denied" && (
        <div className="relative z-10 mx-5 mt-6 rounded-xl border border-orange-500/40 bg-slate-900/80 px-4 py-3 text-xs text-slate-300">
          {copy.cameraDeniedHint}
        </div>
      )}
      {cameraState === "starting" && (
        <div className="relative z-10 mx-5 mt-6 flex items-center gap-2 text-xs text-slate-300">
          <ScanLine className="h-4 w-4 animate-pulse text-orange-400" />
          {copy.cameraStartingHint}
        </div>
      )}

      <div className="flex-1" />

      {/* Bottom: two BIG elderly-friendly action buttons + QR hint */}
      <div className="relative z-10 space-y-3 px-5 pb-8">
        <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur">
          <ScanLine className="h-3.5 w-3.5 text-orange-400" />
          {copy.qrScanHint}
        </div>

        <button
          type="button"
          onClick={onStartScanManual}
          className="flex w-full items-center gap-4 rounded-3xl bg-orange-500 px-6 py-5 text-left shadow-xl shadow-orange-500/30 transition active:scale-[0.98]"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <div>
            <p className="text-lg font-black text-white">{copy.welcomeManualBtn}</p>
            <p className="text-xs font-medium text-orange-100">{copy.welcomeManualSub}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onStartScanPart}
          className="flex w-full items-center gap-4 rounded-3xl bg-white px-6 py-5 text-left shadow-xl transition active:scale-[0.98]"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900/10">
            <Wrench className="h-8 w-8 text-slate-900" />
          </div>
          <div>
            <p className="text-lg font-black text-slate-900">{copy.welcomeRepairBtn}</p>
            <p className="text-xs font-medium text-slate-600">{copy.welcomeRepairSub}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCameraState((s) => (s === "off" ? "starting" : "off"))}
          className="mx-auto flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-white"
        >
          <X className="h-3 w-3" />
          {cameraState === "off" ? copy.cameraTurnOn : copy.cameraTurnOff}
        </button>
      </div>
    </div>
  );
};
