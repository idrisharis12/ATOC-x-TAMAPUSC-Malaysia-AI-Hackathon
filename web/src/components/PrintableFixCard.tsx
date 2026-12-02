import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, QrCode, X } from "lucide-react";
import type { PrintableFix } from "../types/repair";

interface PrintableFixCardProps {
  fix: PrintableFix;
  applianceName: string;
  onDownloadSTL: () => void;
  stlDownloadStatus: string | null;
}

export const PrintableFixCard: React.FC<PrintableFixCardProps> = ({
  fix,
  applianceName,
  onDownloadSTL,
  stlDownloadStatus,
}) => {
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const savingsPct = Math.round(((fix.oemReplacementMyr - fix.estimatedCostMyr) / fix.oemReplacementMyr) * 100);

  useEffect(() => {
    if (!showQr) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?part=${encodeURIComponent(fix.partId)}`;
    QRCode.toDataURL(shareUrl, { width: 220, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [showQr, fix.partId]);

  return (
    <section className="rounded-2xl border border-orange-500/35 bg-gradient-to-br from-slate-900 to-slate-950 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300">
            <Printer className="h-3 w-3" />
            Repair3D Parts-on-Demand
          </span>
          <h3 className="mt-1.5 text-sm font-semibold text-white">{fix.partName}</h3>
          <p className="text-[11px] text-slate-400">{applianceName}</p>
        </div>
        <span className="rounded-lg bg-emerald-500/15 px-2 py-1 text-right font-mono text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30">
          Save {savingsPct}%
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
          <div className="text-[10px] uppercase text-slate-400">3D Print Cost</div>
          <div className="mt-0.5 font-mono text-sm font-bold text-emerald-400">
            RM {fix.estimatedCostMyr.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
          <div className="text-[10px] uppercase text-slate-400">OEM Replace</div>
          <div className="mt-0.5 font-mono text-sm font-bold text-rose-400 line-through">
            RM {fix.oemReplacementMyr.toFixed(0)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
          <div className="text-[10px] uppercase text-slate-400">Slicer Spec</div>
          <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">
            {fix.filamentGrams}g · {fix.printMinutes}m
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onDownloadSTL}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-orange-400"
        >
          <Download className="h-4 w-4" />
          Download Watertight .STL
        </button>
        <button
          type="button"
          onClick={() => setShowQr(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
        >
          <QrCode className="h-4 w-4 text-sky-400" />
          Mobile QR
        </button>
      </div>

      {stlDownloadStatus && (
        <p className="mt-2 font-mono text-[11px] text-emerald-300">{stlDownloadStatus}</p>
      )}

      {showQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs rounded-2xl border border-slate-700 bg-slate-900 p-5 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">Inspect Part on Mobile</h4>
              <button
                type="button"
                onClick={() => setShowQr(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Scan to open {fix.partName} on phone for table inspection or slicer handoff.
            </p>
            <div className="my-4 flex justify-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Mobile 3D preview QR code" className="rounded-xl border border-slate-700" />
              ) : (
                <div className="h-[220px] w-[220px] animate-pulse rounded-xl bg-slate-800" />
              )}
            </div>
            <p className="font-mono text-[10px] text-slate-400">Material: {fix.material}</p>
          </div>
        </div>
      )}
    </section>
  );
};
