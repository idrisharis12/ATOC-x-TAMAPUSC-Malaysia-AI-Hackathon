import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Calculator, CheckCircle2, Clock, Download, Leaf, Printer, QrCode, X } from "lucide-react";
import type { LanguageCode, PrintableFix } from "../types/repair";
import { UI_COPY } from "../lib/i18n";

interface PrintableFixCardProps {
  fix: PrintableFix;
  applianceName: string;
  language: LanguageCode;
  onDownloadSTL: () => void;
  stlDownloadStatus: string | null;
}

export const PrintableFixCard: React.FC<PrintableFixCardProps> = ({
  fix,
  applianceName,
  language,
  onDownloadSTL,
  stlDownloadStatus,
}) => {
  const [showQr, setShowQr] = useState(false);
  const [showSavingsModal, setShowSavingsModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const copy = UI_COPY[language];
  const savingsMyr = Math.max(0, fix.oemReplacementMyr - fix.estimatedCostMyr);
  const savingsPct = Math.round((savingsMyr / fix.oemReplacementMyr) * 100);
  const makerspaceQuoteMyr = +(fix.estimatedCostMyr + 6.5).toFixed(2);
  const ewasteSavedKg = +(Math.max(0.35, fix.oemReplacementMyr / 220)).toFixed(2);
  const diyBarPct = Math.max(4, Math.min(100, Math.round((fix.estimatedCostMyr / fix.oemReplacementMyr) * 100)));
  const farmBarPct = Math.max(10, Math.min(100, Math.round((makerspaceQuoteMyr / fix.oemReplacementMyr) * 100)));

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
            {copy.badgePartsOnDemand}
          </span>
          <h3 className="mt-1.5 text-sm font-semibold text-white">{fix.partName}</h3>
          <p className="text-[11px] text-slate-400">{applianceName}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowSavingsModal(true)}
          title={copy.savingsModalCta}
          className="rounded-lg bg-emerald-500/15 px-2 py-1 text-right font-mono text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
        >
          {copy.savePrefix} {savingsPct}%
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
          <div className="text-[10px] uppercase text-slate-400">{copy.printCostLabel}</div>
          <div className="mt-0.5 font-mono text-sm font-bold text-emerald-400">
            RM {fix.estimatedCostMyr.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
          <div className="text-[10px] uppercase text-slate-400">{copy.oemReplaceLabel}</div>
          <div className="mt-0.5 font-mono text-sm font-bold text-rose-400 line-through">
            RM {fix.oemReplacementMyr.toFixed(0)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
          <div className="text-[10px] uppercase text-slate-400">{copy.slicerSpecLabel}</div>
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
          {copy.downloadStlCta}
        </button>
        <button
          type="button"
          onClick={() => setShowQr(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
        >
          <QrCode className="h-4 w-4 text-sky-400" />
          {copy.mobileQrCta}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setShowSavingsModal(true)}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
      >
        <Calculator className="h-3.5 w-3.5" />
        {copy.savingsModalCta} (RM {savingsMyr.toFixed(2)})
      </button>

      {stlDownloadStatus && (
        <p className="mt-2 font-mono text-[11px] text-emerald-300">{stlDownloadStatus}</p>
      )}

      {showSavingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={copy.savingsModalTitle}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">{copy.savingsModalTitle}</h4>
                <p className="mt-0.5 text-[11px] text-slate-400">{copy.savingsModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSavingsModal(false)}
                aria-label="Close savings modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-slate-300">{copy.diyFilamentRow}</span>
                  <span className="font-mono font-bold text-emerald-400">RM {fix.estimatedCostMyr.toFixed(2)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${diyBarPct}%` }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-slate-300">{copy.makerspacePickupRow}</span>
                  <span className="font-mono font-bold text-sky-300">RM {makerspaceQuoteMyr.toFixed(2)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-sky-400" style={{ width: `${farmBarPct}%` }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-slate-300">{copy.oemAssemblyRow}</span>
                  <span className="font-mono font-bold text-rose-400">RM {fix.oemReplacementMyr.toFixed(2)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-full rounded-full bg-rose-500/80" />
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5">
                <div className="text-[10px] text-emerald-200">{copy.netSavingsLabel}</div>
                <div className="mt-1 font-mono text-sm font-bold text-emerald-300">
                  RM {savingsMyr.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 p-2.5">
                <div className="flex items-center justify-center gap-1 text-[10px] text-sky-200">
                  <Leaf className="h-3 w-3" />
                  {copy.ewasteAvoidedLabel}
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-sky-300">{ewasteSavedKg} kg</div>
              </div>
              <div className="rounded-xl border border-orange-500/25 bg-orange-500/10 p-2.5">
                <div className="flex items-center justify-center gap-1 text-[10px] text-orange-200">
                  <Clock className="h-3 w-3" />
                  {copy.turnaroundLabel}
                </div>
                <div className="mt-1 text-[11px] font-bold leading-tight text-orange-300">
                  {fix.printMinutes}m · {copy.turnaroundValue}
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px]">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                {copy.slicerProfileHeading}
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-slate-400">
                <span>
                  {copy.materialLabel}: <strong className="text-slate-200">{fix.material}</strong>
                </span>
                <span>
                  {copy.infillLabel}: <strong className="text-slate-200">0.20mm · 4 walls</strong>
                </span>
                <span>
                  Mass / Time: <strong className="text-slate-200">{fix.filamentGrams}g · {fix.printMinutes} min</strong>
                </span>
                <span>
                  {copy.slicerCompatLabel}: <strong className="text-slate-200">OrcaSlicer / Bambu</strong>
                </span>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onDownloadSTL();
                  setShowSavingsModal(false);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-orange-400"
              >
                <Download className="h-4 w-4" />
                Export .STL Now (RM {fix.estimatedCostMyr.toFixed(2)})
              </button>
            </div>
          </div>
        </div>
      )}

      {showQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs rounded-2xl border border-slate-700 bg-slate-900 p-5 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">{copy.qrModalTitle}</h4>
              <button
                type="button"
                onClick={() => setShowQr(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {copy.qrModalDescPrefix} {fix.partName} {copy.qrModalDescSuffix}
            </p>
            <div className="my-4 flex justify-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Mobile 3D preview QR code" className="rounded-xl border border-slate-700" />
              ) : (
                <div className="h-[220px] w-[220px] animate-pulse rounded-xl bg-slate-800" />
              )}
            </div>
            <p className="font-mono text-[10px] text-slate-400">
              {copy.materialLabel}: {fix.material}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
