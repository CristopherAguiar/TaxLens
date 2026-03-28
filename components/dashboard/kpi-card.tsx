import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatCurrency, formatPercentage } from "@/lib/utils";
import type { KPIMetric } from "@/lib/types";

interface KPICardProps {
  metric: KPIMetric;
  format?: "currency" | "percentage" | "number";
  icon: React.ReactNode;
  colorScheme?: "default" | "emerald" | "amber" | "blue";
}

const colorSchemes = {
  default: { bg: "bg-slate-100", icon: "text-slate-600", value: "text-slate-900" },
  emerald: { bg: "bg-emerald-50", icon: "text-emerald-600", value: "text-emerald-900" },
  amber: { bg: "bg-amber-50", icon: "text-amber-600", value: "text-amber-900" },
  blue: { bg: "bg-blue-50", icon: "text-blue-700", value: "text-blue-900" },
};

export function KPICard({ metric, format = "currency", icon, colorScheme = "default" }: KPICardProps) {
  const colors = colorSchemes[colorScheme];
  const isPositive = metric.trend === "up" ? metric.isPositiveWhenUp : !metric.isPositiveWhenUp;

  const formattedValue =
    format === "currency"
      ? formatCurrency(metric.value)
      : format === "percentage"
      ? formatPercentage(metric.value)
      : metric.formatted;

  return (
    <Card className="hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 truncate">
              {metric.label}
            </p>
            <p
              className={cn(
                "mt-2 text-2xl font-bold tabular-nums tracking-tight",
                colors.value
              )}
            >
              {formattedValue}
            </p>

            {/* Variation indicator */}
            <div className="mt-2 flex items-center gap-1.5">
              {metric.trend === "up" ? (
                <TrendingUp
                  className={cn("h-3.5 w-3.5", isPositive ? "text-emerald-600" : "text-red-500")}
                  aria-hidden="true"
                />
              ) : metric.trend === "down" ? (
                <TrendingDown
                  className={cn("h-3.5 w-3.5", isPositive ? "text-emerald-600" : "text-red-500")}
                  aria-hidden="true"
                />
              ) : (
                <Minus className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span
                className={cn(
                  "text-xs font-semibold tabular-nums",
                  metric.trend === "stable"
                    ? "text-slate-400"
                    : isPositive
                    ? "text-emerald-600"
                    : "text-red-500"
                )}
              >
                {metric.variation > 0 ? "+" : ""}
                {metric.variation.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-400">{metric.variationLabel}</span>
            </div>
          </div>

          {/* Icon */}
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              colors.bg
            )}
            aria-hidden="true"
          >
            <span className={cn("h-5 w-5", colors.icon)}>{icon}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
