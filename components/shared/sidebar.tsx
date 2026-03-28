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

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex h-screen w-64 flex-col bg-slate-900 border-r border-slate-800"
      aria-label="Navegação principal"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <Shield className="h-4 w-4 text-white" aria-hidden="true" />
        </div>
        <div>
          <span className="text-base font-bold text-white tracking-tight">
            TaxLens
          </span>
          <span className="ml-1.5 text-xs font-medium text-blue-400">BR</span>
        </div>
      </div>

      {/* Plan badge */}
      <div className="px-4 py-3 border-b border-slate-800">
        <div className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-2">
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-300">Plano Pro</span>
          </div>
          <span className="text-xs text-emerald-400 font-medium">Ativo</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4" aria-label="Menu">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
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
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-white/15 text-white"
                  : "text-slate-400 hover:bg-white/8 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"
                )}
                aria-hidden="true"
              />
              <div className="flex flex-1 flex-col min-w-0">
                <span className="truncate leading-tight">{item.label}</span>
                <span
                  className={cn(
                    "text-[11px] truncate transition-colors",
                    isActive ? "text-slate-400" : "text-slate-600 group-hover:text-slate-500"
                  )}
                >
                  {item.description}
                </span>
              </div>
              {item.isNew && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  Novo
                </Badge>
              )}
              {isActive && (
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 mb-1">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-semibold text-white"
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
