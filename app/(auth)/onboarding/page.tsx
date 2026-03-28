"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, ArrowRight, ChevronLeft, CheckCircle2, Building2, User, BookOpen, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
export interface OnboardingData {
  role: string;
  companySize: string;
  taxRegime: string;
  knowledgeLevel: string;
  completedAt: string;
}

interface Option {
  value: string;
  label: string;
  description: string;
  emoji: string;
}

interface Step {
  id: string;
  question: string;
  subtitle: string;
  icon: React.ReactNode;
  options: Option[];
}

// ─────────────────────────────────────────────
// Steps config
// ─────────────────────────────────────────────
const STEPS: Step[] = [
  {
    id: "role",
    question: "Qual é o seu papel na empresa?",
    subtitle: "Isso nos ajuda a adaptar os insights para o que realmente importa para você.",
    icon: <User className="h-5 w-5" />,
    options: [
      { value: "socio", label: "Empresário / Sócio", description: "Decido os rumos do negócio", emoji: "🏢" },
      { value: "cfo", label: "Diretor Financeiro", description: "Responsável pelo resultado financeiro", emoji: "📊" },
      { value: "contador", label: "Contador / Fiscal", description: "Assessoro em obrigações tributárias", emoji: "🧮" },
      { value: "gestor", label: "Gestor / Analista", description: "Apoio na tomada de decisão", emoji: "📋" },
    ],
  },
  {
    id: "companySize",
    question: "Qual o porte da sua empresa?",
    subtitle: "A Reforma Tributária tem impactos diferentes por faixa de faturamento.",
    icon: <Building2 className="h-5 w-5" />,
    options: [
      { value: "mei", label: "MEI", description: "Faturamento até R$ 81 mil/ano", emoji: "🌱" },
      { value: "me_epp", label: "ME / EPP", description: "Faturamento até R$ 4,8 milhões/ano", emoji: "🏪" },
      { value: "media", label: "Média empresa", description: "Faturamento até R$ 78 milhões/ano", emoji: "🏭" },
      { value: "grande", label: "Grande empresa", description: "Faturamento acima de R$ 78 milhões", emoji: "🏗️" },
    ],
  },
  {
    id: "taxRegime",
    question: "Qual é o regime tributário atual?",
    subtitle: "O regime define como CBS e IBS vão substituir seus tributos hoje.",
    icon: <BookOpen className="h-5 w-5" />,
    options: [
      { value: "simples", label: "Simples Nacional", description: "Recolhimento unificado simplificado", emoji: "🟢" },
      { value: "presumido", label: "Lucro Presumido", description: "Base de cálculo estimada pelo fisco", emoji: "🔵" },
      { value: "real", label: "Lucro Real", description: "Apuração pelo resultado contábil efetivo", emoji: "🟣" },
      { value: "naosabemos", label: "Não sei / Preciso descobrir", description: "Ainda vou verificar com meu contador", emoji: "🤔" },
    ],
  },
  {
    id: "knowledgeLevel",
    question: "Como você avalia seu conhecimento sobre a Reforma Tributária?",
    subtitle: "Sem julgamentos — só queremos calibrar a profundidade das explicações.",
    icon: <Target className="h-5 w-5" />,
    options: [
      { value: "iniciante", label: "Iniciante", description: "Ouvi falar, mas não me aprofundei", emoji: "🌱" },
      { value: "intermediario", label: "Intermediário", description: "Conheço CBS e IBS, mas tenho dúvidas", emoji: "📖" },
      { value: "avancado", label: "Avançado", description: "Acompanho a LC 214/2025 de perto", emoji: "🎯" },
    ],
  },
];

const ROLE_LABELS: Record<string, string> = {
  socio: "Empresário",
  cfo: "Diretor Financeiro",
  contador: "Contador",
  gestor: "Gestor",
};

const SIZE_LABELS: Record<string, string> = {
  mei: "MEI",
  me_epp: "ME/EPP",
  media: "empresa de médio porte",
  grande: "grande empresa",
};

const REGIME_LABELS: Record<string, string> = {
  simples: "Simples Nacional",
  presumido: "Lucro Presumido",
  real: "Lucro Real",
  naosabemos: "regime a definir",
};

