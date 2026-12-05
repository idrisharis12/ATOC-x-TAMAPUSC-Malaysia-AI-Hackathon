import React from "react";
import { AlertTriangle, ArrowUpRight, Check, CheckCircle2, ChevronLeft, ChevronRight, Printer, RotateCw, Wrench } from "lucide-react";
import type { ActionIconType, LanguageCode, RepairStep } from "../types/repair";
import { UI_COPY } from "../lib/i18n";

interface StepTimelineProps {
  steps: RepairStep[];
  activeStepIndex: number;
  completedSteps: number[];
  language: LanguageCode;
  onSelectStep: (index: number) => void;
  onToggleStepComplete: (stepNumber: number) => void;
}

function renderActionIcon(icon: ActionIconType) {
  switch (icon) {
    case "unscrew":
      return <RotateCw className="h-4 w-4 text-sage-dark" />;
    case "pull":
      return <ArrowUpRight className="h-4 w-4 text-taupe-dark" />;
    case "print-part":
      return <Printer className="h-4 w-4 text-clay-dark" />;
    case "snap-in":
      return <CheckCircle2 className="h-4 w-4 text-sage" />;
    case "align":
    default:
      return <Wrench className="h-4 w-4 text-taupe-dark" />;
  }
}

export const StepTimeline: React.FC<StepTimelineProps> = ({
  steps,
  activeStepIndex,
  completedSteps,
  language,
  onSelectStep,
  onToggleStepComplete,
}) => {
  const copy = UI_COPY[language];
  const progressPct = steps.length > 0 ? Math.round(((activeStepIndex + 1) / steps.length) * 100) : 0;
  const currentStep = steps[activeStepIndex] ?? steps[0];

  return (
    <section className="flex h-full flex-col rounded-3xl border border-sand/80 bg-oat/75 p-5 shadow-editorial">
      <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-sage-dark">
        03 / STEP MANUAL
      </div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">{copy.stepsHeading}</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={activeStepIndex <= 0}
            onClick={() => onSelectStep(Math.max(0, activeStepIndex - 1))}
            aria-label={copy.prevStepAria}
            className="rounded-xl border border-sand bg-white p-1.5 text-ink transition hover:bg-ivory disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[54px] text-center font-mono text-xs font-bold text-ink">
            {activeStepIndex + 1} / {steps.length}
          </span>
          <button
            type="button"
            disabled={activeStepIndex >= steps.length - 1}
            onClick={() => onSelectStep(Math.min(steps.length - 1, activeStepIndex + 1))}
            aria-label={copy.nextStepAria}
            className="rounded-xl border border-sand bg-white p-1.5 text-ink transition hover:bg-ivory disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Numbered Step 1, 2, 3, ... Manual Button Grid */}
      <div className="mb-3.5 rounded-2xl border border-sand/80 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-taupe-dark">
          <span>{copy.stepManualStripLabel}</span>
          <span className="font-mono text-sage-dark">
            {completedSteps.length}/{steps.length} {copy.completedWord}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {steps.map((step, idx) => {
            const active = idx === activeStepIndex;
            const isDone = completedSteps.includes(step.stepNumber);
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => onSelectStep(idx)}
                aria-label={`${copy.stepWord} ${step.stepNumber}`}
                aria-pressed={active}
                className={`relative flex h-8 min-w-[34px] items-center justify-center rounded-xl px-2 font-mono text-xs font-bold transition ${
                  active
                    ? "bg-sage text-white shadow-pill"
                    : isDone
                    ? "bg-sage-light text-sage-dark ring-1 ring-sage/40 hover:bg-sage/20"
                    : "border border-sand bg-ivory text-ink hover:border-sage hover:text-sage-dark"
                }`}
              >
                {step.stepNumber}
                {isDone && !active && (
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-sage" />
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-oat">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sage to-clay transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10px] font-medium text-taupe-dark">{copy.keyboardHint}</p>
      </div>

      {/* Pinned Active Step Detail Card for long manuals (e.g., 14-step BILLY) */}
      {currentStep && steps.length > 5 && (
        <div className="mb-3 rounded-2xl border-2 border-sage bg-white p-3.5 shadow-pill">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-light ring-1 ring-sage/25">
                {renderActionIcon(currentStep.actionIcon)}
              </div>
              <div>
                <div className="text-xs font-bold text-ink">
                  {copy.stepWord} {currentStep.stepNumber} · {copy.actionLabels[currentStep.actionIcon]}
                </div>
                {currentStep.hardwareCallout && (
                  <span className="mt-0.5 inline-block rounded-lg bg-oat px-2 py-0.5 font-mono text-[10px] font-bold text-taupe-dark">
                    {currentStep.hardwareCallout}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleStepComplete(currentStep.stepNumber)}
              aria-label={`${copy.markStepDoneAria} ${currentStep.stepNumber}`}
              className={`flex h-6 w-6 items-center justify-center rounded-lg border transition ${
                completedSteps.includes(currentStep.stepNumber)
                  ? "border-sage bg-sage text-white"
                  : "border-sand bg-ivory text-taupe hover:border-sage hover:text-sage-dark"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink">
            {currentStep.instruction[language]}
          </p>
          {currentStep.warningBadge && (
            <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-clay px-3 py-2 text-[11px] font-semibold text-white shadow-sm">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ivory" />
              <span>{currentStep.warningBadge[language]}</span>
            </div>
          )}
        </div>
      )}

      {/* Full Step List */}
      <div className="max-h-[430px] flex-1 space-y-2 overflow-y-auto pr-0.5">
        {steps.map((step, idx) => {
          const active = idx === activeStepIndex;
          const isDone = completedSteps.includes(step.stepNumber);
          return (
            <div
              key={step.stepNumber}
              className={`rounded-2xl border transition ${
                active
                  ? "border-sage bg-white shadow-pill"
                  : isDone
                  ? "border-sage/30 bg-sage-light/70"
                  : "border-sand/70 bg-ivory/80 hover:border-taupe hover:bg-white"
              }`}
            >
              <div className="flex items-start gap-2.5 p-3">
                <button
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-sand"
                >
                  {renderActionIcon(step.actionIcon)}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onSelectStep(idx)}
                      className="text-left font-bold text-ink hover:text-sage-dark"
                    >
                      {copy.stepWord} {step.stepNumber} · {copy.actionLabels[step.actionIcon]}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] font-semibold text-taupe-dark">
                        {copy.explodeWord} {Math.round(step.recommendedExplodePct * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleStepComplete(step.stepNumber)}
                        aria-label={`${copy.markStepDoneAria} ${step.stepNumber}`}
                        className={`flex h-5 w-5 items-center justify-center rounded-lg border transition ${
                          isDone
                            ? "border-sage bg-sage text-white"
                            : "border-sand bg-white text-taupe hover:border-sage hover:text-sage-dark"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  {step.hardwareCallout && (
                    <div className="mt-1">
                      <span className="inline-block rounded-lg bg-oat px-2 py-0.5 font-mono text-[10px] font-semibold text-taupe-dark">
                        {step.hardwareCallout}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    className="mt-1 block w-full text-left"
                  >
                    <p className={`text-xs leading-relaxed ${isDone ? "text-taupe line-through" : "text-taupe-dark"}`}>
                      {step.instruction[language]}
                    </p>
                    {step.warningBadge && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-xl bg-clay-light px-2.5 py-1.5 text-[11px] font-semibold text-clay-dark ring-1 ring-clay/35">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay-dark" />
                        <span>{step.warningBadge[language]}</span>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
