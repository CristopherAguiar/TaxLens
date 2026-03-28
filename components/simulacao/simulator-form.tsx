"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronDown, Loader2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { cn, BRAZILIAN_STATES } from "@/lib/utils";
import type { TaxEngineApiRequest } from "@/lib/types";

const SECTORS = [
  { value: "geral", label: "Geral (padrão)" },
  { value: "alimenticio", label: "Alimentício" },
  { value: "farmaceutico", label: "Farmacêutico" },
  { value: "tecnologia", label: "Tecnologia / TI" },
  { value: "construcao", label: "Construção Civil" },
  { value: "servicos", label: "Prestação de Serviços" },
  { value: "tabaco", label: "Tabaco (IS aplicável)" },
  { value: "bebidas_alcoolicas", label: "Bebidas Alcoólicas (IS aplicável)" },
  { value: "veiculos", label: "Veículos Automotores (IS aplicável)" },
  { value: "agrotoxicos", label: "Agrotóxicos (IS aplicável)" },
  { value: "mineracao", label: "Mineração (IS aplicável)" },
];

const REFORM_YEARS = [
  { value: "2026", label: "2026 — Fase de testes" },
  { value: "2027", label: "2027 — Fase de testes II" },
  { value: "2028", label: "2028 — CBS plena + IBS 5%" },
  { value: "2029", label: "2029 — IBS 10%" },
  { value: "2030", label: "2030 — IBS 20% (crítico)" },
  { value: "2031", label: "2031 — IBS 30%" },
  { value: "2032", label: "2032 — IBS 40%" },
  { value: "2033", label: "2033 — Reforma plena" },
];

// Mock NCM search results
const NCM_SUGGESTIONS = [
  { ncm: "2106.90.10", description: "Preparações alimentícias diversas", sector: "alimenticio" },
  { ncm: "8471.30.19", description: "Computadores portáteis de peso ≤ 10 kg", sector: "tecnologia" },
  { ncm: "7318.15.00", description: "Parafusos e artigos semelhantes de ferro", sector: "geral" },
  { ncm: "3004.90.69", description: "Medicamentos de uso humano", sector: "farmaceutico" },
  { ncm: "8517.12.31", description: "Telefones celulares (smartphones)", sector: "tecnologia" },
  { ncm: "2402.20.00", description: "Cigarros contendo tabaco", sector: "tabaco" },
];

interface FormData {
  ncm: string;
  description: string;
  baseValue: string;
  state: string;
  municipality: string;
  sector: string;
  year: string;
  isService: boolean;
}

interface FormErrors {
  ncm?: string;
  description?: string;
  baseValue?: string;
  state?: string;
  municipality?: string;
}

