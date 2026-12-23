import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { FARM_CONDITION_OPTIONS, FARM_PRODUCT_PRESETS } from '../data/criteria';
import type { FarmCondition, RespondentProfile } from '../types/assessment';

interface ProfileStepProps {
  profile: RespondentProfile;
  onChange: (updated: RespondentProfile) => void;
  errors: Partial<Record<keyof RespondentProfile, string>>;
  onLoadDemo: () => void;
}

const PondVisual: React.FC<{ type: FarmCondition; active: boolean }> = ({ type, active }) => {
  const stroke = active ? '#0F2537' : '#64748B';
  const accent = active ? '#F97316' : '#94A3B8';

  if (type === 'tradisional') {
    return (
      <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
        <rect x="4" y="6" width="56" height="28" rx="8" fill={active ? '#FEF3C7' : '#F1F5F9'} />
        <path d="M12 24C16 21 20 21 24 24C28 27 32 27 36 24C40 21 44 21 48 24" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <path d="M46 18C48 13 51 11 54 11C53 15 51 18 46 18Z" fill={accent} />
      </svg>
    );
  }

  if (type === 'semi_intensif') {
    return (
      <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
        <rect x="4" y="6" width="56" height="28" rx="8" fill={active ? '#E0F2FE' : '#F1F5F9'} />
        <path d="M12 20C16 17 20 17 24 20C28 23 32 23 36 20C40 17 44 17 48 20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <path d="M16 27C20 25 24 25 28 27C32 29 36 29 40 27" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <circle cx="48" cy="15" r="4" stroke={accent} strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="56" height="28" rx="8" fill={active ? '#EEF2FF' : '#F1F5F9'} />
      <circle cx="22" cy="20" r="6" stroke={accent} strokeWidth="2" />
      <circle cx="42" cy="20" r="6" stroke={accent} strokeWidth="2" />
      <path d="M12 29H52" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <circle cx="22" cy="20" r="2" fill={stroke} />
      <circle cx="42" cy="20" r="2" fill={stroke} />
    </svg>
  );
};

export const ProfileStep: React.FC<ProfileStepProps> = ({
  profile,
  onChange,
  errors,
  onLoadDemo,
}) => {
  const updateField = <K extends keyof RespondentProfile>(
    key: K,
    value: RespondentProfile[K]
  ) => {
    onChange({ ...profile, [key]: value });
  };

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl bg-[#0F2537] p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-[#F97316]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-[#38BDF8]/20 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FDBA74]">
              Evaluasi Tambak Udang
            </p>
            <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Cek Tingkat Keberlanjutan Tambak Anda
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Jawab kondisi tambak secara jujur dalam 4 tahap singkat. Skor akhir dan visualisasi
              bola 3D akan muncul otomatis setelah selesai.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
            <svg
              viewBox="0 0 110 110"
              className="hidden h-24 w-24 shrink-0 sm:block"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="55" cy="55" r="34" fill="url(#heroOrb)" opacity="0.9" />
              <ellipse
                cx="55"
                cy="55"
                rx="48"
                ry="16"
                transform="rotate(-24 55 55)"
                stroke="#FDBA74"
                strokeWidth="1.5"
                opacity="0.7"
              />
              <ellipse
                cx="55"
                cy="55"
                rx="48"
                ry="16"
                transform="rotate(32 55 55)"
                stroke="#38BDF8"
                strokeWidth="1.5"
                opacity="0.6"
              />
              <circle cx="94" cy="37" r="4" fill="#FB923C" />
              <circle cx="20" cy="68" r="3.5" fill="#38BDF8" />
              <circle cx="55" cy="21" r="3" fill="#34D399" />
              <defs>
                <radialGradient id="heroOrb" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(42 40) rotate(50) scale(52)">
                  <stop stopColor="#38BDF8" />
                  <stop offset="0.55" stopColor="#2563EB" />
                  <stop offset="1" stopColor="#0F2537" />
                </radialGradient>
              </defs>
            </svg>

            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FDBA74]" />
              Coba Data Contoh
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E6E4DC] bg-white p-5 shadow-[0_2px_10px_rgba(15,37,55,0.03)] sm:p-8">
        <h2 className="font-display text-lg font-bold text-[#0F2537]">Data Responden &amp; Tambak</h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div id="field-namaLengkap">
            <label htmlFor="input-namaLengkap" className="mb-1.5 block text-sm font-semibold text-[#182230]">
              Nama Lengkap <span className="text-[#E11D48]">*</span>
            </label>
            <input
              id="input-namaLengkap"
              type="text"
              autoComplete="name"
              value={profile.namaLengkap}
              onChange={(e) => updateField('namaLengkap', e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className={`w-full rounded-xl border px-4 py-3 text-sm text-[#182230] placeholder:text-slate-400 transition-all focus:outline-none focus:ring-3 ${
                errors.namaLengkap
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-[#E2E0D8] bg-[#FAF9F6] focus:border-[#0F2537] focus:bg-white focus:ring-[#0F2537]/10'
              }`}
            />
            {errors.namaLengkap && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.namaLengkap}</p>
            )}
          </div>

          <div id="field-namaInstansi">
            <label htmlFor="input-namaInstansi" className="mb-1.5 block text-sm font-semibold text-[#182230]">
              Nama Instansi <span className="text-[#E11D48]">*</span>
            </label>
            <input
              id="input-namaInstansi"
              type="text"
              autoComplete="organization"
              value={profile.namaInstansi}
              onChange={(e) => updateField('namaInstansi', e.target.value)}
              placeholder="Contoh: Koperasi / Perusahaan / Pokdakan"
              className={`w-full rounded-xl border px-4 py-3 text-sm text-[#182230] placeholder:text-slate-400 transition-all focus:outline-none focus:ring-3 ${
                errors.namaInstansi
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-[#E2E0D8] bg-[#FAF9F6] focus:border-[#0F2537] focus:bg-white focus:ring-[#0F2537]/10'
              }`}
            />
            {errors.namaInstansi && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.namaInstansi}</p>
            )}
          </div>

          <div id="field-email" className="sm:col-span-2">
            <label htmlFor="input-email" className="mb-1.5 block text-sm font-semibold text-[#182230]">
              Email <span className="text-[#E11D48]">*</span>
            </label>
            <input
              id="input-email"
              type="email"
              autoComplete="email"
              value={profile.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="Contoh: nama@instansi.com"
              className={`w-full rounded-xl border px-4 py-3 text-sm text-[#182230] placeholder:text-slate-400 transition-all focus:outline-none focus:ring-3 ${
                errors.email
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-[#E2E0D8] bg-[#FAF9F6] focus:border-[#0F2537] focus:bg-white focus:ring-[#0F2537]/10'
              }`}
            />
            {errors.email ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                Laporan hasil evaluasi dalam bentuk PDF akan otomatis dikirim ke email ini.
              </p>
            )}
          </div>

          <div id="field-produkTambak" className="sm:col-span-2">
            <label htmlFor="input-produkTambak" className="mb-1.5 block text-sm font-semibold text-[#182230]">
              Produk Tambak <span className="text-[#E11D48]">*</span>
            </label>
            <div className="mb-2.5 flex flex-wrap gap-2">
              {FARM_PRODUCT_PRESETS.map((preset) => {
                const selected = profile.produkTambak === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateField('produkTambak', preset)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      selected
                        ? 'border-[#0F2537] bg-[#0F2537] text-white'
                        : 'border-[#E2E0D8] bg-white text-slate-600 hover:border-[#0F2537]/40 hover:text-[#0F2537]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="input-produkTambak"
              type="text"
              value={profile.produkTambak}
              onChange={(e) => updateField('produkTambak', e.target.value)}
              placeholder="Atau ketik komoditas tambak lainnya..."
              className={`w-full rounded-xl border px-4 py-3 text-sm text-[#182230] placeholder:text-slate-400 transition-all focus:outline-none focus:ring-3 ${
                errors.produkTambak
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-[#E2E0D8] bg-[#FAF9F6] focus:border-[#0F2537] focus:bg-white focus:ring-[#0F2537]/10'
              }`}
            />
            {errors.produkTambak && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.produkTambak}</p>
            )}
          </div>

          <div id="field-kondisiTambak" className="sm:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-[#182230]">
              Kondisi Tambak <span className="text-[#E11D48]">*</span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {FARM_CONDITION_OPTIONS.map((option) => {
                const selected = profile.kondisiTambak === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateField('kondisiTambak', option.value)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                      selected
                        ? 'border-[#0F2537] bg-[#FAF9F6] shadow-xs'
                        : errors.kondisiTambak
                          ? 'border-rose-300 bg-rose-50/20 hover:border-[#0F2537]/40'
                          : 'border-[#EAE8E1] bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <PondVisual type={option.value} active={selected} />
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                          selected
                            ? 'border-[#0F2537] bg-[#0F2537] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </div>
                    <span className="font-display mt-3 text-sm font-bold text-[#0F2537]">
                      {option.label}
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
            {errors.kondisiTambak && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.kondisiTambak}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="input-lokasiTambak" className="mb-1.5 block text-sm font-semibold text-[#182230]">
              Lokasi Tambak <span className="font-normal text-slate-400">(opsional)</span>
            </label>
            <input
              id="input-lokasiTambak"
              type="text"
              value={profile.lokasiTambak ?? ''}
              onChange={(e) => updateField('lokasiTambak', e.target.value)}
              placeholder="Contoh: Sidoarjo, Jawa Timur"
              className="w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 py-3 text-sm text-[#182230] placeholder:text-slate-400 transition-all focus:border-[#0F2537] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0F2537]/10"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
