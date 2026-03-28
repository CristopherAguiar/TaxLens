"use client";

import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      {/* Page title */}
      <div>
        <h1 className="text-lg font-semibold text-slate-900 leading-tight">{title}</h1>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2">
        {actions}

        {/* Search */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Buscar simulação ou NCM"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </Button>

        {/* Notifications */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notificações tributárias (2 novas)"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </Button>
          <span
            className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white"
            aria-hidden="true"
          >
            2
          </span>
        </div>

        {/* Reform status badge */}
        <Badge variant="warning" dot className="hidden sm:inline-flex">
          Transição 2028
        </Badge>
      </div>
    </header>
  );
}
