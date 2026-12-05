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
      return <RotateCw className="h-4 w-4 text-sky-400" />;
    case "pull":
      return <ArrowUpRight className="h-4 w-4 text-amber-400" />;
    case "print-part":
      return <Printer className="h-4 w-4 text-orange-400" />;
    case "snap-in":
      return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    case "align":
    default:
      return <Wrench className="h-4 w-4 text-violet-400" />;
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
    <section className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">{copy.stepsHeading}</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={activeStepIndex <= 0}
            onClick={() => onSelectStep(Math.max(0, activeStepIndex - 1))}
            aria-label={copy.prevStepAria}
            className="rounded-md bg-slate-800 p-1 text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[54px] text-center font-mono text-[11px] text-slate-300">
            {activeStepIndex + 1} / {steps.length}
          </span>
          <button
            type="button"
            disabled={activeStepIndex >= steps.length - 1}
            onClick={() => onSelectStep(Math.min(steps.length - 1, activeStepIndex + 1))}
            aria-label={copy.nextStepAria}
            className="rounded-md bg-slate-800 p-1 text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Numbered Step 1, 2, 3, ... Manual Button Grid */}
      <div className="mb-3 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          <span>{copy.stepManualStripLabel}</span>
          <span className="font-mono text-emerald-400">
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
                className={`relative flex h-7 min-w-[30px] items-center justify-center rounded-lg px-2 font-mono text-xs font-bold transition ${
                  active
                    ? "bg-orange-500 text-slate-950 shadow-md shadow-orange-500/30"
                    : isDone
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50 hover:bg-emerald-500/30"
                    : "bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {step.stepNumber}
                {isDone && !active && (
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1 text-[10px] text-slate-500">{copy.keyboardHint}</p>
      </div>

      {/* Pinned Active Step Detail Card for long manuals (e.g., 14-step BILLY) */}
      {currentStep && steps.length > 5 && (
        <div className="mb-3 rounded-xl border border-orange-500/60 bg-orange-500/10 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-950 ring-1 ring-orange-500/40">
                {renderActionIcon(currentStep.actionIcon)}
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  {copy.stepWord} {currentStep.stepNumber} · {copy.actionLabels[currentStep.actionIcon]}
                </div>
                {currentStep.hardwareCallout && (
                  <span className="inline-block rounded bg-slate-950/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-orange-300">
                    {currentStep.hardwareCallout}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleStepComplete(currentStep.stepNumber)}
              aria-label={`${copy.markStepDoneAria} ${currentStep.stepNumber}`}
              className={`flex h-6 w-6 items-center justify-center rounded-md border transition ${
                completedSteps.includes(currentStep.stepNumber)
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-white"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-200">
            {currentStep.instruction[language]}
          </p>
          {currentStep.warningBadge && (
            <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-[11px] text-amber-200 ring-1 ring-amber-500/35">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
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
              className={`rounded-xl border transition ${
                active
                  ? "border-orange-500/70 bg-orange-500/10"
                  : isDone
                  ? "border-emerald-500/35 bg-emerald-500/5"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="flex items-start gap-2.5 p-2.5">
                <button
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 ring-1 ring-slate-700"
                >
                  {renderActionIcon(step.actionIcon)}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onSelectStep(idx)}
                      className="text-left font-semibold text-slate-100 hover:text-orange-300"
                    >
                      {copy.stepWord} {step.stepNumber} · {copy.actionLabels[step.actionIcon]}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-slate-400">
                        {copy.explodeWord} {Math.round(step.recommendedExplodePct * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleStepComplete(step.stepNumber)}
                        aria-label={`${copy.markStepDoneAria} ${step.stepNumber}`}
                        className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
                          isDone
                            ? "border-emerald-400 bg-emerald-500 text-slate-950"
                            : "border-slate-700 bg-slate-900 text-slate-500 hover:border-slate-500 hover:text-slate-200"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  {step.hardwareCallout && (
                    <div className="mt-1">
                      <span className="inline-block rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-orange-300 ring-1 ring-slate-800">
                        {step.hardwareCallout}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    className="mt-1 block w-full text-left"
                  >
                    <p className={`text-xs leading-relaxed ${isDone ? "text-slate-400 line-through" : "text-slate-300"}`}>
                      {step.instruction[language]}
                    </p>
                    {step.warningBadge && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-[11px] text-amber-200 ring-1 ring-amber-500/35">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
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
