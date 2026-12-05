import React, { useState } from "react";
import { Camera, Search, Sparkles, X } from "lucide-react";
import type { LanguageCode, RepairSession } from "../types/repair";
import { UI_COPY } from "../lib/i18n";

interface RepairScannerProps {
  sessions: RepairSession[];
  activeSessionId: string;
  language: LanguageCode;
  onSelectSession: (session: RepairSession) => void;
  onAnalyze: (payload: {
    query: string;
    errorCode: string;
    imageName: string;
    imageBase64?: string;
  }) => Promise<void>;
  isAnalyzing: boolean;
  lastTelemetry: string | null;
}

export const RepairScanner: React.FC<RepairScannerProps> = ({
  sessions,
  activeSessionId,
  language,
  onSelectSession,
  onAnalyze,
  isAnalyzing,
  lastTelemetry,
}) => {
  const [query, setQuery] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);
  const copy = UI_COPY[language];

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
    await onAnalyze({ query, errorCode, imageName, imageBase64 });
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Camera className="h-4 w-4 text-orange-400" />
          {copy.scannerHeading}
        </h2>
        {lastTelemetry && (
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            {lastTelemetry}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.queryPlaceholder}
            className="sm:col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
          <input
            type="text"
            value={errorCode}
            onChange={(e) => setErrorCode(e.target.value)}
            placeholder={copy.codePlaceholder}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        {imageBase64 && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/90 p-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <img
                src={imageBase64}
                alt="Uploaded broken part preview"
                className="h-10 w-10 shrink-0 rounded object-cover ring-1 ring-slate-700"
              />
              <span className="truncate font-mono text-[11px] text-slate-300">{imageName}</span>
            </div>
            <button
              type="button"
              onClick={handleClearImage}
              aria-label={copy.removePhotoAria}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:border-orange-500">
            <Camera className="h-3.5 w-3.5 text-orange-400" />
            <span>{imageName || copy.uploadPhoto}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-orange-400 disabled:opacity-60"
          >
            {isAnalyzing ? <Sparkles className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            {isAnalyzing ? copy.analyzing : copy.identifyCta}
          </button>
        </div>
      </form>

      <div className="mt-3 border-t border-slate-800 pt-3">
        <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
          {copy.verifiedCasesHeading}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {sessions.map((s) => {
            const active = s.id === activeSessionId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSession(s)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                  active
                    ? "bg-orange-500/15 text-orange-200 ring-1 ring-orange-500/50"
                    : "bg-slate-950/70 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <span className="font-medium">{s.applianceName}</span>
                <span className="font-mono text-[10px] text-slate-400">{s.errorCode}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
