import type { Metadata } from "next";
import { Calculator, BookOpen, Lightbulb } from "lucide-react";
import { Header } from "@/components/shared/header";
import { SimulatorForm } from "@/components/simulacao/simulator-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Nova Simulação",
  description: "Simule o impacto de CBS, IBS e Imposto Seletivo no seu produto ou serviço.",
};

const tips = [
  {
    icon: Calculator,
    title: "Cálculo preciso",
    text: "As alíquotas CBS/IBS são aplicadas conforme a fase da transição selecionada (2026–2033).",
  },
  {
    icon: BookOpen,
    title: "Dados NCM",
    text: "Use o buscador para encontrar o código NCM correto — ele define a base de tributação.",
  },
  {
    icon: Lightbulb,
    title: "Insight Engine",
    text: "Após o cálculo, o motor analítico identifica oportunidades de crédito e alertas de margem.",
  },
];

export default function SimulacaoPage() {
  return (
    <div className="flex flex-col">
      <Header
        title="Nova Simulação Tributária"
        subtitle="CBS · IBS Estadual · IBS Municipal · Imposto Seletivo"
      />

      <div className="flex flex-col gap-6 p-6 max-w-5xl">
        {/* Intro */}
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Descubra o real impacto da reforma no seu produto
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-2xl">
            Preencha os dados abaixo para simular com precisão os novos tributos. O resultado trará insights de negócio acionáveis, não apenas números.
          </p>
        </div>

        {/* Tips */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {tips.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="border-slate-100">
              <CardContent className="flex items-start gap-3 pt-4 pb-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                  <Icon className="h-4 w-4 text-blue-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">{title}</p>
                  <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{text}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main form */}
        <SimulatorForm />
      </div>
    </div>
  );
}