const KNOWLEDGE_MESSAGES: Record<string, string> = {
  iniciante: "Vamos guiar você passo a passo — sem jargões.",
  intermediario: "Vamos ao essencial com contexto suficiente.",
  avancado: "Você vai direto aos números e insights técnicos.",
};

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────
export default function OnboardingPage() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const existing = localStorage.getItem("taxlens_onboarding");
      if (existing) {
        const data: OnboardingData = JSON.parse(existing);
        if (data.completedAt) {
          router.replace("/simulacao");
          return;
        }
      }
    } catch {
      // ignore
    }
  }, [router]);

  if (!mounted) return null;

  const currentStep = STEPS[stepIndex];
  const selectedValue = answers[currentStep?.id ?? ""];
  const isLastStep = stepIndex === STEPS.length - 1;
  const progress = ((stepIndex) / STEPS.length) * 100;

  function handleSelect(value: string) {
    setAnswers((prev) => ({ ...prev, [currentStep.id]: value }));
  }

  function handleContinue() {
    if (!selectedValue) return;
    if (isLastStep) {
      setShowSummary(true);
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  function handleBack() {
    if (showSummary) {
      setShowSummary(false);
    } else {
      setStepIndex((i) => Math.max(0, i - 1));
    }
  }

  function handleStart() {
    const data: OnboardingData = {
      role: answers.role,
      companySize: answers.companySize,
      taxRegime: answers.taxRegime,
      knowledgeLevel: answers.knowledgeLevel,
      completedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem("taxlens_onboarding", JSON.stringify(data));
    } catch {
      // ignore
    }
    router.push("/simulacao");
  }

  // ── Summary screen ──────────────────────────────────────────────
  if (showSummary) {
    const roleLabel = ROLE_LABELS[answers.role] ?? answers.role;
    const sizeLabel = SIZE_LABELS[answers.companySize] ?? answers.companySize;
    const regimeLabel = REGIME_LABELS[answers.taxRegime] ?? answers.taxRegime;
    const knowledgeMsg = KNOWLEDGE_MESSAGES[answers.knowledgeLevel] ?? "";

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12">
        <div className="w-full max-w-lg">
          {/* Logo */}
          <div className="mb-8 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900 dark:bg-blue-700">
              <Shield className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">TaxLens</span>
          </div>

          {/* Summary card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950">
              <CheckCircle2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>

            <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              Tudo pronto, {roleLabel}!
            </h1>
            <p className="mb-6 text-slate-500 dark:text-slate-400 leading-relaxed">
              Configuramos o simulador para o seu perfil.{" "}
              {knowledgeMsg}
            </p>

            {/* Profile summary */}
            <div className="mb-8 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2.5">
              <ProfileRow label="Papel" value={ROLE_LABELS[answers.role] ?? answers.role} />
              <ProfileRow label="Porte" value={sizeLabel} />
              <ProfileRow label="Regime" value={regimeLabel} />
              <ProfileRow
                label="Conhecimento"
                value={
                  answers.knowledgeLevel === "iniciante"
                    ? "Iniciante"
                    : answers.knowledgeLevel === "intermediario"
                    ? "Intermediário"
                    : "Avançado"
                }
              />
            </div>

            <Button
              onClick={handleStart}
              size="lg"
              className="w-full gap-2 h-12"
            >
              Iniciar simulação <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="mt-3 text-center text-xs text-slate-400">
              Você pode ajustar essas preferências depois em Minha Conta.
            </p>
          </div>

          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mx-auto"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar
          </button>
        </div>
      </div>
    );
  }

  // ── Step screen ────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo + progress */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900 dark:bg-blue-700">
              <Shield className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">TaxLens</span>
          </div>

          {/* Step dots */}
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i < stepIndex
                    ? "w-6 bg-blue-600"
                    : i === stepIndex
                    ? "w-8 bg-blue-600"
                    : "w-1.5 bg-slate-200 dark:bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Question card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
          {/* Step icon */}
          <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            {currentStep.icon}
          </div>

          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Etapa {stepIndex + 1} de {STEPS.length}
          </div>

          <h1 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
            {currentStep.question}
          </h1>
          <p className="mb-7 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {currentStep.subtitle}
          </p>

          {/* Options grid */}
          <div className={`grid gap-3 ${currentStep.options.length === 3 ? "grid-cols-1" : "grid-cols-2"}`}>
            {currentStep.options.map((option) => {
              const isSelected = selectedValue === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={`
                    group relative flex flex-col gap-1 rounded-xl border-2 p-4 text-left transition-all duration-150
                    ${
                      isSelected
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:border-blue-500"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/50 dark:hover:bg-slate-800"
                    }
                  `}
                >
                  <span className="text-xl leading-none">{option.emoji}</span>
                  <span className={`text-sm font-semibold leading-tight ${isSelected ? "text-blue-700 dark:text-blue-300" : "text-slate-800 dark:text-slate-200"}`}>
                    {option.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                    {option.description}
                  </span>
                  {isSelected && (
                    <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600">
                      <CheckCircle2 className="h-3 w-3 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Continue button */}
          <Button
            onClick={handleContinue}
            disabled={!selectedValue}
            size="lg"
            className="mt-7 w-full gap-2 h-12"
          >
            {isLastStep ? "Ver resumo" : "Continuar"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Back button */}
        {stepIndex > 0 && (
          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mx-auto"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar
          </button>
        )}
      </div>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-medium text-slate-800 dark:text-slate-200">{value}</span>
    </div>
  );
}
