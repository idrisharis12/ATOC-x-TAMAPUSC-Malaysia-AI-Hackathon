import React from "react";
import { AlertTriangle, ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, Printer, RotateCw, Wrench } from "lucide-react";
import type { ActionIconType, LanguageCode, RepairStep } from "../types/repair";

interface StepTimelineProps {
  steps: RepairStep[];
  activeStepIndex: number;
  language: LanguageCode;
  onSelectStep: (index: number) => void;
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
  language,
  onSelectStep,
}) => {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">Zero-Language-Barrier Repair Steps</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={activeStepIndex <= 0}
            onClick={() => onSelectStep(Math.max(0, activeStepIndex - 1))}
            aria-label="Previous step"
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
            aria-label="Next step"
            className="rounded-md bg-slate-800 p-1 text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {steps.map((step, idx) => {
          const active = idx === activeStepIndex;
          return (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => onSelectStep(idx)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                active
                  ? "border-orange-500/70 bg-orange-500/10"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 ring-1 ring-slate-700">
                  {renderActionIcon(step.actionIcon)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-100">
                      Step {step.stepNumber} · {step.actionIcon.replace("-", " ").toUpperCase()}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      Explode {Math.round(step.recommendedExplodePct * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {step.instruction[language]}
                  </p>
                  {step.warningBadge && (
                    <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-[11px] text-amber-200 ring-1 ring-amber-500/35">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{step.warningBadge[language]}</span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
