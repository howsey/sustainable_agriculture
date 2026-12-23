import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  Database,
  Download,
  Eye,
  HardDrive,
  Lock,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { CRITERIA_DATA } from '../data/criteria';
import {
  fetchAllAssessments,
  isFirebaseConfigured,
  removeAssessment,
} from '../services/firebase';
import type { AssessmentSubmission, FarmCondition, SustainabilityCategory } from '../types/assessment';
import {
  exportSubmissionsToCsv,
  formatFarmCondition,
  getCategoryForScore,
  getScoreColor,
} from '../utils/scoring';

interface AdminDashboardProps {
  onInspectSubmission: (submission: AssessmentSubmission) => void;
}

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN?.trim() || '1234';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onInspectSubmission }) => {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('asc_bap_admin_unlocked') === '1';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [submissions, setSubmissions] = useState<AssessmentSubmission[]>([]);
  const [dataSource, setDataSource] = useState<'database' | 'firebase' | 'local'>(
    isFirebaseConfigured ? 'firebase' : 'local'
  );
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [conditionFilter, setConditionFilter] = useState<FarmCondition | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<SustainabilityCategory | 'all'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setWarning(undefined);
    try {
      const res = await fetchAllAssessments();
      setSubmissions(res.submissions);
      setDataSource(res.source);
      setWarning(res.warning);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) {
      void loadData();
    }
  }, [unlocked]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      sessionStorage.setItem('asc_bap_admin_unlocked', '1');
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN salah. Silakan coba lagi.');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((item) => {
      if (conditionFilter !== 'all' && item.profile.kondisiTambak !== conditionFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && item.result.categoryInfo.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.profile.namaLengkap.toLowerCase().includes(q) ||
        (item.profile.email ?? '').toLowerCase().includes(q) ||
        item.profile.namaInstansi.toLowerCase().includes(q) ||
        item.profile.produkTambak.toLowerCase().includes(q) ||
        (item.profile.lokasiTambak ?? '').toLowerCase().includes(q)
      );
    });
  }, [submissions, search, conditionFilter, categoryFilter]);

  const stats = useMemo(() => {
    const total = filtered.length;
    if (total === 0) {
      return {
        total: 0,
        avgComposite: 0,
        avgByCriterion: CRITERIA_DATA.map((c) => ({ ...c, avg: 0 })),
      };
    }

    const avgComposite =
      filtered.reduce((acc, s) => acc + s.result.compositeScore, 0) / total;

    const avgByCriterion = CRITERIA_DATA.map((c) => {
      const sum = filtered.reduce((acc, s) => {
        const found = s.result.criteriaResults.find((r) => r.criterionId === c.id);
        return acc + (found?.average ?? 0);
      }, 0);
      return { ...c, avg: sum / total };
    });

    return { total, avgComposite, avgByCriterion };
  }, [filtered]);

  const handleExportCsv = () => {
    const csv = exportSubmissionsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-tambak-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (submission: AssessmentSubmission) => {
    if (!window.confirm(`Hapus data "${submission.profile.namaLengkap}"?`)) return;
    setDeletingId(submission.id);
    try {
      await removeAssessment(submission);
      setSubmissions((prev) => prev.filter((item) => item.id !== submission.id));
    } finally {
      setDeletingId(null);
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-sm py-10">
        <form
          onSubmit={handleUnlock}
          className="rounded-3xl border border-[#E6E4DC] bg-white p-7 shadow-xs"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2537] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-center text-lg font-bold text-[#0F2537]">
            Masuk Halaman Admin
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Lihat rekap responden dan unduh data CSV.
          </p>

          <div className="mt-5">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError('');
              }}
              placeholder="Masukkan PIN"
              className="font-mono-num w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 py-3 text-center text-base tracking-widest text-[#0F2537] focus:border-[#0F2537] focus:bg-white focus:outline-none"
            />
            {pinError && <p className="mt-1.5 text-center text-xs text-rose-600">{pinError}</p>}
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-[#0F2537] py-3 text-sm font-bold text-white transition-colors hover:bg-[#193852]"
          >
            Buka Rekap
          </button>
        </form>
      </div>
    );
  }

  const avgCat = stats.total > 0 ? getCategoryForScore(stats.avgComposite) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F2537]">Rekap Responden</h1>
          <div className="mt-1">
            {dataSource === 'database' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <Database className="h-3.5 w-3.5" />
                Database PostgreSQL Terhubung
              </span>
            ) : dataSource === 'firebase' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <Cloud className="h-3.5 w-3.5" />
                Firebase Terhubung
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <HardDrive className="h-3.5 w-3.5" />
                Mode Lokal (jalankan Docker / backend atau isi Firebase)
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-[#FAF9F6] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Segarkan
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2537] px-4 py-2 text-xs font-semibold text-white hover:bg-[#193852] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      {warning && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{warning}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)]">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            Total Responden
            <Users className="h-4 w-4 text-[#0F2537]" />
          </div>
          <div className="font-display mt-2 text-3xl font-extrabold text-[#0F2537]">
            {stats.total}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)]">
          <div className="text-xs font-semibold text-slate-500">Rata-rata Skor</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold text-[#0F2537]">
              {stats.total > 0 ? stats.avgComposite.toFixed(2) : '-'}
            </span>
            {avgCat && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: avgCat.color }}
              >
                {avgCat.category}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)]">
          <div className="mb-2 text-xs font-semibold text-slate-500">Rata-rata 4 Aspek</div>
          <div className="grid grid-cols-4 gap-2 text-center">
            {stats.avgByCriterion.map((c) => (
              <div key={c.id} className="rounded-xl bg-[#FAF9F6] py-1.5">
                <div className="mx-auto h-2 w-2 rounded-full" style={{ backgroundColor: c.accentColor }} />
                <div className="font-mono-num mt-1 text-xs font-bold text-[#0F2537]">
                  {stats.total > 0 ? c.avg.toFixed(1) : '-'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#E6E4DC] bg-white p-3.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, instansi, atau produk..."
            className="w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs text-[#0F2537] focus:border-[#0F2537] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value as FarmCondition | 'all')}
          className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#0F2537] focus:outline-none"
        >
          <option value="all">Semua Kondisi</option>
          <option value="tradisional">Tradisional</option>
          <option value="semi_intensif">Semi Intensif</option>
          <option value="intensif">Intensif</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as SustainabilityCategory | 'all')}
          className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#0F2537] focus:outline-none"
        >
          <option value="all">Semua Kategori</option>
          <option value="Excellent">Excellent</option>
          <option value="Good">Good</option>
          <option value="Moderate">Moderate</option>
          <option value="Poor">Poor</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E6E4DC] bg-white shadow-[0_2px_10px_rgba(15,37,55,0.03)]">
        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">Belum ada data responden.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAE8E1] bg-[#FAF9F6] text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Responden</th>
                  <th className="px-4 py-3 font-semibold">Tambak</th>
                  <th className="px-4 py-3 text-right font-semibold">Skor</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F2EC]">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF9F6]/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0F2537]">{item.profile.namaLengkap}</div>
                      <div className="text-[11px] text-slate-500">{item.profile.namaInstansi}</div>
                      {item.profile.email && (
                        <div className="text-[11px] text-slate-400">{item.profile.email}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-700">{item.profile.produkTambak}</div>
                      <span className="mt-0.5 inline-block rounded-full bg-[#F3F2EC] px-2 py-0.5 text-[10px] font-semibold text-[#0F2537]">
                        {formatFarmCondition(item.profile.kondisiTambak)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className="font-mono-num inline-block rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                        style={{ backgroundColor: getScoreColor(item.result.compositeScore) }}
                      >
                        {item.result.compositeScore.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onInspectSubmission(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F2537] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#193852]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Bola 3D
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDelete(item)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                          aria-label="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
