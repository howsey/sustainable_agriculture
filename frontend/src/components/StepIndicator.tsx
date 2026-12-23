import React from 'react';
import { Check } from 'lucide-react';

export interface StepMeta {
  index: number;
  shortLabel: string;
  fullLabel: string;
  accentColor: string;
  answeredCount: number;
  totalCount: number;
  isComplete: boolean;
}

interface StepIndicatorProps {
  steps: StepMeta[];
  currentStep: number;
  onSelectStep: (index: number) => void;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  onSelectStep,
}) => {
  const active = steps[currentStep];
  const totalItems = steps.reduce((acc, s) => acc + s.totalCount, 0);
  const totalAnswered = steps.reduce((acc, s) => acc + s.answeredCount, 0);
  const percent = Math.round((totalAnswered / Math.max(totalItems, 1)) * 100);

  return (
    <div className="rounded-2xl border border-[#E6E4DC] bg-white p-4 shadow-[0_2px_10px_rgba(15,37,55,0.03)] sm:px-6 sm:py-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: active?.accentColor ?? '#0F2537' }}
          />
          <span className="font-display text-sm font-bold text-[#0F2537] sm:text-base">
            {active?.fullLabel}
          </span>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {percent}% selesai
        </span>
      </div>

      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
        <div
          className="h-full rounded-full transition-all duration-400 ease-out"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, #0F2537 0%, ${active?.accentColor ?? '#0284C7'} 100%)`,
          }}
        />
      </div>

      <nav aria-label="Tahapan pengisian" className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {steps.map((step) => {
          const isCurrent = step.index === currentStep;
          return (
            <button
              key={step.index}
              type="button"
              onClick={() => onSelectStep(step.index)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center transition-all sm:justify-start sm:px-3 ${
                isCurrent
                  ? 'bg-[#0F2537] text-white shadow-xs'
                  : step.isComplete
                    ? 'bg-[#F3F2EC] text-[#0F2537] hover:bg-[#EAE7DE]'
                    : 'bg-transparent text-slate-500 hover:bg-[#F7F6F2] hover:text-slate-800'
              }`}
            >
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                style={{
                  backgroundColor: isCurrent
                    ? step.accentColor
                    : step.isComplete
                      ? step.accentColor
                      : '#E2E8F0',
                  color: isCurrent || step.isComplete ? '#FFFFFF' : '#475569',
                }}
              >
                {step.isComplete && !isCurrent ? (
                  <Check className="h-3 w-3 stroke-[3]" />
                ) : (
                  step.index + 1
                )}
              </span>
              <span className="hidden truncate text-xs font-semibold sm:inline">
                {step.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
