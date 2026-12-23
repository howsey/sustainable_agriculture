import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  HardDrive,
  Loader2,
  Mail,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { ALL_SUB_INDICES, CRITERIA_DATA } from '../data/criteria';
import { getAssessmentPdfUrl, resendAssessmentEmail } from '../services/firebase';
import type { AssessmentSubmission, CriterionId, EmailDeliveryInfo } from '../types/assessment';
import { CATEGORY_TABLE, formatFarmCondition, getScoreColor } from '../utils/scoring';
import { DimensionRadarChart } from './DimensionRadarChart';
import { SustainabilitySphere3D } from './SustainabilitySphere3D';

interface ResultsViewProps {
  submission: AssessmentSubmission;
  warningMessage?: string;
  onStartNew: () => void;
  onBackToAdmin?: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  submission,
  warningMessage,
  onStartNew,
  onBackToAdmin,
}) => {
  const { profile, scores, result } = submission;
  const [activeFilter, setActiveFilter] = useState<CriterionId | 'all'>('all');
  const [selectedSubIndexId, setSelectedSubIndexId] = useState<string | null>('E1');
  const [activeTab, setActiveTab] = useState<CriterionId>('environmental');
  const [emailStatus, setEmailStatus] = useState<EmailDeliveryInfo | undefined>(
    submission.emailDelivery
  );
  const [resendingEmail, setResendingEmail] = useState(false);

  const handleResendEmail = async () => {
    setResendingEmail(true);
    try {
      const res = await resendAssessmentEmail(submission.id);
      setEmailStatus(res);
    } finally {
      setResendingEmail(false);
    }
  };

  const selectedSubDetail = useMemo(() => {
    if (!selectedSubIndexId) return null;
    const sub = ALL_SUB_INDICES.find((s) => s.id === selectedSubIndexId);
    if (!sub) return null;
    const score = scores[sub.id] ?? 1;
    const anchor = sub.anchors.find((a) => a.score === score);
    const criterion = CRITERIA_DATA.find((c) => c.id === sub.criterionId);
    return { sub, score, anchor, criterion };
  }, [selectedSubIndexId, scores]);

  const activeTabCriterion = useMemo(
    () => CRITERIA_DATA.find((c) => c.id === activeTab) ?? CRITERIA_DATA[0],
    [activeTab]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2">
          {submission.storageMode === 'database' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Database className="h-3.5 w-3.5" />
              Tersimpan di PostgreSQL
            </span>
          ) : submission.storageMode === 'firebase' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Cloud className="h-3.5 w-3.5" />
              Tersimpan di Firebase
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
              <HardDrive className="h-3.5 w-3.5" />
              Tersimpan Lokal
            </span>
          )}
          <span className="text-xs text-slate-400">
            {new Date(submission.createdAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onBackToAdmin && (
            <button
              type="button"
              onClick={onBackToAdmin}
              className="rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#FAF9F6]"
            >
              Kembali ke Admin
            </button>
          )}
          {submission.storageMode === 'database' && (
            <a
              href={getAssessmentPdfUrl(submission.id)}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2537] transition-colors hover:bg-[#FAF9F6]"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh PDF
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2537] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#193852]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak PDF
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#FAF9F6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ulangi Form
          </button>
        </div>
      </div>

      {warningMessage && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 no-print">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{warningMessage}</p>
        </div>
      )}

      {emailStatus && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs no-print ${
            emailStatus.sent
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-sky-200 bg-sky-50 text-sky-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Mail
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                emailStatus.sent ? 'text-emerald-600' : 'text-sky-600'
              }`}
            />
            <p className="font-medium">{emailStatus.message}</p>
          </div>
          {submission.storageMode === 'database' && profile.email && (
            <button
              type="button"
              disabled={resendingEmail}
              onClick={() => void handleResendEmail()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2537] shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              {resendingEmail ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Mengirim...
                </>
              ) : (
                <>
                  <Mail className="h-3.5 w-3.5" />
                  Kirim Ulang PDF
                </>
              )}
            </button>
          )}
        </div>
      )}

      <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Hasil Penilaian Keberlanjutan
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#0F2537]">
              {profile.namaInstansi}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-[#0F2537]">{profile.namaLengkap}</span>
              {profile.email && (
                <>
                  <span className="text-slate-300">|</span>
                  <span>{profile.email}</span>
                </>
              )}
              <span className="text-slate-300">|</span>
              <span>{profile.produkTambak}</span>
              <span className="rounded-full bg-[#F3F2EC] px-2.5 py-0.5 font-semibold text-[#0F2537]">
                {formatFarmCondition(profile.kondisiTambak)}
              </span>
              {profile.lokasiTambak && (
                <>
                  <span className="text-slate-300">|</span>
                  <span>{profile.lokasiTambak}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#EAE8E1] bg-[#FAF9F6] px-5 py-3.5">
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Skor Akhir</div>
              <div className="font-display text-3xl font-extrabold text-[#0F2537]">
                {result.compositeScore.toFixed(2)}
                <span className="text-sm font-medium text-slate-400"> / 5.0</span>
              </div>
            </div>
            <div className="h-10 w-px bg-[#E2E0D8]" />
            <div>
              <span
                className="inline-block rounded-full px-3 py-0.5 text-xs font-bold text-white"
                style={{ backgroundColor: result.categoryInfo.color }}
              >
                {result.categoryInfo.category}
              </span>
              <div className="mt-1 text-xs font-semibold text-[#0F2537]">
                {result.categoryInfo.indonesianMeaning}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="print-stage-dark overflow-hidden rounded-3xl bg-[#0B1626] p-5 text-white shadow-lg sm:p-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FDBA74]">
              Bola 3D Spider-Web
            </p>
            <h2 className="font-display mt-0.5 text-xl font-bold text-white">
              Visualisasi Keberlanjutan Tambak
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Jaring melebar ke luar menandakan skor makin tinggi · putar bebas 360°
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SustainabilitySphere3D
              scores={scores}
              result={result}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              selectedSubIndexId={selectedSubIndexId}
              onSelectSubIndex={setSelectedSubIndexId}
            />
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Poin per Aspek
              </h3>
              <div className="space-y-3">
                {result.criteriaResults.map((cr) => {
                  const pct = (cr.average / 5) * 100;
                  const isFocused = activeFilter === cr.criterionId;
                  return (
                    <button
                      key={cr.criterionId}
                      type="button"
                      onClick={() => setActiveFilter(isFocused ? 'all' : cr.criterionId)}
                      className={`w-full rounded-xl p-2.5 text-left transition-all ${
                        isFocused ? 'bg-white/12 ring-1 ring-white/25' : 'hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-semibold text-white">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cr.accentColor }}
                          />
                          {cr.name}
                          <span className="text-[11px] font-normal text-slate-400">
                            {cr.weightPercent}%
                          </span>
                        </span>
                        <span className="font-mono-num font-bold text-white">
                          {cr.average.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: cr.accentColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Detail Titik Terpilih
                </h3>
                {selectedSubDetail && (
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: getScoreColor(selectedSubDetail.score) }}
                  >
                    Poin {selectedSubDetail.score} / 5
                  </span>
                )}
              </div>

              {selectedSubDetail ? (
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: selectedSubDetail.criterion?.accentColor ?? '#38BDF8',
                      }}
                    />
                    <span className="font-display text-sm font-bold text-white">
                      {selectedSubDetail.sub.title}
                    </span>
                  </div>
                  <p className="mt-2.5 rounded-xl bg-white/[0.05] p-3 text-xs leading-relaxed text-slate-300">
                    {selectedSubDetail.anchor?.description}
                  </p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-slate-400">
                  Klik salah satu titik pada bola 3D untuk melihat poin dan kondisi yang dipilih.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 print-break-inside-avoid">
        <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#0F2537]">
            Keseimbangan 4 Aspek
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Perbandingan rata-rata poin antar dimensi (skala 1 hingga 5)
          </p>
          <div className="mt-2">
            <DimensionRadarChart criteriaResults={result.criteriaResults} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)]">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h3 className="font-display text-sm font-bold text-[#0F2537]">Keunggulan Utama</h3>
            </div>
            {result.strengths.length === 0 ? (
              <p className="text-xs text-slate-500">Belum ada indikator dengan poin 4 atau 5.</p>
            ) : (
              <div className="space-y-2">
                {result.strengths.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubIndexId(item.id);
                      setActiveTab(item.criterionId);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl bg-emerald-50/70 px-3 py-2.5 text-left text-xs transition-colors hover:bg-emerald-100/70"
                  >
                    <span className="font-medium text-[#0F2537]">{item.title}</span>
                    <span className="font-mono-num shrink-0 rounded-md bg-emerald-600 px-2 py-0.5 font-bold text-white">
                      {item.score}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)]">
            <div className="mb-3 flex items-center gap-2">
              <ArrowUpRight className="h-4 w-4 text-[#EA580C]" />
              <h3 className="font-display text-sm font-bold text-[#0F2537]">Fokus Perbaikan</h3>
            </div>
            {result.priorities.length === 0 ? (
              <p className="text-xs font-medium text-emerald-700">
                Semua indikator sudah bernilai baik (4–5).
              </p>
            ) : (
              <div className="space-y-2">
                {result.priorities.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubIndexId(item.id);
                      setActiveTab(item.criterionId);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl bg-orange-50/70 px-3 py-2.5 text-left text-xs transition-colors hover:bg-orange-100/70"
                  >
                    <span className="font-medium text-[#0F2537]">{item.title}</span>
                    <span
                      className="font-mono-num shrink-0 rounded-md px-2 py-0.5 font-bold text-white"
                      style={{ backgroundColor: getScoreColor(item.score) }}
                    >
                      {item.score}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] sm:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE8E1] text-slate-400">
                    <th className="pb-2 font-semibold">Aspek</th>
                    <th className="pb-2 text-right font-semibold">Rata-rata</th>
                    <th className="pb-2 text-right font-semibold">Bobot</th>
                    <th className="pb-2 text-right font-semibold">Kontribusi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F2EC]">
                  {result.criteriaResults.map((cr) => (
                    <tr key={cr.criterionId}>
                      <td className="py-2 font-semibold text-[#0F2537]">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: cr.accentColor }}
                          />
                          {cr.name}
                        </span>
                      </td>
                      <td className="font-mono-num py-2 text-right text-slate-600">
                        {cr.average.toFixed(2)}
                      </td>
                      <td className="font-mono-num py-2 text-right text-slate-500">
                        {cr.weightPercent}%
                      </td>
                      <td className="font-mono-num py-2 text-right font-bold text-[#0F2537]">
                        {cr.contribution.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-1.5">
              {CATEGORY_TABLE.map((cat) => {
                const isCurrent = cat.category === result.categoryInfo.category;
                return (
                  <div
                    key={cat.category}
                    className={`rounded-xl px-2 py-1.5 text-center transition-all ${
                      isCurrent ? 'ring-2 ring-[#0F2537]' : 'opacity-60'
                    }`}
                    style={{ backgroundColor: `${cat.color}18` }}
                  >
                    <div
                      className="font-mono-num text-[10px] font-bold"
                      style={{ color: cat.color }}
                    >
                      {cat.rangeLabel}
                    </div>
                    <div className="truncate text-[10px] font-semibold text-[#0F2537]">
                      {cat.category}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-display text-base font-bold text-[#0F2537]">
            Rincian Poin per Indikator
          </h3>
          <div className="flex flex-wrap gap-1.5 no-print">
            {CRITERIA_DATA.map((c) => {
              const active = activeTab === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveTab(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#0F2537] text-white'
                      : 'bg-[#F3F2EC] text-slate-600 hover:bg-[#EAE7DE]'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.accentColor }} />
                  {c.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 no-print">
          {activeTabCriterion.subIndices.map((sub, i) => {
            const score = scores[sub.id] ?? 1;
            const anchor = sub.anchors.find((a) => a.score === score);
            const isSelected = selectedSubIndexId === sub.id;

            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubIndexId(sub.id)}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-[#0F2537] bg-[#FAF9F6]'
                    : 'border-[#ECEAE3] bg-white hover:border-slate-300'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#0F2537]">
                    {i + 1}. {sub.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {anchor?.description}
                  </p>
                </div>
                <span
                  className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                  style={{ backgroundColor: getScoreColor(score) }}
                >
                  {score}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden print-only space-y-4">
          {CRITERIA_DATA.map((c) => (
            <div key={c.id} className="print-break-inside-avoid">
              <h4 className="mb-1.5 text-xs font-bold uppercase text-[#0F2537]">
                {c.name} ({c.weightPercent}%)
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {c.subIndices.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate pr-2 text-slate-700">{sub.title}</span>
                    <span className="font-mono-num font-bold text-[#0F2537]">
                      {scores[sub.id] ?? 1}/5
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
