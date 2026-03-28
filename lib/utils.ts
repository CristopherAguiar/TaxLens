import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Formatting ───────────────────────────────
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatPercentage(value: number, decimals = 2): string {
  return `${value.toFixed(decimals).replace(".", ",")}%`;
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function formatDatetime(date: string | Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function formatCNPJ(value: string): string {
  return value
    .replace(/\D/g, "")
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function maskCNPJ(value: string): string {
  return value
    .replace(/\D/g, "")
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

// ─── State / Brazil data ──────────────────────
export const BRAZILIAN_STATES = [
  { code: "AC", name: "Acre" }, { code: "AL", name: "Alagoas" }, { code: "AP", name: "Amapá" },
  { code: "AM", name: "Amazonas" }, { code: "BA", name: "Bahia" }, { code: "CE", name: "Ceará" },
  { code: "DF", name: "Distrito Federal" }, { code: "ES", name: "Espírito Santo" },
  { code: "GO", name: "Goiás" }, { code: "MA", name: "Maranhão" }, { code: "MT", name: "Mato Grosso" },
  { code: "MS", name: "Mato Grosso do Sul" }, { code: "MG", name: "Minas Gerais" },
  { code: "PA", name: "Pará" }, { code: "PB", name: "Paraíba" }, { code: "PR", name: "Paraná" },
  { code: "PE", name: "Pernambuco" }, { code: "PI", name: "Piauí" },
  { code: "RJ", name: "Rio de Janeiro" }, { code: "RN", name: "Rio Grande do Norte" },
  { code: "RS", name: "Rio Grande do Sul" }, { code: "RO", name: "Rondônia" },
  { code: "RR", name: "Roraima" }, { code: "SC", name: "Santa Catarina" },
  { code: "SP", name: "São Paulo" }, { code: "SE", name: "Sergipe" }, { code: "TO", name: "Tocantins" },
];

// ─── Tax Data ─────────────────────────────────
export const IBS_STATE_RATES: Record<string, number> = {
  AC: 12.5, AL: 14.0, AP: 12.5, AM: 16.0, BA: 17.0, CE: 16.0, DF: 17.0,
  ES: 17.0, GO: 17.0, MA: 14.0, MT: 17.0, MS: 17.0, MG: 18.0, PA: 15.0,
  PB: 16.0, PR: 16.0, PE: 18.0, PI: 14.0, RJ: 17.0, RN: 16.0, RS: 17.0,
  RO: 14.0, RR: 12.0, SC: 17.0, SP: 17.5, SE: 17.0, TO: 14.0,
};

// ─── Insight helpers ──────────────────────────
type InsightType = "critical" | "warning" | "opportunity" | "info";

export function getInsightStyles(type: InsightType): {
  bg: string;
  border: string;
  text: string;
  icon: string;
  badge: string;
} {
  const map: Record<InsightType, ReturnType<typeof getInsightStyles>> = {
    critical: {
      bg: "bg-red-50 dark:bg-red-950/20",
      border: "border-red-200 dark:border-red-900",
      text: "text-red-700 dark:text-red-400",
      icon: "text-red-500",
      badge: "bg-red-100 text-red-700",
    },
    warning: {
      bg: "bg-amber-50 dark:bg-amber-950/20",
      border: "border-amber-200 dark:border-amber-900",
      text: "text-amber-700 dark:text-amber-400",
      icon: "text-amber-500",
      badge: "bg-amber-100 text-amber-700",
    },
    opportunity: {
      bg: "bg-green-50 dark:bg-green-950/20",
      border: "border-green-200 dark:border-green-900",
      text: "text-green-700 dark:text-green-400",
      icon: "text-green-500",
      badge: "bg-green-100 text-green-700",
    },
    info: {
      bg: "bg-blue-50 dark:bg-blue-950/20",
      border: "border-blue-200 dark:border-blue-900",
      text: "text-blue-700 dark:text-blue-400",
      icon: "text-blue-500",
      badge: "bg-blue-100 text-blue-700",
    },
  };
  return map[type] ?? map.info;
}

export function getImpactLabel(delta: number | string): string {
  const d = typeof delta === "string" ? parseFloat(delta) : delta;
  if (d > 0.05) return "Aumento significativo";
  if (d > 0.02) return "Aumento moderado";
  if (d > 0) return "Leve aumento";
  if (d === 0) return "Neutro";
  if (d > -0.02) return "Leve redução";
  if (d > -0.05) return "Redução moderada";
  return "Redução significativa";
}
