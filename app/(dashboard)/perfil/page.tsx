import type { Metadata } from "next";
import { User, Building2, Shield, CreditCard, Bell, Key, ChevronRight } from "lucide-react";
import { Header } from "@/components/shared/header";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatCNPJ } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Minha Conta",
  description: "Gerencie seu perfil, empresa e assinatura TaxLens.",
};

const menuSections = [
  {
    icon: Bell,
    title: "Notificações tributárias",
    description: "Alertas sobre mudanças na reforma e prazos",
    badge: "3 não lidas",
    badgeVariant: "warning" as const,
  },
  {
    icon: Key,
    title: "Segurança e autenticação",
    description: "Senha, e-CNPJ e sessões ativas",
    badge: null,
    badgeVariant: "default" as const,
  },
  {
    icon: CreditCard,
    title: "Assinatura e cobrança",
    description: "Plano Profissional · Renova em 15/04/2026",
    badge: "Pro",
    badgeVariant: "primary" as const,
  },
];

export default function PerfilPage() {
  const cnpjFormatted = formatCNPJ("12345678000199");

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
                  <h2 className="text-xl font-bold text-slate-900">Cristopher F.</h2>
                  <Badge variant="primary" dot>Plano Profissional</Badge>
                </div>
                <p className="text-sm text-slate-500 mt-0.5">cristopher@empresa.com.br</p>
                <p className="text-xs text-slate-400 mt-1 font-mono">{cnpjFormatted}</p>
              </div>
              <Button variant="secondary" size="sm">
                Editar foto
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Personal info form */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <CardTitle>Dados pessoais</CardTitle>
            </div>
            <CardDescription>Informações de identificação da conta</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Nome completo"
                defaultValue="Cristopher Fonseca"
                required
              />
              <Input
                label="E-mail corporativo"
                type="email"
                defaultValue="cristopher@empresa.com.br"
                required
              />
              <Input
                label="Telefone"
                type="tel"
                placeholder="(11) 99999-9999"
                inputMode="tel"
              />
              <Input
                label="Cargo / função"
                placeholder="Ex: Diretor Financeiro, CFO..."
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="primary" size="md">
                Salvar alterações
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Company info */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <CardTitle>Dados da empresa</CardTitle>
            </div>
            <CardDescription>
              Usado para pré-preencher simulações e relatórios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Razão social"
                placeholder="Nome jurídico da empresa"
              />
              <Input
                label="CNPJ"
                placeholder="00.000.000/0001-00"
                defaultValue={cnpjFormatted}
                inputMode="numeric"
              />
              <Input
                label="Estado principal de atuação"
                placeholder="Ex: SP"
              />
              <Input
                label="Setor de atividade"
                placeholder="Ex: Indústria Alimentícia"
              />
              <Input
                label="Regime tributário"
                placeholder="Lucro Real, Presumido ou Simples"
                containerClassName="sm:col-span-2"
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="primary" size="md">
                Salvar dados da empresa
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick settings menu */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <CardTitle>Configurações da conta</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-slate-50">
              {menuSections.map(({ icon: Icon, title, description, badge, badgeVariant }) => (
                <button
                  key={title}
                  className="flex w-full items-center gap-4 py-4 text-left hover:bg-slate-50 -mx-6 px-6 transition-colors rounded-lg"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                    <Icon className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {badge && (
                      <Badge variant={badgeVariant}>{badge}</Badge>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="text-red-700">Zona de risco</CardTitle>
            <CardDescription>Ações irreversíveis que afetam sua conta permanentemente</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-red-800">Excluir minha conta</p>
                <p className="text-xs text-red-600 mt-0.5">
                  Remove todos os dados, simulações e histórico permanentemente
                </p>
              </div>
              <Button variant="destructive" size="sm">
                Excluir conta
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
