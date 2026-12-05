import React from "react";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Package, Undo2 } from "lucide-react";
import type { ExplodedPart, LanguageCode, RepairStep } from "../types/repair";
import { PartBadge, badgeFor } from "./PartBadge";
import { UI_COPY } from "../lib/i18n";

interface StepTimelineProps {
  parts: ExplodedPart[];
  steps: RepairStep[];
  activeStepIndex: number;
  activePartId: string;
  completedSteps: number[];
  language: LanguageCode;
  onSelectPart: (partId: string) => void;
  onUndoStep: () => void;
  onDoStep: () => void;
}

export const StepTimeline: React.FC<StepTimelineProps> = ({
  parts,
  steps,
  activeStepIndex,
  activePartId,
  completedSteps,
  language,
  onSelectPart,
  onUndoStep,
  onDoStep,
}) => {
  const copy = UI_COPY[language];
  const progressPct = steps.length > 0 ? Math.round(((activeStepIndex + 1) / steps.length) * 100) : 0;
  const currentStep = steps[activeStepIndex];
  const currentPart = parts.find((p) => p.partId === activePartId) ?? parts[0];

  const heading =
    language === "ms"
      ? "Komponen Untuk Dipasang"
      : language === "zh"
      ? "组装所需部件清单"
      : "Items Used to Assemble";

  const activeNowLabel =
    language === "ms"
      ? "SEDANG DIPASANG"
      : language === "zh"
      ? "当前安装部件"
      : "ASSEMBLING NOW";

  return (
    <section className="flex h-full flex-col rounded-3xl border border-sand/80 bg-oat/75 p-5 shadow-editorial">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-sage-dark">
          03 / PARTS TO ASSEMBLE
        </span>
        <span className="font-mono text-xs font-bold text-ink">
          {copy.stepWord} {activeStepIndex + 1} / {steps.length}
        </span>
      </div>

      <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-ink">
        <Package className="h-4 w-4 text-sage-dark" />
        {heading}
      </h2>

      {/* Tactile Undo / Do Step Controls + Progress */}
      <div className="mb-3.5 rounded-2xl border border-sand/80 bg-white p-3.5">
        <div className="mb-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={activeStepIndex <= 0}
            onClick={onUndoStep}
            aria-label={copy.prevStepAria}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sand bg-ivory px-3 py-2.5 text-xs font-bold text-ink transition hover:bg-oat disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <ChevronLeft className="h-3.5 w-3.5 -ml-1" />
            {copy.undoStepBtn}
          </button>
          <button
            type="button"
            onClick={onDoStep}
            aria-label={copy.nextStepAria}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-white shadow-pill transition ${
              activeStepIndex >= steps.length - 1
                ? "bg-go hover:opacity-90"
                : "bg-sage hover:bg-sage-dark"
            }`}
          >
            {activeStepIndex >= steps.length - 1 ? "Done" : copy.doStepBtn}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-oat">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sage to-clay transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10px] font-semibold text-taupe-dark">{copy.canvasClickHint}</p>
      </div>

      {/* Currently Assembling Item Highlight */}
      {currentPart && (
        <div className="mb-3 rounded-2xl border-2 border-sage bg-white p-3.5 shadow-pill">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sage-dark">
              {activeNowLabel}
            </span>
            {currentStep?.hardwareCallout && (
              <span className="rounded-lg bg-oat px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                {currentStep.hardwareCallout}
              </span>
            )}
          </div>
          <div className="mt-1.5 flex items-center gap-2.5">
            <span
              className="h-4 w-4 shrink-0 rounded-full ring-2 ring-sand"
              style={{ backgroundColor: currentPart.color || "#9A5B3D" }}
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-ink">{currentPart.label[language]}</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-bold text-taupe-dark">
                {currentPart.quantity && <span>Qty: {currentPart.quantity}</span>}
                {currentPart.partCode && <span>· Code: {currentPart.partCode}</span>}
                <span className="uppercase text-sage-dark">· {currentPart.jointType} joint</span>
              </div>
            </div>
          </div>
          {currentStep?.warningBadge && (
            <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-clay px-3 py-2 text-[11px] font-semibold text-white">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ivory" />
              <span>{currentStep.warningBadge[language]}</span>
            </div>
          )}
        </div>
      )}

      {/* Clean Labeled List of All Items Used to Assemble */}
      <div className="max-h-[380px] flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {parts.map((part, idx) => {
          const isSelected = part.partId === activePartId;
          const stepNum = part.introducedAtStep ?? idx + 1;
          const isAssembled =
            completedSteps.includes(stepNum) ||
            (part.introducedAtStep !== undefined && part.introducedAtStep < (currentStep?.stepNumber ?? 1));

          return (
            <button
              key={part.partId}
              type="button"
              onClick={() => onSelectPart(part.partId)}
              className={`flex w-full items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                isSelected
                  ? "border-sage bg-sage text-white shadow-pill"
                  : isAssembled
                  ? "border-sage/30 bg-sage-light/80 text-ink hover:bg-white"
                  : "border-sand/70 bg-white text-ink hover:border-sage hover:bg-ivory"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {(() => {
                  const b = badgeFor(idx);
                  return (
                    <span className={isSelected ? "opacity-100" : "opacity-90"}>
                      <PartBadge shape={b.shape} color={b.color} number={b.number} size={26} />
                    </span>
                  );
                })()}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold">{part.label[language]}</div>
                  <div
                    className={`flex items-center gap-1.5 font-mono text-[10px] font-semibold ${
                      isSelected ? "text-white/85" : "text-taupe-dark"
                    }`}
                  >
                    {part.partCode && <span>{part.partCode}</span>}
                    <span className="uppercase">{part.jointType}</span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {part.quantity && (
                  <span
                    className={`rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold ${
                      isSelected ? "bg-white/20 text-white" : "bg-oat text-ink"
                    }`}
                  >
                    {part.quantity}
                  </span>
                )}
                {isAssembled && !isSelected && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
