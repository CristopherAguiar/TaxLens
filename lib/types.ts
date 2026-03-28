// ─── Core Tax Engine Types ────────────────────────────────────────────────────

export interface TaxCalculationInput {
  ncm: string;
  description: string;
  baseValue: number;
  state: string;
  municipality: string;
  sector: string;
  year: number;
  isService: boolean;
}

export interface TaxCredits {
  recoverable: number;
  nonRecoverable: number;
  total: number;
  inputCredits: number;
  employeeCredits: number;
}

export interface TaxBreakdown {
  cbs: number;
  cbsRate: number;
  ibsState: number;
  ibsStateRate: number;
  ibsMunicipal: number;
  ibsMunicipalRate: number;
  selectiveImposto: number;
  selectiveRate: number;
  totalTax: number;
  effectiveRate: number;
  netTax: number;
  credits: TaxCredits;
}

export interface TaxComparison {
  currentSystem: {
    pis: number;
    cofins: number;
    icms: number;
    iss: number;
    total: number;
    effectiveRate: number;
  };
  newSystem: {
    cbs: number;
    ibs: number;
    total: number;
    effectiveRate: number;
  };
  delta: number;
  deltaPercentage: number;
  isReduction: boolean;
}

export type InsightType = "warning" | "opportunity" | "info" | "critical";
export type InsightImpact = "high" | "medium" | "low";

export interface TaxInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  impact: InsightImpact;
  actionLabel?: string;
}

export interface TransitionPhase {
  year: number;
  phase: string;
  cbsRate: number;
  ibsRate: number;
  pisCofinsReduction: number;
  icmsIssReduction: number;
  isTestingPhase: boolean;
  label: string;
  description: string;
}

export interface TaxCalculationResult {
  id: string;
  createdAt: string;
  input: TaxCalculationInput;
  breakdown: TaxBreakdown;
  comparison: TaxComparison;
  insights: TaxInsight[];
  timeline: TransitionPhase[];
}

// ─── Dashboard & KPI Types ────────────────────────────────────────────────────

export interface KPIMetric {
  label: string;
  value: number;
  formatted: string;
  variation: number;
  variationLabel: string;
  trend: "up" | "down" | "stable";
  isPositiveWhenUp: boolean;
}

export interface DashboardData {
  kpis: {
    estimatedBurden: KPIMetric;
    averageRate: KPIMetric;
    recoverableCredits: KPIMetric;
  };
  recentSimulations: SimulationSummary[];
  monthlyTrend: MonthlyTrendPoint[];
}

export interface MonthlyTrendPoint {
  month: string;
  cbs: number;
  ibs: number;
  total: number;
}

// ─── Simulation History ───────────────────────────────────────────────────────

export interface SimulationSummary {
  id: string;
  createdAt: string;
  ncm: string;
  description: string;
  baseValue: number;
  totalTax: number;
  effectiveRate: number;
  state: string;
  hasCriticalInsight: boolean;
}

// ─── NCM Product ─────────────────────────────────────────────────────────────

export interface NCMProduct {
  ncm: string;
  description: string;
  category: string;
  isSelectiveSubject: boolean;
  estimatedSelectiveRate: number;
  sector: string;
}

// ─── User & Auth ──────────────────────────────────────────────────────────────

export type UserPlan = "free" | "profissional" | "enterprise";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  cnpj: string;
  company: string;
  plan: UserPlan;
  createdAt: string;
  simulationsCount: number;
  avatarUrl?: string;
}

// ─── AI Assistant ─────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  relatedSimulationId?: string;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface TaxEngineApiRequest {
  ncm: string;
  description: string;
  baseValue: number;
  state: string;
  municipality: string;
  sector: string;
  year?: number;
  isService?: boolean;
}
