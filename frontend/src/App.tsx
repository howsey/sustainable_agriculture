import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CriterionStep } from './components/CriterionStep';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { ProfileStep } from './components/ProfileStep';
import { ResultsView } from './components/ResultsView';
import { StepIndicator, type StepMeta } from './components/StepIndicator';
import { CRITERIA_DATA, TOTAL_QUESTIONS } from './data/criteria';
import { saveAssessment } from './services/firebase';
import type {
  AssessmentSubmission,
  RespondentProfile,
  ScoreValue,
} from './types/assessment';
import { buildDemoAssessment, calculateScoring } from './utils/scoring';

const DRAFT_STORAGE_KEY = 'asc_bap_draft_v2';

const EMPTY_PROFILE: RespondentProfile = {
  namaLengkap: '',
  email: '',
  namaInstansi: '',
  produkTambak: '',
  kondisiTambak: '',
  lokasiTambak: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AppMode = 'form' | 'result' | 'admin';

interface SavedDraft {
  profile: RespondentProfile;
  scores: Record<string, ScoreValue>;
  currentStep: number;
}

function loadDraft(): SavedDraft {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { profile: EMPTY_PROFILE, scores: {}, currentStep: 0 };
    const parsed = JSON.parse(raw) as Partial<SavedDraft>;
    return {
      profile: { ...EMPTY_PROFILE, ...(parsed.profile ?? {}) },
      scores: parsed.scores ?? {},
      currentStep:
        typeof parsed.currentStep === 'number' && parsed.currentStep >= 0 && parsed.currentStep <= 4
          ? parsed.currentStep
          : 0,
    };
  } catch {
    return { profile: EMPTY_PROFILE, scores: {}, currentStep: 0 };
  }
}

