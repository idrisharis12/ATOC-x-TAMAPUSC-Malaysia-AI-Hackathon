import React, { useRef, useState } from "react";
import { BookOpen, FileUp, Film, Loader2, Square, Play } from "lucide-react";
import type { LanguageCode } from "../types/repair";
import { UI_COPY } from "../lib/i18n";

export interface ManualReference {
  source: {
    product: string;
    articleNumber: string | null;
    pdfPages: number;
    extraction: string;
  };
  hardware: { partNumber: string; quantity: number }[];
  hardwareTotals: { distinctParts: number; totalPieces: number };
  stepFlow: {
    page: number;
    stepMarks: number[];
    partNumbers: string[];
    quantities: number[];
    articleFooter: string | null;
  }[];
}

interface ManualStudioProps {
  language: LanguageCode;
  onManualExtracted: (ref: ManualReference) => void;
  onUploadError: (message: string) => void;
}

export const ManualStudio: React.FC<ManualStudioProps> = ({
  language,
  onManualExtracted,
  onUploadError,
}) => {
  const copy = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extracted, setExtracted] = useState<ManualReference | null>(null);
  const [fileName, setFileName] = useState("");

  const handleFile = async (file: File) => {
    setIsExtracting(true);
    setFileName(file.name);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/manual/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfBase64: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `extraction failed (${res.status})`);
      }
      setExtracted(data as ManualReference);
      onManualExtracted(data as ManualReference);
    } catch (err) {
      onUploadError(
        err instanceof Error ? err.message : "Manual extraction failed — is the Python backend running?"
      );
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-sand/80 bg-white p-4">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
        <BookOpen className="h-4 w-4 text-clay" />
        {copy.uploadManualLabel}
      </h2>
      <p className="mb-3 text-xs text-taupe">{copy.uploadManualHint}</p>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isExtracting}
        className="inline-flex items-center gap-2 rounded-lg border border-dashed border-sand bg-oat px-4 py-3 text-xs text-slate-200 transition hover:border-clay hover:text-ink disabled:opacity-60"
      >
        {isExtracting ? (
          <Loader2 className="h-4 w-4 animate-spin text-clay" />
        ) : (
          <FileUp className="h-4 w-4 text-clay" />
        )}
        <span className="font-semibold">{fileName || copy.uploadManualLabel}</span>
      </button>

      {isExtracting && (
        <p className="mt-2 text-xs text-clay-dark">{copy.manualExtracting}</p>
      )}

      {extracted && (
        <div className="mt-3 rounded-xl border border-sage/60 bg-sage-light p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-sage-dark">
            <Film className="h-3.5 w-3.5" />
            {copy.manualReady}: <span className="font-mono">{extracted.source.product}</span>
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-taupe-dark sm:grid-cols-4">
            <div>
              <dt className="text-taupe">{copy.manualArticleLabel}</dt>
              <dd className="font-mono">{extracted.source.articleNumber ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-taupe">{copy.manualHardwareLabel}</dt>
              <dd className="font-mono">
                {extracted.hardwareTotals.distinctParts} · {extracted.hardwareTotals.totalPieces} pcs
              </dd>
            </div>
            <div>
              <dt className="text-taupe">{copy.manualStepPagesLabel}</dt>
              <dd className="font-mono">{extracted.stepFlow.length}</dd>
            </div>
            <div>
              <dt className="text-taupe">PDF</dt>
              <dd className="font-mono">{extracted.source.pdfPages} pages</dd>
            </div>
          </dl>
          <ul className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
            {extracted.hardware.map((h) => (
              <li
                key={h.partNumber}
                className="rounded bg-oat px-1.5 py-0.5 font-mono text-[10px] text-taupe-dark ring-1 ring-sand"
              >
                {h.partNumber} ×{h.quantity}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onManualExtracted(extracted)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-sage px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-sage-dark"
          >
            <Play className="h-3.5 w-3.5" />
            {copy.manualUseInViewer}
          </button>
        </div>
      )}
    </section>
  );
};

export const ManualFlowIcons = { Square };
