"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calculator, BarChart3, TrendingDown, RefreshCw, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "empty" | "ready">("loading");

  useEffect(() => {
    try {
      const result = localStorage.getItem("taxlens_result");
      setStatus(result ? "ready" : "empty");
    } catch {
      setStatus("empty");
    }
  }, []);

  if (status === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[60vh]">
        <div className="h-6 w-6 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (status === "empty") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center min-h-[60vh] px-4 py-16">
        <div className="w-full max-w-md text-center">
          {/* Illustration */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950">
            <BarChart3 className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>

          <h2 className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            Painel ainda sem dados
          </h2>
          <p className="mb-8 text-slate-500 dark:text-slate-400 leading-relaxed">
            O Painel Executivo é alimentado pelos dados da sua simulação.
            Rode a calculadora uma vez e os insights aparecem automaticamente aqui.
          </p>

          {/* Value props */}
          <div className="mb-8 grid grid-cols-1 gap-3 text-left">
            <ValueProp
              icon={<Calculator className="h-4 w-4 text-blue-600" />}
              text="Calcule o impacto real do CBS/IBS no seu negócio"
            />
            <ValueProp
              icon={<TrendingDown className="h-4 w-4 text-emerald-600" />}
              text="Identifique créditos tributários recuperáveis"
            />
            <ValueProp
              icon={<RefreshCw className="h-4 w-4 text-amber-600" />}
              text="Compare o sistema atual com a nova tributação"
            />
          </div>

          <Link href="/simulacao">
            <Button size="lg" className="w-full gap-2 h-12 text-base font-semibold">
              Iniciar simulação <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>

          <p className="mt-3 text-xs text-slate-400">
            Leva menos de 5 minutos para completar
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function ValueProp({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4 py-3">
      <div className="shrink-0">{icon}</div>
      <p className="text-sm text-slate-700 dark:text-slate-300">{text}</p>
    </div>
  );
}
