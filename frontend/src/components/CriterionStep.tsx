import React from 'react';
import { Check, Landmark, Leaf, TrendingUp, Users } from 'lucide-react';
import type { CriterionDefinition, CriterionId, ScoreValue } from '../types/assessment';

interface CriterionStepProps {
  criterion: CriterionDefinition;
  scores: Record<string, ScoreValue>;
  onScoreChange: (subIndexId: string, score: ScoreValue) => void;
  missingIds: Set<string>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

const DIMENSION_ICONS: Record<CriterionId, React.ReactNode> = {
  environmental: <Leaf className="h-5 w-5" />,
  social: <Users className="h-5 w-5" />,
  economic: <TrendingUp className="h-5 w-5" />,
  policy: <Landmark className="h-5 w-5" />,
};

export const CriterionStep: React.FC<CriterionStepProps> = ({
  criterion,
  scores,
  onScoreChange,
  missingIds,
}) => {
  const answeredCount = criterion.subIndices.filter((s) => scores[s.id] !== undefined).length;

  return (
    <div className="space-y-5">
      <div
        className="flex items-center justify-between gap-4 rounded-3xl border bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] sm:px-7 sm:py-6"
        style={{ borderColor: `${criterion.accentColor}30` }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
            style={{ backgroundColor: criterion.accentColor }}
          >
            {DIMENSION_ICONS[criterion.id]}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F2537] sm:text-2xl">
              Aspek {criterion.name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">{criterion.indonesianSubtitle}</p>
          </div>
        </div>

        <span
          className="hidden shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold sm:inline-block"
          style={{
            backgroundColor: criterion.accentSoft,
            color: criterion.accentColor,
          }}
        >
          {answeredCount} dari {criterion.subIndices.length} terjawab
        </span>
      </div>

      <div className="space-y-4">
        {criterion.subIndices.map((sub, idx) => {
          const selectedScore = scores[sub.id];
          const isMissing = missingIds.has(sub.id);

          return (
            <section
              key={sub.id}
              id={`question-${sub.id}`}
              className={`rounded-3xl border bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] transition-all sm:p-7 ${
                isMissing ? 'border-amber-400 ring-3 ring-amber-400/20' : 'border-[#E6E4DC]'
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className="font-display mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: criterion.accentColor }}
                  >
                    {idx + 1}
                  </span>
                  <h3 className="font-display text-base font-bold leading-snug text-[#0F2537] sm:text-lg">
                    {sub.title}
                  </h3>
                </div>

                {isMissing && (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    Pilih salah satu
                  </span>
                )}
              </div>

              <div role="radiogroup" aria-label={sub.title} className="space-y-2.5">
                {sub.anchors.map((anchor, optIdx) => {
                  const isSelected = selectedScore === anchor.score;
                  const letter = OPTION_LETTERS[optIdx];

                  return (
                    <button
                      key={anchor.score}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onScoreChange(sub.id, anchor.score)}
                      className={`group flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all sm:p-4 ${
                        isSelected
                          ? 'shadow-xs'
                          : 'border-[#ECEAE3] bg-[#FAF9F6]/70 hover:border-[#CBD5E1] hover:bg-white'
                      }`}
                      style={
                        isSelected
                          ? {
                              borderColor: criterion.accentColor,
                              backgroundColor: criterion.accentSoft,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors"
                        style={
                          isSelected
                            ? {
                                backgroundColor: criterion.accentColor,
                                color: '#FFFFFF',
                              }
                            : {
                                backgroundColor: '#EAE8E1',
                                color: '#475569',
                              }
                        }
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : letter}
                      </span>

                      <span
                        className={`flex-1 text-sm leading-relaxed ${
                          isSelected ? 'font-medium text-[#0F2537]' : 'text-slate-600'
                        }`}
                      >
                        {anchor.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
