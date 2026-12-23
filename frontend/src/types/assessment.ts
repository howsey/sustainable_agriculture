export type FarmCondition = 'tradisional' | 'semi_intensif' | 'intensif';

export type CriterionId = 'environmental' | 'social' | 'economic' | 'policy';

export type ScoreValue = 1 | 2 | 3 | 4 | 5;

export interface RespondentProfile {
  namaLengkap: string;
  email: string;
  namaInstansi: string;
  produkTambak: string;
  kondisiTambak: FarmCondition | '';
  lokasiTambak?: string;
}

export interface AnchorPoint {
  score: ScoreValue;
  description: string;
}

export interface SubIndexDefinition {
  id: string; // e.g. 'E1', 'S2', 'EF3', 'PR5'
  criterionId: CriterionId;
  title: string;
  reference?: string; // e.g. 'ASC 2.1, 2.2, 2.4'
  anchors: AnchorPoint[];
}

export interface CriterionDefinition {
  id: CriterionId;
  name: string;
  shortName: string;
  indonesianSubtitle: string;
  weight: number; // 0.4, 0.2, 0.2, 0.2
  weightPercent: number; // 40, 20, 20, 20
  subIndexWeightLabel: string; // '5%', '3.3%', '4%'
  accentColor: string; // Hex color for 3D sphere & UI
  accentSoft: string;
  subIndices: SubIndexDefinition[];
}

export type SustainabilityCategory =
  | 'Critical'
  | 'Poor'
  | 'Moderate'
  | 'Good'
  | 'Excellent';

export interface CategoryInfo {
  category: SustainabilityCategory;
  meaning: string;
  indonesianMeaning: string;
  rangeLabel: string;
  color: string;
  glowColor: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export interface CriterionScoreResult {
  criterionId: CriterionId;
  name: string;
  shortName: string;
  weight: number;
  weightPercent: number;
  accentColor: string;
  subIndexScores: Record<string, ScoreValue>;
  average: number;
  contribution: number;
}

export interface ScoringResult {
  criteriaResults: CriterionScoreResult[];
  compositeScore: number; // Exact weighted sum 1.0 - 5.0
  roundedComposite: number; // Rounded to 1 decimal for category mapping
  categoryInfo: CategoryInfo;
  strengths: { id: string; title: string; score: ScoreValue; criterionId: CriterionId }[];
  priorities: { id: string; title: string; score: ScoreValue; criterionId: CriterionId }[];
}

export interface EmailDeliveryInfo {
  sent: boolean;
  to: string;
  message: string;
  reason?: 'not_configured' | 'invalid_email' | 'smtp_error' | 'offline';
}

export interface AssessmentSubmission {
  id: string;
  createdAt: string; // ISO string
  storageMode: 'database' | 'firebase' | 'local';
  profile: RespondentProfile;
  scores: Record<string, ScoreValue>;
  result: ScoringResult;
  emailDelivery?: EmailDeliveryInfo;
}

export interface GlossaryEntry {
  term: string;
  aliases?: string[];
  category: 'Standards & Organization' | 'Assessments & Social Terms' | 'Production & Feed' | 'Water & Treatment';
  meaning: string;
  indonesianHint: string;
}
