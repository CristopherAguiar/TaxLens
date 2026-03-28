"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, X, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function AIAssistantButton() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Expanded quick menu */}
      {isExpanded && (
        <div
          className={cn(
            "animate-slide-up w-72 rounded-xl bg-white border border-slate-200 shadow-card-lg p-4",
          )}
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-900">
              <Sparkles className="h-3.5 w-3.5 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Assistente TaxLens</p>
              <p className="text-xs text-emerald-600 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
                Online agora
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 mb-3 leading-relaxed">
            Tire dúvidas sobre CBS, IBS, créditos recuperáveis e o impacto da reforma no seu negócio.
          </p>

          <div className="flex flex-col gap-2">
            {[
              "Como calcular meu crédito de CBS?",
              "Qual o impacto no setor de serviços?",
              "Explique a fase de transição 2028",
            ].map((question) => (
              <Link
                key={question}
                href="/assistente"
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 hover:border-slate-200 transition-colors"
              >
                <span className="truncate">{question}</span>
                <ArrowRight className="h-3 w-3 shrink-0 ml-2 text-slate-400" aria-hidden="true" />
              </Link>
            ))}
          </div>

          <Link
            href="/assistente"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Abrir assistente completo
          </Link>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-label={isExpanded ? "Fechar assistente tributário" : "Abrir assistente tributário com IA"}
        aria-expanded={isExpanded}
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full shadow-card-lg transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
          "active:scale-95",
          isExpanded
            ? "bg-slate-700 hover:bg-slate-600"
            : "bg-blue-900 hover:bg-blue-800"
        )}
      >
        {isExpanded ? (
          <X className="h-5 w-5 text-white" aria-hidden="true" />
        ) : (
          <div className="relative">
            <MessageSquare className="h-5 w-5 text-white" aria-hidden="true" />
            <span
              className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-emerald-500"
              aria-hidden="true"
            >
              <span className="animate-pulse-subtle h-2 w-2 rounded-full bg-emerald-400" />
            </span>
          </div>
        )}
      </button>
    </div>
  );
}