export function App() {
  const initialDraft = useMemo(() => loadDraft(), []);

  const [mode, setMode] = useState<AppMode>('form');
  const [currentStep, setCurrentStep] = useState<number>(initialDraft.currentStep);
  const [profile, setProfile] = useState<RespondentProfile>(initialDraft.profile);
  const [scores, setScores] = useState<Record<string, ScoreValue>>(initialDraft.scores);

  const [profileErrors, setProfileErrors] = useState<
    Partial<Record<keyof RespondentProfile, string>>
  >({});
  const [missingQuestionIds, setMissingQuestionIds] = useState<Set<string>>(new Set());
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState<AssessmentSubmission | null>(null);
  const [resultWarning, setResultWarning] = useState<string | undefined>();
  const [cameFromAdmin, setCameFromAdmin] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: SavedDraft = { profile, scores, currentStep };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, scores, currentStep]);

  const profileRequiredCount = useMemo(() => {
    let n = 0;
    if (profile.namaLengkap.trim()) n++;
    if (EMAIL_REGEX.test(profile.email.trim())) n++;
    if (profile.namaInstansi.trim()) n++;
    if (profile.produkTambak.trim()) n++;
    if (profile.kondisiTambak) n++;
    return n;
  }, [profile]);

  const stepsMeta: StepMeta[] = useMemo(() => {
    const profileStep: StepMeta = {
      index: 0,
      shortLabel: 'Profil',
      fullLabel: 'Profil Tambak',
      accentColor: '#F97316',
      answeredCount: profileRequiredCount,
      totalCount: 5,
      isComplete: profileRequiredCount === 5,
    };

    const criteriaSteps: StepMeta[] = CRITERIA_DATA.map((c, idx) => {
      const answered = c.subIndices.filter((s) => scores[s.id] !== undefined).length;
      return {
        index: idx + 1,
        shortLabel: c.shortName,
        fullLabel: `Aspek ${c.name}`,
        accentColor: c.accentColor,
        answeredCount: answered,
        totalCount: c.subIndices.length,
        isComplete: answered === c.subIndices.length,
      };
    });

    return [profileStep, ...criteriaSteps];
  }, [profileRequiredCount, scores]);

  const totalAnsweredQuestions = Object.keys(scores).length;

  const validateProfile = (): boolean => {
    const errs: Partial<Record<keyof RespondentProfile, string>> = {};
    if (!profile.namaLengkap.trim()) errs.namaLengkap = 'Nama lengkap wajib diisi.';
    if (!profile.namaInstansi.trim()) errs.namaInstansi = 'Nama instansi wajib diisi.';
    if (!profile.email.trim()) {
      errs.email = 'Email wajib diisi agar laporan PDF dapat dikirim.';
    } else if (!EMAIL_REGEX.test(profile.email.trim())) {
      errs.email = 'Format email tidak valid (contoh: nama@instansi.com).';
    }
    if (!profile.produkTambak.trim()) errs.produkTambak = 'Produk tambak wajib diisi.';
    if (!profile.kondisiTambak) errs.kondisiTambak = 'Pilih salah satu kondisi tambak.';

    setProfileErrors(errs);
    const firstErrKey = Object.keys(errs)[0];
    if (firstErrKey) {
      setBannerError('Lengkapi data profil yang masih kosong terlebih dahulu.');
      document
        .getElementById(`field-${firstErrKey}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    setBannerError(null);
    return true;
  };

  const validateCriterionStep = (criterionIdx: number): boolean => {
    const criterion = CRITERIA_DATA[criterionIdx];
    const missing = criterion.subIndices
      .filter((s) => scores[s.id] === undefined)
      .map((s) => s.id);

    if (missing.length > 0) {
      setMissingQuestionIds(new Set(missing));
      setBannerError(`Masih ada ${missing.length} pertanyaan yang belum dipilih.`);
      document
        .getElementById(`question-${missing[0]}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    setMissingQuestionIds(new Set());
    setBannerError(null);
    return true;
  };

  const handleScoreChange = (subIndexId: string, score: ScoreValue) => {
    setScores((prev) => ({ ...prev, [subIndexId]: score }));
    if (missingQuestionIds.has(subIndexId)) {
      const next = new Set(missingQuestionIds);
      next.delete(subIndexId);
      setMissingQuestionIds(next);
      if (next.size === 0) setBannerError(null);
    }
  };

  const handleProfileChange = (updated: RespondentProfile) => {
    setProfile(updated);
    setProfileErrors((prev) => {
      const next = { ...prev };
      if (updated.namaLengkap.trim()) delete next.namaLengkap;
      if (EMAIL_REGEX.test(updated.email.trim())) delete next.email;
      if (updated.namaInstansi.trim()) delete next.namaInstansi;
      if (updated.produkTambak.trim()) delete next.produkTambak;
      if (updated.kondisiTambak) delete next.kondisiTambak;
      return next;
    });
    setBannerError(null);
  };

  const goToStep = (target: number) => {
    setBannerError(null);
    setMissingQuestionIds(new Set());
    setCurrentStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (currentStep === 0) {
      if (!validateProfile()) return;
      goToStep(1);
      return;
    }

    const criterionIdx = currentStep - 1;
    if (!validateCriterionStep(criterionIdx)) return;

    if (currentStep < 4) {
      goToStep(currentStep + 1);
    } else {
      void handleSubmitAssessment();
    }
  };

  const handleSubmitAssessment = async () => {
    if (!validateProfile()) {
      setCurrentStep(0);
      return;
    }

    for (let i = 0; i < CRITERIA_DATA.length; i++) {
      const criterion = CRITERIA_DATA[i];
      const missing = criterion.subIndices.filter((s) => scores[s.id] === undefined);
      if (missing.length > 0) {
        setCurrentStep(i + 1);
        setMissingQuestionIds(new Set(missing.map((m) => m.id)));
        setBannerError(
          `Lengkapi ${missing.length} pertanyaan di Aspek ${criterion.name} sebelum melihat hasil.`
        );
        setTimeout(() => {
          document
            .getElementById(`question-${missing[0].id}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
        return;
      }
    }

    setSubmitting(true);
    setBannerError(null);
    try {
      const scoringResult = calculateScoring(scores);
      const { submission, warning } = await saveAssessment(profile, scores, scoringResult);
      setActiveSubmission(submission);
      setResultWarning(warning);
      setCameFromAdmin(false);
      setMode('result');
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNew = () => {
    setProfile(EMPTY_PROFILE);
    setScores({});
    setCurrentStep(0);
    setProfileErrors({});
    setMissingQuestionIds(new Set());
    setBannerError(null);
    setActiveSubmission(null);
    setResultWarning(undefined);
    setCameFromAdmin(false);
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setMode('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadDemo = () => {
    const demo = buildDemoAssessment();
    setProfile(demo.profile);
    setScores(demo.scores);
    setProfileErrors({});
    setMissingQuestionIds(new Set());
    setBannerError(null);
  };

  const handleResetDraft = () => {
    if (!window.confirm('Reset seluruh isian form?')) return;
    handleStartNew();
  };

  const activeCriterion = currentStep >= 1 ? CRITERIA_DATA[currentStep - 1] : null;
  const activeAccent = stepsMeta[currentStep]?.accentColor ?? '#0F2537';

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#182230]">
      <header className="sticky top-0 z-30 border-b border-[#E6E4DC] bg-[#F7F6F2]/90 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMode('form')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2537] text-white shadow-xs">
              <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-[#F97316] via-[#38BDF8] to-[#34D399]" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-[#0F2537]">
              AquaScore
            </span>
          </button>

          <div className="flex items-center gap-2">
            <nav className="flex items-center rounded-xl bg-[#EAE7DE] p-1">
              <button
                type="button"
                onClick={() => setMode(activeSubmission && mode === 'result' ? 'result' : 'form')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'form' || mode === 'result'
                    ? 'bg-white text-[#0F2537] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F2537]'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Form
              </button>
              <button
                type="button"
                onClick={() => setMode('admin')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'admin'
                    ? 'bg-white text-[#0F2537] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F2537]'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Admin
              </button>
            </nav>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E2E0D8] bg-white text-slate-600 transition-colors hover:border-[#0F2537]/40 hover:text-[#0F2537]"
              title="Kamus Istilah"
              aria-label="Buka kamus istilah"
            >
              <BookOpen className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 pb-28 sm:px-6 sm:py-8">
        {mode === 'form' && (
          <div className="space-y-5">
            <StepIndicator
              steps={stepsMeta}
              currentStep={currentStep}
              onSelectStep={goToStep}
            />

            {bannerError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>{bannerError}</span>
              </div>
            )}

            {currentStep === 0 ? (
              <ProfileStep
                profile={profile}
                onChange={handleProfileChange}
                errors={profileErrors}
                onLoadDemo={handleLoadDemo}
              />
            ) : activeCriterion ? (
              <CriterionStep
                criterion={activeCriterion}
                scores={scores}
                onScoreChange={handleScoreChange}
                missingIds={missingQuestionIds}
              />
            ) : null}

            {(totalAnsweredQuestions > 0 || profileRequiredCount > 0) && (
              <div className="flex justify-end px-1">
                <button
                  type="button"
                  onClick={handleResetDraft}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 transition-colors hover:text-rose-600"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset isian
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'result' && activeSubmission && (
          <ResultsView
            submission={activeSubmission}
            warningMessage={resultWarning}
            onStartNew={handleStartNew}
            onBackToAdmin={cameFromAdmin ? () => setMode('admin') : undefined}
          />
        )}

        {mode === 'admin' && (
          <AdminDashboard
            onInspectSubmission={(sub) => {
              setActiveSubmission(sub);
              setResultWarning(undefined);
              setCameFromAdmin(true);
              setMode('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {mode === 'form' && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E6E4DC] bg-white/95 backdrop-blur-md no-print">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => (currentStep > 0 ? goToStep(currentStep - 1) : undefined)}
              disabled={currentStep === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E0D8] bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-[#FAF9F6] disabled:pointer-events-none disabled:opacity-35 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>

            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              {totalAnsweredQuestions} dari {TOTAL_QUESTIONS} pertanyaan terisi
            </span>

            <button
              type="button"
              disabled={submitting}
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60 sm:px-6 sm:text-sm"
              style={{
                background:
                  currentStep === 4
                    ? 'linear-gradient(135deg, #0F2537 0%, #2563EB 60%, #F97316 100%)'
                    : activeAccent,
              }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menghitung...
                </>
              ) : currentStep === 4 ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  Lihat Hasil &amp; Bola 3D
                </>
              ) : (
                <>
                  Lanjut
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}

export default App;
