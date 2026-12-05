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
    <section className="rounded-3xl border border-sand/80 bg-white p-5 shadow-editorial">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-clay-light px-3 py-0.5 text-[11px] font-bold text-clay-dark ring-1 ring-clay/30">
            <Printer className="h-3 w-3" />
            {copy.badgePartsOnDemand}
          </span>
          <h3 className="mt-2 text-sm font-bold text-ink">{fix.partName}</h3>
          <p className="text-[11px] text-taupe-dark">{applianceName}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowSavingsModal(true)}
          title={copy.savingsModalCta}
          className="rounded-xl bg-sage px-2.5 py-1.5 text-right font-mono text-xs font-bold text-white shadow-pill transition hover:bg-sage-dark"
        >
          {copy.savePrefix} {savingsPct}%
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl border border-sage/25 bg-sage-light p-2.5">
          <div className="text-[10px] font-bold uppercase text-sage-dark">{copy.printCostLabel}</div>
          <div className="mt-0.5 font-mono text-sm font-extrabold text-sage-dark">
            RM {fix.estimatedCostMyr.toFixed(2)}
          </div>
        </div>
        <div className="rounded-2xl border border-clay/30 bg-clay-light p-2.5">
          <div className="text-[10px] font-bold uppercase text-clay-dark">{copy.oemReplaceLabel}</div>
          <div className="mt-0.5 font-mono text-sm font-extrabold text-clay-dark line-through">
            RM {fix.oemReplacementMyr.toFixed(0)}
          </div>
        </div>
        <div className="rounded-2xl border border-sand bg-ivory p-2.5">
          <div className="text-[10px] font-bold uppercase text-taupe-dark">{copy.slicerSpecLabel}</div>
          <div className="mt-0.5 font-mono text-xs font-bold text-ink">
            {fix.filamentGrams}g · {fix.printMinutes}m
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onDownloadSTL}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-clay px-3.5 py-2.5 text-xs font-bold text-white shadow-pill transition hover:bg-clay-dark"
        >
          <Download className="h-4 w-4" />
          {copy.downloadStlCta}
        </button>
        <button
          type="button"
          onClick={() => setShowQr(true)}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-sand bg-ivory px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:bg-oat"
        >
          <QrCode className="h-4 w-4 text-sage-dark" />
          {copy.mobileQrCta}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setShowSavingsModal(true)}
        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-sage/30 bg-sage-light px-3 py-2 text-xs font-bold text-sage-dark transition hover:bg-sage hover:text-white"
      >
        <Calculator className="h-3.5 w-3.5" />
        {copy.savingsModalCta} (RM {savingsMyr.toFixed(2)})
      </button>

      {stlDownloadStatus && (
        <p className="mt-2.5 rounded-xl bg-sage-light px-3 py-2 font-mono text-[11px] font-medium text-sage-dark ring-1 ring-sage/25">
          {stlDownloadStatus}
        </p>
      )}

      {showSavingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={copy.savingsModalTitle}
        >
          <div className="w-full max-w-md rounded-3xl border border-sand bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-ink">{copy.savingsModalTitle}</h4>
                <p className="mt-0.5 text-[11px] text-taupe-dark">{copy.savingsModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSavingsModal(false)}
                aria-label="Close savings modal"
                className="rounded-xl p-1 text-taupe-dark hover:bg-oat hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 rounded-2xl border border-sand/70 bg-ivory p-4 text-xs">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-medium text-ink">{copy.diyFilamentRow}</span>
                  <span className="font-mono font-bold text-sage-dark">RM {fix.estimatedCostMyr.toFixed(2)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-oat">
                  <div className="h-full rounded-full bg-sage" style={{ width: `${diyBarPct}%` }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-medium text-ink">{copy.makerspacePickupRow}</span>
                  <span className="font-mono font-bold text-taupe-dark">RM {makerspaceQuoteMyr.toFixed(2)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-oat">
                  <div className="h-full rounded-full bg-taupe" style={{ width: `${farmBarPct}%` }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-medium text-ink">{copy.oemAssemblyRow}</span>
                  <span className="font-mono font-bold text-clay-dark">RM {fix.oemReplacementMyr.toFixed(2)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-oat">
                  <div className="h-full w-full rounded-full bg-clay" />
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border border-sage/25 bg-sage-light p-2.5">
                <div className="text-[10px] font-bold text-sage-dark">{copy.netSavingsLabel}</div>
                <div className="mt-1 font-mono text-sm font-extrabold text-sage-dark">
                  RM {savingsMyr.toFixed(2)}
                </div>
              </div>
              <div className="rounded-2xl border border-sand bg-ivory p-2.5">
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-taupe-dark">
                  <Leaf className="h-3 w-3 text-sage" />
                  {copy.ewasteAvoidedLabel}
                </div>
                <div className="mt-1 font-mono text-sm font-extrabold text-ink">{ewasteSavedKg} kg</div>
              </div>
              <div className="rounded-2xl border border-clay/30 bg-clay-light p-2.5">
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-clay-dark">
                  <Clock className="h-3 w-3" />
                  {copy.turnaroundLabel}
                </div>
                <div className="mt-1 text-[11px] font-bold leading-tight text-clay-dark">
                  {fix.printMinutes}m · {copy.turnaroundValue}
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-sand/70 bg-ivory p-3.5 text-[11px]">
              <div className="mb-1.5 flex items-center gap-1.5 font-bold text-ink">
                <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                {copy.slicerProfileHeading}
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-taupe-dark">
                <span>
                  {copy.materialLabel}: <strong className="text-ink">{fix.material}</strong>
                </span>
                <span>
                  {copy.infillLabel}: <strong className="text-ink">0.20mm · 4 walls</strong>
                </span>
                <span>
                  Mass / Time: <strong className="text-ink">{fix.filamentGrams}g · {fix.printMinutes} min</strong>
                </span>
                <span>
                  {copy.slicerCompatLabel}: <strong className="text-ink">OrcaSlicer / Bambu</strong>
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
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-clay px-3.5 py-2.5 text-xs font-bold text-white shadow-pill transition hover:bg-clay-dark"
              >
                <Download className="h-4 w-4" />
                Export .STL Now (RM {fix.estimatedCostMyr.toFixed(2)})
              </button>
            </div>
          </div>
        </div>
      )}

      {showQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-3xl border border-sand bg-white p-5 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">{copy.qrModalTitle}</h4>
              <button
                type="button"
                onClick={() => setShowQr(false)}
                className="rounded-xl p-1 text-taupe-dark hover:bg-oat hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-taupe-dark">
              {copy.qrModalDescPrefix} {fix.partName} {copy.qrModalDescSuffix}
            </p>
            <div className="my-4 flex justify-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Mobile 3D preview QR code" className="rounded-2xl border border-sand shadow-sm" />
              ) : (
                <div className="h-[220px] w-[220px] animate-pulse rounded-2xl bg-oat" />
              )}
            </div>
            <p className="font-mono text-[10px] font-semibold text-taupe-dark">
              {copy.materialLabel}: {fix.material}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
