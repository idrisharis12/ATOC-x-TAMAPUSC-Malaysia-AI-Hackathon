import React, { useEffect, useRef, useState } from "react";
import { BookOpen, Camera, RotateCcw, Search, Send, Sparkles, Upload, Wrench, X } from "lucide-react";
import type { LanguageCode, RepairSession } from "../types/repair";
import { UI_COPY, type StudioIntent } from "../lib/i18n";

interface RepairScannerProps {
  sessions: RepairSession[];
  activeSessionId: string;
  language: LanguageCode;
  intent: StudioIntent;
  onIntentChange: (intent: StudioIntent) => void;
  onSelectSession: (session: RepairSession) => void;
  onAnalyze: (payload: {
    query: string;
    errorCode: string;
    imageName: string;
    imageBase64?: string;
    intent?: StudioIntent;
  }) => Promise<void>;
  isAnalyzing: boolean;
  lastTelemetry: string | null;
}

export const RepairScanner: React.FC<RepairScannerProps> = ({
  sessions,
  activeSessionId,
  language,
  intent,
  onIntentChange,
  onSelectSession,
  onAnalyze,
  isAnalyzing,
  lastTelemetry,
}) => {
  const [query, setQuery] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);

  // Live Camera Modal state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedSnap, setCapturedSnap] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const copy = UI_COPY[language];

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!cameraOpen || capturedSnap) {
      stopCameraStream();
      return;
    }

    let cancelled = false;
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(copy.cameraUnavailableFallback);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError(copy.cameraUnavailableFallback);
        }
      });

    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [cameraOpen, capturedSnap, copy.cameraUnavailableFallback]);

  const handleCloseCamera = () => {
    stopCameraStream();
    setCapturedSnap(null);
    setCameraError(null);
    setCameraOpen(false);
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
    setCapturedSnap(dataUrl);
    stopCameraStream();
  };

  const handleSendCapturedPhoto = async () => {
    if (!capturedSnap) return;
    const snapName = intent === "assembly" ? "camera-manual-snap.jpg" : "camera-broken-part.jpg";
    setImageName(snapName);
    setImageBase64(capturedSnap);
    handleCloseCamera();
    await onAnalyze({
      query: query || (intent === "assembly" ? "ikea billy bookcase" : ""),
      errorCode,
      imageName: snapName,
      imageBase64: capturedSnap,
      intent,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImageName("");
    setImageBase64(undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAnalyze({ query, errorCode, imageName, imageBase64, intent });
  };

  const isAssemblySession = (s: RepairSession) =>
    s.id.includes("billy") || s.id.includes("ikea") || s.category.toLowerCase().includes("manual");

  const orderedSessions = [...sessions].sort((a, b) => {
    const aMatch = intent === "assembly" ? isAssemblySession(a) : !isAssemblySession(a);
    const bMatch = intent === "assembly" ? isAssemblySession(b) : !isAssemblySession(b);
    return Number(bMatch) - Number(aMatch);
  });

  return (
    <section className="rounded-3xl border border-sand/80 bg-oat/75 p-5 shadow-editorial">
      {/* 01 / MODE SELECTOR — Fix Broken vs Assembly Manual */}
      <div className="mb-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sage-dark">
            01 / {copy.intentPrompt}
          </span>
          {lastTelemetry && (
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sage-dark ring-1 ring-sand">
              {lastTelemetry}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onIntentChange("repair")}
            aria-pressed={intent === "repair"}
            className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
              intent === "repair"
                ? "border-clay bg-white shadow-pill ring-1 ring-clay/30"
                : "border-sand/80 bg-ivory/75 hover:bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-xl transition ${
                  intent === "repair" ? "bg-clay text-white shadow-sm" : "bg-oat text-taupe-dark"
                }`}
              >
                <Wrench className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-ink">{copy.intentRepairTitle}</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-taupe-dark">{copy.intentRepairDesc}</p>
          </button>

          <button
            type="button"
            onClick={() => onIntentChange("assembly")}
            aria-pressed={intent === "assembly"}
            className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
              intent === "assembly"
                ? "border-sage bg-white shadow-pill ring-1 ring-sage/30"
                : "border-sand/80 bg-ivory/75 hover:bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-xl transition ${
                  intent === "assembly" ? "bg-sage text-white shadow-sm" : "bg-oat text-taupe-dark"
                }`}
              >
                <BookOpen className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-ink">{copy.intentAssemblyTitle}</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-taupe-dark">{copy.intentAssemblyDesc}</p>
          </button>
        </div>
      </div>

      {/* 02 / CAMERA SNAP & MANUAL UPLOAD */}
      <div className="border-t border-sand/70 pt-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-sage-dark">
          02 / SCAN &amp; MANUAL
        </div>
        <h2 className="mt-1 flex items-center gap-2 text-sm font-bold text-ink">
          <Camera className="h-4 w-4 text-clay-dark" />
          {copy.scannerHeading}
        </h2>
        <p className="mt-0.5 text-[11px] text-taupe-dark">{copy.scannerSubtitle}</p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sage px-3 py-2.5 text-xs font-bold text-white shadow-pill transition hover:bg-sage-dark"
          >
            <Camera className="h-4 w-4" />
            {copy.openCameraCta}
          </button>
          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-taupe/60 bg-white px-3 py-2.5 text-xs font-semibold text-ink transition hover:border-sage hover:bg-ivory">
            <Upload className="h-4 w-4 text-clay-dark" />
            <span className="truncate">{imageName || copy.uploadPhoto}</span>
            <input
              type="file"
              accept="image/*,.pdf"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>

        <form onSubmit={handleSubmit} className="mt-2.5 space-y-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.queryPlaceholder}
              className="sm:col-span-2 rounded-2xl border border-sand bg-white px-3.5 py-2.5 text-xs text-ink placeholder-taupe focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
            <input
              type="text"
              value={errorCode}
              onChange={(e) => setErrorCode(e.target.value)}
              placeholder={copy.codePlaceholder}
              className="rounded-2xl border border-sand bg-white px-3.5 py-2.5 text-xs text-ink placeholder-taupe focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
          </div>

          {imageBase64 && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-sand bg-white p-2.5">
              <div className="flex items-center gap-2.5 overflow-hidden">
                {imageBase64.startsWith("data:image/") ? (
                  <img
                    src={imageBase64}
                    alt="Uploaded broken part preview"
                    className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-sand"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-light text-xs font-bold text-sage-dark">
                    PDF
                  </div>
                )}
                <span className="truncate font-mono text-[11px] font-medium text-ink">{imageName}</span>
              </div>
              <button
                type="button"
                onClick={handleClearImage}
                aria-label={copy.removePhotoAria}
                className="rounded-xl p-1 text-taupe-dark hover:bg-oat hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isAnalyzing}
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-clay px-3.5 py-2.5 text-xs font-bold text-white shadow-pill transition hover:bg-clay-dark disabled:opacity-60"
          >
            {isAnalyzing ? <Sparkles className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {isAnalyzing ? copy.analyzing : copy.identifyCta}
          </button>
        </form>
      </div>

      {/* Quick-Start Verified Guides */}
      <div className="mt-4 border-t border-sand/70 pt-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-sage-dark">
          <span>{copy.verifiedCasesHeading}</span>
          <span className="font-mono text-[10px] text-taupe-dark">{sessions.length}</span>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {orderedSessions.map((s) => {
            const active = s.id === activeSessionId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSession(s)}
                className={`flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left text-xs transition ${
                  active
                    ? "bg-sage text-white shadow-pill"
                    : "border border-sand/80 bg-white text-ink hover:border-taupe hover:bg-ivory"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{s.applianceName}</div>
                  <div className={`text-[10px] ${active ? "text-white/85" : "text-taupe-dark"}`}>
                    {s.steps.length} {copy.stepWord}s · {s.category}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-oat text-taupe-dark"
                  }`}
                >
                  {s.errorCode}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={copy.cameraModalTitle}
        >
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-sand bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-sand/60 bg-ivory px-5 py-3.5">
              <div>
                <h4 className="text-sm font-bold text-ink">{copy.cameraModalTitle}</h4>
                <p className="text-[11px] text-taupe-dark">{copy.cameraModalHint}</p>
              </div>
              <button
                type="button"
                onClick={handleCloseCamera}
                aria-label="Close camera modal"
                className="rounded-xl p-1.5 text-taupe-dark hover:bg-oat hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-ink p-3.5">
              {cameraError ? (
                <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl bg-ink/80 p-5 text-center ring-1 ring-white/10">
                  <Camera className="mb-2 h-8 w-8 text-clay" />
                  <p className="text-xs leading-relaxed text-ivory">{cameraError}</p>
                </div>
              ) : capturedSnap ? (
                <img
                  src={capturedSnap}
                  alt="Captured snapshot preview"
                  className="max-h-[300px] w-full rounded-2xl object-contain"
                />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="max-h-[300px] w-full rounded-2xl bg-black object-cover"
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 bg-ivory px-5 py-3.5">
              {!capturedSnap ? (
                <>
                  <button
                    type="button"
                    onClick={handleCloseCamera}
                    className="rounded-2xl border border-sand bg-white px-4 py-2.5 text-xs font-semibold text-taupe-dark hover:bg-oat"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(cameraError)}
                    onClick={handleCaptureFrame}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-clay px-4 py-2.5 text-xs font-bold text-white shadow-pill hover:bg-clay-dark disabled:opacity-40"
                  >
                    <Camera className="h-4 w-4" />
                    {copy.cameraSnapBtn}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCapturedSnap(null)}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-sand bg-white px-3.5 py-2.5 text-xs font-semibold text-taupe-dark hover:bg-oat"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {copy.cameraRetakeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleSendCapturedPhoto}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-sage px-4 py-2.5 text-xs font-bold text-white shadow-pill hover:bg-sage-dark"
                  >
                    <Send className="h-4 w-4" />
                    {copy.cameraUseAndSendBtn}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
