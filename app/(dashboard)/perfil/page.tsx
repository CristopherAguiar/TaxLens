"use client";

import { useState } from "react";
import { User, Building2, Shield, CreditCard, Bell, Key, ChevronRight, BookOpen, RotateCcw } from "lucide-react";
import { Header } from "@/components/shared/header";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCNPJ } from "@/lib/utils";
import { useUserPreferences } from "@/lib/user-preferences";
import { useTutorialStore } from "@/lib/tutorial-store";
import { getTutorialSteps } from "@/lib/tutorial-steps";
import type { UserLevel } from "@/lib/types";

const menuSections = [
  {
    icon: Bell,
    title: "Notificações tributárias",
    description: "Alertas sobre mudanças na reforma e prazos",
    badge: "3 não lidas",
  },
  {
    icon: Key,
    title: "Segurança e autenticação",
    description: "Senha, e-CNPJ e sessões ativas",
    badge: null,
  },
  {
    icon: CreditCard,
    title: "Assinatura e cobrança",
    description: "Plano Profissional · Renova em 15/04/2026",
    badge: "Pro",
  },
];

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export default function PerfilPage() {
  const cnpjFormatted = formatCNPJ("12345678000199");
  const { knowledgeLevel, updateLevel, resetTutorial } = useUserPreferences();
  const { startTutorial } = useTutorialStore();
  const [selectedLevel, setSelectedLevel] = useState<UserLevel | null>(null);

  // Atualizar nível quando clicado
  const handleLevelChange = (level: UserLevel) => {
    setSelectedLevel(level);
    updateLevel(level);
  };

  // Reiniciar o tutorial
  const handleRestartTutorial = () => {
    resetTutorial();
    if (knowledgeLevel) {
      const steps = getTutorialSteps(knowledgeLevel);
      startTutorial(steps);
    }
  };

  return (
    <div className="flex flex-col">
      <Header title="Minha Conta" subtitle="Perfil, empresa e preferências" />

      <div className="flex flex-col gap-6 p-6 max-w-3xl">
        {/* Profile card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-900 text-2xl font-bold text-white"
                aria-hidden="true"
              >
                CF
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-xl font-bold">Cristopher F.</h2>
                  <Badge variant="default">Plano Profissional</Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">cristopher@empresa.com.br</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono">{cnpjFormatted}</p>
              </div>
              <Button variant="secondary" size="sm">Editar foto</Button>
            </div>
          </CardContent>
        </Card>

        {/* Personal info form */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <CardTitle>Dados pessoais</CardTitle>
            </div>
            <CardDescription>Informações de identificação da conta</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nome completo" id="nome">
                <Input id="nome" defaultValue="Cristopher Fonseca" required />
              </Field>
              <Field label="E-mail corporativo" id="email">
                <Input id="email" type="email" defaultValue="cristopher@empresa.com.br" required />
              </Field>
              <Field label="Telefone" id="telefone">
                <Input id="telefone" type="tel" placeholder="(11) 99999-9999" inputMode="tel" />
              </Field>
              <Field label="Cargo / função" id="cargo">
                <Input id="cargo" placeholder="Ex: Diretor Financeiro, CFO..." />
              </Field>
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="default">Salvar alterações</Button>
            </div>
          </CardContent>
        </Card>

        {/* Company info */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <CardTitle>Dados da empresa</CardTitle>
            </div>
            <CardDescription>Usado para pré-preencher simulações e relatórios</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Razão social" id="razao">
                <Input id="razao" placeholder="Nome jurídico da empresa" />
              </Field>
              <Field label="CNPJ" id="cnpj">
                <Input id="cnpj" placeholder="00.000.000/0001-00" defaultValue={cnpjFormatted} inputMode="numeric" />
              </Field>
              <Field label="Estado principal de atuação" id="estado">
                <Input id="estado" placeholder="Ex: SP" />
              </Field>
              <Field label="Setor de atividade" id="setor">
                <Input id="setor" placeholder="Ex: Indústria Alimentícia" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Regime tributário" id="regime">
                  <Input id="regime" placeholder="Lucro Real, Presumido ou Simples" />
                </Field>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="default">Salvar dados da empresa</Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick settings menu */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <CardTitle>Configurações da conta</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-border">
              {menuSections.map(({ icon: Icon, title, description, badge }) => (
                <button
                  key={title}
                  className="flex w-full items-center gap-4 py-4 text-left hover:bg-muted/50 -mx-6 px-6 transition-colors"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {badge && <Badge variant="secondary">{badge}</Badge>}
                    <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Knowledge Level */}
        {knowledgeLevel && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <CardTitle>Nível de Conhecimento</CardTitle>
              </div>
              <CardDescription>
                Isso determina a linguagem e o nível de detalhe nas simulações
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(['iniciante', 'intermediario', 'avancado'] as UserLevel[]).map((level) => (
                  <button
                    key={level}
                    onClick={() => handleLevelChange(level)}
                    className={`flex flex-col gap-2 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      knowledgeLevel === level
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                        : 'border-border hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    <p className="font-semibold text-sm capitalize">
                      {level === 'iniciante'
                        ? '🎯 Iniciante'
                        : level === 'intermediario'
                          ? '📈 Intermediário'
                          : '⚡ Avançado'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {level === 'iniciante'
                        ? 'Linguagem simples com exemplos'
                        : level === 'intermediario'
                          ? 'Equilibrado e técnico'
                          : 'Termos e conceitos técnicos'}
                    </p>
                  </button>
                ))}
              </div>

              <Button
                onClick={handleRestartTutorial}
                variant="outline"
                className="w-full gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reiniciar tutorial
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Danger zone */}
        <Card className="border-red-200 dark:border-red-900">
          <CardHeader>
            <CardTitle className="text-red-600">Zona de risco</CardTitle>
            <CardDescription>Ações irreversíveis que afetam sua conta permanentemente</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-300">Excluir minha conta</p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                  Remove todos os dados, simulações e histórico permanentemente
                </p>
              </div>
              <Button variant="destructive" size="sm">Excluir conta</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
