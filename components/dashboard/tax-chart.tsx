"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import type { TransicaoPoint } from "@/lib/types";

const fallbackData = [
  { month: "Jan/26", cbs: 0, ibs: 0, total: 27400 },
  { month: "Fev/26", cbs: 0, ibs: 0, total: 28100 },
  { month: "Mar/26", cbs: 900, ibs: 100, total: 28900 },
  { month: "Abr/26", cbs: 900, ibs: 100, total: 29500 },
  { month: "Mai/26", cbs: 900, ibs: 100, total: 30200 },
  { month: "Jun/26", cbs: 900, ibs: 100, total: 31000 },
];

interface TaxTrendChartProps {
  data?: TransicaoPoint[];
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl p-3 shadow-card-lg" style={{ background: "rgba(15,15,15,0.85)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <p className="mb-2 text-xs font-semibold text-gray-200">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-gray-400">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            {entry.name}
          </span>
          <span className="font-semibold tabular-nums text-white">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
              maximumFractionDigits: 0,
            }).format(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export function TaxTrendChart({ data }: TaxTrendChartProps) {
  const chartData = data && data.length > 0
    ? data.map((point) => ({
        ano: point.ano,
        cbs: point.cbs,
        ibs: point.ibs,
        total: point.total,
      }))
    : fallbackData;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução da Carga Tributária</CardTitle>
        <CardDescription>
          Impacto projetado do CBS e IBS sobre suas operações
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div role="img" aria-label="Gráfico de área mostrando evolução da carga tributária de CBS, IBS e total">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="cbsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#b0b0b0" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#b0b0b0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ibsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#808080" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#808080" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c8c8c8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#c8c8c8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey={data && data.length > 0 ? "ano" : "month"}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={data && data.length > 0 ? (v) => String(v) : undefined}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  new Intl.NumberFormat("pt-BR", {
                    notation: "compact",
                    style: "currency",
                    currency: "BRL",
                    maximumFractionDigits: 0,
                  }).format(v)
                }
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 16 }}
                iconType="circle"
                iconSize={8}
              />
              <Area
                type="monotone"
                dataKey="total"
                name="Total tributário"
                stroke="#c8c8c8"
                strokeWidth={2}
                fill="url(#totalGradient)"
                dot={false}
                activeDot={{ r: 4, fill: "#c8c8c8" }}
              />
              <Area
                type="monotone"
                dataKey="cbs"
                name="CBS"
                stroke="#b0b0b0"
                strokeWidth={1.5}
                fill="url(#cbsGradient)"
                dot={false}
                activeDot={{ r: 3, fill: "#b0b0b0" }}
              />
              <Area
                type="monotone"
                dataKey="ibs"
                name="IBS"
                stroke="#808080"
                strokeWidth={1.5}
                fill="url(#ibsGradient)"
                dot={false}
                activeDot={{ r: 3, fill: "#808080" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="sr-only">
          Gráfico mostrando a evolução mensal da carga tributária em 2026, incluindo CBS, IBS e total.
        </p>
      </CardContent>
    </Card>
  );
}
