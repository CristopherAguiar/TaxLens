import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { InsightImpact, InsightType, UserPlan } from "./types";

// ─── Tailwind Class Utility ───────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Number Formatting ────────────────────────────────────────────────────────

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercentage(value: number, decimals = 2): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(value);
}

// ─── Date Formatting ──────────────────────────────────────────────────────────

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateString));
}

export function formatDatetime(dateString: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

// ─── CNPJ Formatting ─────────────────────────────────────────────────────────

export function formatCNPJ(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, "");
  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );
}

export function maskCNPJ(value: string): string {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2")
    .slice(0, 18);
}

// ─── Insight Styling ─────────────────────────────────────────────────────────

export function getInsightStyles(type: InsightType) {
  const map = {
    critical: {
      bg: "bg-red-50",
      border: "border-red-200",
      icon: "text-red-600",
      badge: "bg-red-100 text-red-700",
      dot: "bg-red-500",
    },
    warning: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      icon: "text-amber-600",
      badge: "bg-amber-100 text-amber-700",
      dot: "bg-amber-500",
    },
    opportunity: {
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      icon: "text-emerald-600",
      badge: "bg-emerald-100 text-emerald-700",
      dot: "bg-emerald-500",
    },
    info: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      icon: "text-blue-600",
      badge: "bg-blue-100 text-blue-700",
      dot: "bg-blue-500",
    },
  };
  return map[type];
}

export function getImpactLabel(impact: InsightImpact): string {
  return { high: "Alto impacto", medium: "Médio impacto", low: "Baixo impacto" }[impact];
}

// ─── Plan Styling ─────────────────────────────────────────────────────────────

export function getPlanStyles(plan: UserPlan) {
  const map = {
    free: { label: "Gratuito", badge: "bg-slate-100 text-slate-600" },
    profissional: { label: "Profissional", badge: "bg-blue-100 text-blue-700" },
    enterprise: { label: "Enterprise", badge: "bg-emerald-100 text-emerald-700" },
  };
  return map[plan];
}

// ─── Brazilian States ─────────────────────────────────────────────────────────

export const BRAZILIAN_STATES = [
  { code: "AC", name: "Acre" },
  { code: "AL", name: "Alagoas" },
  { code: "AP", name: "Amapá" },
  { code: "AM", name: "Amazonas" },
  { code: "BA", name: "Bahia" },
  { code: "CE", name: "Ceará" },
  { code: "DF", name: "Distrito Federal" },
  { code: "ES", name: "Espírito Santo" },
  { code: "GO", name: "Goiás" },
  { code: "MA", name: "Maranhão" },
  { code: "MT", name: "Mato Grosso" },
  { code: "MS", name: "Mato Grosso do Sul" },
  { code: "MG", name: "Minas Gerais" },
  { code: "PA", name: "Pará" },
  { code: "PB", name: "Paraíba" },
  { code: "PR", name: "Paraná" },
  { code: "PE", name: "Pernambuco" },
  { code: "PI", name: "Piauí" },
  { code: "RJ", name: "Rio de Janeiro" },
  { code: "RN", name: "Rio Grande do Norte" },
  { code: "RS", name: "Rio Grande do Sul" },
  { code: "RO", name: "Rondônia" },
  { code: "RR", name: "Roraima" },
  { code: "SC", name: "Santa Catarina" },
  { code: "SP", name: "São Paulo" },
  { code: "SE", name: "Sergipe" },
  { code: "TO", name: "Tocantins" },
];

// ─── IBS Rates by State ───────────────────────────────────────────────────────

export const IBS_STATE_RATES: Record<string, number> = {
  AC: 12.0, AL: 14.5, AP: 11.5, AM: 13.0, BA: 17.0, CE: 15.5, DF: 16.0,
  ES: 14.0, GO: 15.0, MA: 13.5, MT: 14.0, MS: 14.0, MG: 16.0, PA: 13.0,
  PB: 14.0, PR: 15.5, PE: 15.5, PI: 13.0, RJ: 17.0, RN: 14.0, RS: 15.0,
  RO: 12.5, RR: 11.0, SC: 15.0, SP: 17.5, SE: 14.5, TO: 12.5,
};
