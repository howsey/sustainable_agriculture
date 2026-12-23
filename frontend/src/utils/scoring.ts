import { ALL_SUB_INDICES, CRITERIA_DATA } from '../data/criteria';
import type {
  AssessmentSubmission,
  CategoryInfo,
  CriterionScoreResult,
  FarmCondition,
  RespondentProfile,
  ScoreValue,
  ScoringResult,
} from '../types/assessment';

export const CATEGORY_TABLE: CategoryInfo[] = [
  {
    category: 'Critical',
    meaning: 'Not Sustainable',
    indonesianMeaning: 'Kritis (Tidak Berkelanjutan)',
    rangeLabel: '1.0 – 1.4',
    color: '#E11D48',
    glowColor: 'rgba(225, 29, 72, 0.55)',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
    borderClass: 'border-rose-200',
  },
  {
    category: 'Poor',
    meaning: 'Low Sustainability',
    indonesianMeaning: 'Rendah (Kurang Berkelanjutan)',
    rangeLabel: '1.5 – 2.4',
    color: '#EA580C',
    glowColor: 'rgba(234, 88, 12, 0.55)',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-200',
  },
  {
    category: 'Moderate',
    meaning: 'Moderately sustainable',
    indonesianMeaning: 'Cukup Berkelanjutan',
    rangeLabel: '2.5 – 3.4',
    color: '#D97706',
    glowColor: 'rgba(217, 119, 6, 0.55)',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
  },
  {
    category: 'Good',
    meaning: 'Sustainable',
    indonesianMeaning: 'Baik (Berkelanjutan)',
    rangeLabel: '3.5 – 4.4',
    color: '#0284C7',
    glowColor: 'rgba(2, 132, 199, 0.55)',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-200',
  },
  {
    category: 'Excellent',
    meaning: 'Highly sustainable',
    indonesianMeaning: 'Unggul (Sangat Berkelanjutan)',
    rangeLabel: '4.5 – 5.0',
    color: '#059669',
    glowColor: 'rgba(5, 150, 105, 0.58)',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
  },
];

export function getScoreColor(score: number): string {
  if (score < 1.5) return '#E11D48';
  if (score < 2.5) return '#EA580C';
  if (score < 3.5) return '#D97706';
  if (score < 4.5) return '#0284C7';
  return '#059669';
}

export function getCategoryForScore(score: number): CategoryInfo {
  const rounded = Math.round(score * 10) / 10;
  if (rounded <= 1.4) return CATEGORY_TABLE[0];
  if (rounded <= 2.4) return CATEGORY_TABLE[1];
  if (rounded <= 3.4) return CATEGORY_TABLE[2];
  if (rounded <= 4.4) return CATEGORY_TABLE[3];
  return CATEGORY_TABLE[4];
}

export function formatFarmCondition(condition: FarmCondition | ''): string {
  switch (condition) {
    case 'tradisional':
      return 'Tradisional';
    case 'semi_intensif':
      return 'Semi Intensif';
    case 'intensif':
      return 'Intensif';
    default:
      return '-';
  }
}

export function calculateScoring(scores: Record<string, ScoreValue>): ScoringResult {
  const criteriaResults: CriterionScoreResult[] = CRITERIA_DATA.map((criterion) => {
    const subIndexScores: Record<string, ScoreValue> = {};
    let sum = 0;

    for (const sub of criterion.subIndices) {
      const val = scores[sub.id] ?? 1;
      subIndexScores[sub.id] = val;
      sum += val;
    }

    const average = sum / criterion.subIndices.length;
    const contribution = average * criterion.weight;

    return {
      criterionId: criterion.id,
      name: criterion.name,
      shortName: criterion.shortName,
      weight: criterion.weight,
      weightPercent: criterion.weightPercent,
      accentColor: criterion.accentColor,
      subIndexScores,
      average,
      contribution,
    };
  });

  const compositeScore = criteriaResults.reduce((acc, item) => acc + item.contribution, 0);
  const roundedComposite = Math.round(compositeScore * 10) / 10;
  const categoryInfo = getCategoryForScore(compositeScore);

  const allScored = ALL_SUB_INDICES.map((sub) => ({
    id: sub.id,
    title: sub.title,
    criterionId: sub.criterionId,
    score: scores[sub.id] ?? 1,
  }));

  const strengths = [...allScored]
    .filter((s) => s.score >= 4)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const priorities = [...allScored]
    .filter((s) => s.score <= 3)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);

  return {
    criteriaResults,
    compositeScore,
    roundedComposite,
    categoryInfo,
    strengths,
    priorities,
  };
}

export function buildDemoAssessment(): {
  profile: RespondentProfile;
  scores: Record<string, ScoreValue>;
} {
  return {
    profile: {
      namaLengkap: 'Budi Santoso',
      email: 'budi.santoso@contoh.id',
      namaInstansi: 'Koperasi Tambak Lestari Pesisir',
      produkTambak: 'Udang Vaname',
      kondisiTambak: 'semi_intensif',
      lokasiTambak: 'Sidoarjo, Jawa Timur',
    },
    scores: {
      E1: 4,
      E2: 4,
      E3: 3,
      E4: 4,
      E5: 5,
      E6: 4,
      E7: 3,
      E8: 4,
      S1: 5,
      S2: 4,
      S3: 4,
      S4: 3,
      EF1: 4,
      EF2: 4,
      EF3: 3,
      EF4: 4,
      EF5: 4,
      EF6: 3,
      PR1: 5,
      PR2: 4,
      PR3: 3,
      PR4: 4,
      PR5: 3,
    },
  };
}

export function exportSubmissionsToCsv(submissions: AssessmentSubmission[]): string {
  const subIds = ALL_SUB_INDICES.map((s) => s.id);
  const headers = [
    'ID',
    'Waktu Submit',
    'Nama Lengkap',
    'Email',
    'Nama Instansi',
    'Produk Tambak',
    'Kondisi Tambak',
    'Lokasi Tambak',
    'Composite Score',
    'Category',
    'Lingkungan Avg (40%)',
    'Sosial Avg (20%)',
    'Ekonomi Avg (20%)',
    'Kebijakan Avg (20%)',
    ...subIds,
  ];

  const escapeCsv = (value: string | number | undefined) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = submissions.map((item) => {
    const getAvg = (id: string) =>
      item.result.criteriaResults.find((c) => c.criterionId === id)?.average.toFixed(2) ?? '';

    return [
      item.id,
      new Date(item.createdAt).toLocaleString('id-ID'),
      item.profile.namaLengkap,
      item.profile.email ?? '',
      item.profile.namaInstansi,
      item.profile.produkTambak,
      formatFarmCondition(item.profile.kondisiTambak),
      item.profile.lokasiTambak ?? '',
      item.result.compositeScore.toFixed(2),
      item.result.categoryInfo.category,
      getAvg('environmental'),
      getAvg('social'),
      getAvg('economic'),
      getAvg('policy'),
      ...subIds.map((id) => item.scores[id] ?? ''),
    ]
      .map(escapeCsv)
      .join(',');
  });

  return '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
}
