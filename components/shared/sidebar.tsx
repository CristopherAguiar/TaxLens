"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calculator,
  User,
  MessageSquare,
  LogOut,
  Shield,
  ChevronRight,
  Zap,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const navItems = [
  {
    href: "/dashboard",
    label: "Painel Executivo",
    icon: LayoutDashboard,
    description: "Visão macro e KPIs",
  },
  {
    href: "/simulacao",
    label: "Nova Simulação",
    icon: Calculator,
    description: "CBS, IBS e IS",
    badge: "Pro",
  },
  {
    href: "/assistente",
    label: "Assistente Tributário",
    icon: MessageSquare,
    description: "IA de suporte à decisão",
    isNew: true,
  },
  {
    href: "/perfil",
    label: "Minha Conta",
    icon: User,
    description: "Perfil e preferências",
  },
];

const upgradeItem = {
  href: "/planos",
  label: "Ver Planos",
  icon: Sparkles,
  description: "Desbloqueie funcionalidades",
};

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex h-screen w-64 flex-col border-r"
      style={{ background: "rgb(15 17 27)", borderColor: "rgb(30 34 54)" }}
      aria-label="Navegação principal"
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-6 py-5 border-b"
        style={{ borderColor: "rgb(30 34 54)" }}
      >
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white"
        >
          <Shield className="h-4 w-4 text-black" aria-hidden="true" />
        </div>
        <div>
          <span className="text-base font-bold text-white tracking-tight">TaxLens</span>
          <span className="ml-1.5 text-xs font-medium text-gray-400">BR</span>
        </div>
      </div>

      {/* Plan badge */}
      <div
        className="px-4 py-3 border-b"
        style={{ borderColor: "rgb(30 34 54)" }}
      >
        <div
          className="flex items-center justify-between rounded-lg px-3 py-2"
          style={{ background: "rgba(200,200,200,0.06)", border: "1px solid rgba(200,200,200,0.12)" }}
        >
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-300">Plano Pro</span>
          </div>
          <span className="text-xs font-medium text-gray-300">Ativo</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" aria-label="Menu">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
          Menu Principal
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              data-tutorial-id={`sidebar-${item.href === "/dashboard" ? "dashboard" : item.href === "/simulacao" ? "simulacao" : item.href === "/assistente" ? "assistente" : "perfil"}`}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "sidebar-item-active text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                )}
                style={isActive ? { color: "#f5f5f5" } : undefined}
                aria-hidden="true"
              />
              <div className="flex flex-1 flex-col min-w-0">
                <span className="truncate leading-tight">{item.label}</span>
                <span
                  className={cn(
                    "text-[11px] truncate transition-colors",
                    isActive ? "text-slate-500" : "text-slate-600 group-hover:text-slate-500"
                  )}
                >
                  {item.description}
                </span>
              </div>
              {item.isNew && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 border-cyan-500/40 text-cyan-400"
                >
                  Novo
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade CTA */}
      <div className="px-3 pb-2">
        <Link
          href={upgradeItem.href}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 group",
            "relative overflow-hidden"
          )}
          style={{
            background: "linear-gradient(135deg, rgba(139,92,246,0.18), rgba(99,102,241,0.12))",
            border: "1px solid rgba(139,92,246,0.3)",
          }}
        >
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.28), rgba(99,102,241,0.20))" }}
          />
          <div className="relative flex items-center gap-3 w-full">
            <Sparkles className="h-4 w-4 text-violet-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-violet-300 truncate">Fazer Upgrade</p>
              <p className="text-[10px] text-violet-500 truncate">Simule sem limites</p>
            </div>
            <ChevronRight className="h-3 w-3 text-violet-500 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Footer */}
      <div
        className="border-t p-3"
        style={{ borderColor: "rgb(30 34 54)" }}
      >
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 mb-1">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ background: "#666666" }}
            aria-hidden="true"
          >
            CF
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">Cristopher F.</p>
            <p className="text-[11px] text-slate-500 truncate">cristopher@empresa.com.br</p>
          </div>
        </div>
        <button
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-red-950/40 hover:text-red-400"
          aria-label="Sair da plataforma"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sair
        </button>
      </div>
    </aside>
  );
}