export function SimulatorForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState<FormData>({
    ncm: "",
    description: "",
    baseValue: "",
    state: "SP",
    municipality: "",
    sector: "geral",
    year: "2028",
    isService: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [ncmSearch, setNcmSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = NCM_SUGGESTIONS.filter(
    (s) =>
      s.ncm.includes(ncmSearch) ||
      s.description.toLowerCase().includes(ncmSearch.toLowerCase())
  ).slice(0, 5);

  function handleNcmSelect(item: (typeof NCM_SUGGESTIONS)[number]) {
    setForm((prev) => ({
      ...prev,
      ncm: item.ncm,
      description: item.description,
      sector: item.sector,
    }));
    setNcmSearch(item.description);
    setShowSuggestions(false);
    setErrors((prev) => ({ ...prev, ncm: undefined, description: undefined }));
  }

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.ncm) newErrors.ncm = "Informe o código NCM do produto";
    if (!form.description) newErrors.description = "A descrição é obrigatória";
    if (!form.baseValue || parseFloat(form.baseValue.replace(/\D/g, "")) <= 0)
      newErrors.baseValue = "Informe um valor base maior que zero";
    if (!form.state) newErrors.state = "Selecione o estado de operação";
    if (!form.municipality) newErrors.municipality = "Informe o município";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload: TaxEngineApiRequest = {
      ncm: form.ncm,
      description: form.description,
      baseValue: parseFloat(form.baseValue.replace(/[^\d,]/g, "").replace(",", ".")),
      state: form.state,
      municipality: form.municipality,
      sector: form.sector,
      year: parseInt(form.year),
      isService: form.isService,
    };

    startTransition(async () => {
      try {
        const res = await fetch("/api/tax-engine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();

        if (json.success) {
          // Store result in sessionStorage for the resultado page
          sessionStorage.setItem("taxlens_result", JSON.stringify(json.data));
          router.push("/resultado");
        }
      } catch {
        setErrors({ ncm: "Erro ao conectar ao motor tributário. Tente novamente." });
      }
    });
  }

  function formatCurrencyInput(value: string): string {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";
    const number = parseInt(digits) / 100;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(number);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {/* Step 1: NCM / Product search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
              1
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Identifique o produto ou serviço
            </h3>
          </div>

          {/* NCM search */}
          <div className="relative mb-4">
            <label
              htmlFor="ncm-search"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Buscar por NCM ou descrição
              <span className="ml-1 text-red-500" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="ncm-search"
                type="search"
                placeholder="Ex: 8471.30.19 ou computadores portáteis..."
                value={ncmSearch}
                onChange={(e) => {
                  setNcmSearch(e.target.value);
                  setShowSuggestions(e.target.value.length > 1);
                }}
                onFocus={() => setShowSuggestions(ncmSearch.length > 1)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className={cn(
                  "h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900",
                  "placeholder:text-slate-400",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-400",
                  "transition-colors duration-150",
                  errors.ncm && "border-red-400"
                )}
                aria-autocomplete="list"
                aria-controls="ncm-suggestions"
                aria-expanded={showSuggestions}
                role="combobox"
              />
            </div>

            {/* Suggestions dropdown */}
            {showSuggestions && filteredSuggestions.length > 0 && (
              <ul
                id="ncm-suggestions"
                role="listbox"
                aria-label="Sugestões de NCM"
                className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card-lg"
              >
                {filteredSuggestions.map((item) => (
                  <li
                    key={item.ncm}
                    role="option"
                    aria-selected={form.ncm === item.ncm}
                    className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
                    onClick={() => handleNcmSelect(item)}
                    onKeyDown={(e) => e.key === "Enter" && handleNcmSelect(item)}
                    tabIndex={0}
                  >
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                      {item.ncm}
                    </span>
                    <span className="text-sm text-slate-700">{item.description}</span>
                  </li>
                ))}
              </ul>
            )}

            {errors.ncm && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.ncm}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Código NCM"
              placeholder="0000.00.00"
              value={form.ncm}
              onChange={(e) => setForm((p) => ({ ...p, ncm: e.target.value }))}
              error={errors.ncm}
              required
              aria-required="true"
            />
            <Input
              label="Descrição do produto/serviço"
              placeholder="Descrição comercial"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              error={errors.description}
              required
            />
          </div>

          {/* Service toggle */}
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={form.isService}
              onClick={() => setForm((p) => ({ ...p, isService: !p.isService }))}
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                form.isService ? "bg-blue-900" : "bg-slate-200"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
                  form.isService ? "translate-x-4" : "translate-x-0.5"
                )}
              />
            </button>
            <label className="text-sm text-slate-700 cursor-pointer select-none">
              É prestação de serviço (ISS → IBS)
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Financial data */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
              2
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Dados financeiros e localização
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Valor base de cálculo (R$)"
              placeholder="R$ 0,00"
              value={form.baseValue}
              onChange={(e) =>
                setForm((p) => ({ ...p, baseValue: formatCurrencyInput(e.target.value) }))
              }
              error={errors.baseValue}
              required
              helperText="Valor sobre o qual CBS/IBS incidirão"
              inputMode="numeric"
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="state-select" className="text-sm font-medium text-slate-700">
                Estado (UF)
                <span className="ml-1 text-red-500" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <select
                  id="state-select"
                  value={form.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                  className={cn(
                    "h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-900",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-400",
                    "transition-colors duration-150",
                    errors.state && "border-red-400"
                  )}
                  aria-required="true"
                >
                  {BRAZILIAN_STATES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
              {errors.state && (
                <p role="alert" className="text-xs font-medium text-red-600">{errors.state}</p>
              )}
            </div>

            <Input
              label="Município"
              placeholder="Ex: São Paulo"
              value={form.municipality}
              onChange={(e) => setForm((p) => ({ ...p, municipality: e.target.value }))}
              error={errors.municipality}
              required
              helperText="Para cálculo do IBS municipal"
            />
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Scenario configuration */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
              3
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Cenário da simulação
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="year-select" className="text-sm font-medium text-slate-700">
                Ano de referência da reforma
              </label>
              <div className="relative">
                <select
                  id="year-select"
                  value={form.year}
                  onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-400 transition-colors"
                >
                  {REFORM_YEARS.map((y) => (
                    <option key={y.value} value={y.value}>
                      {y.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs text-slate-500">Simule o impacto em diferentes fases da transição</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="sector-select" className="text-sm font-medium text-slate-700">
                Setor de atividade
              </label>
              <div className="relative">
                <select
                  id="sector-select"
                  value={form.sector}
                  onChange={(e) => setForm((p) => ({ ...p, sector: e.target.value }))}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-400 transition-colors"
                >
                  {SECTORS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs text-slate-500">Setores específicos podem ter Imposto Seletivo</p>
            </div>
          </div>

          {/* Selective imposto warning */}
          {["tabaco", "bebidas_alcoolicas", "veiculos", "agrotoxicos", "mineracao"].includes(form.sector) && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <p className="text-xs text-amber-800">
                <strong>Imposto Seletivo aplicável</strong> — Este setor está sujeito ao IS por
                ser considerado prejudicial ao meio ambiente ou à saúde. As alíquotas adicionais
                serão calculadas automaticamente.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => {
            setForm({
              ncm: "", description: "", baseValue: "", state: "SP",
              municipality: "", sector: "geral", year: "2028", isService: false,
            });
            setNcmSearch("");
            setErrors({});
          }}
        >
          Limpar formulário
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isPending}
          className="min-w-[180px]"
        >
          {isPending ? "Calculando tributos..." : "Calcular CBS e IBS →"}
        </Button>
      </div>
    </form>
  );
}
