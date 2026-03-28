"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";

interface Resultado {
  breakdown: {
    cbs: number;
    ibsState: number;
    selectiveImposto: number;
    totalTax: number;
    effectiveRate: number;
  };
  comparison: {
    currentSystem: { total: number; effectiveRate: number };
    newSystem: { total: number };
    delta: number;
    deltaPercentage: number;
  };
}

export default function CalculadoraRapida() {
  const [ncm, setNcm] = useState("240210");
  const [baseValue, setState] = useState("1000");
  const [year, setYear] = useState("2028");
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function calcular() {
    setLoading(true);
    try {
      const res = await fetch("/api/tax-engine-calc", {
        method: "POST",
        body: JSON.stringify({
          id: Date.now(),
          ncm,
          baseValue: parseFloat(baseValue),
          state: "RS",
          year: parseInt(year),
          isService: false,
        }),
      });

      const { data } = await res.json();
      setResultado(data);
    } catch (e) {
      alert("Erro: " + String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Calculadora de Tributos</h1>

      <Card className="p-6 mb-6">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-2">NCM</label>
            <input
              type="text"
              value={ncm}
              onChange={(e) => setNcm(e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="240210"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Valor Base</label>
            <input
              type="number"
              value={baseValue}
              onChange={(e) => setState(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Ano</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="2026">2026</option>
              <option value="2027">2027</option>
              <option value="2028">2028</option>
              <option value="2029">2029</option>
              <option value="2030">2030</option>
            </select>
          </div>
        </div>
        <button
          onClick={calcular}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded font-medium disabled:bg-gray-400"
        >
          {loading ? "Calculando..." : "Calcular"}
        </button>
      </Card>

      {resultado && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4">
              <p className="text-sm text-gray-600">CBS</p>
              <p className="text-2xl font-bold">
                R$ {resultado.breakdown.cbs.toFixed(2)}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-gray-600">IBS</p>
              <p className="text-2xl font-bold">
                R$ {resultado.breakdown.ibsState.toFixed(2)}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-gray-600">Imposto Seletivo</p>
              <p className="text-2xl font-bold">
                R$ {resultado.breakdown.selectiveImposto.toFixed(2)}
              </p>
            </Card>
            <Card className="p-4 bg-blue-50">
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-blue-600">
                R$ {resultado.breakdown.totalTax.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500">
                {resultado.breakdown.effectiveRate.toFixed(2)}% da base
              </p>
            </Card>
          </div>

          <Card className="p-4">
            <h3 className="font-bold mb-3">Comparação com Sistema Atual</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Sistema Atual</p>
                <p className="text-xl font-bold">
                  R$ {resultado.comparison.currentSystem.total.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500">
                  {resultado.comparison.currentSystem.effectiveRate.toFixed(2)}%
                </p>
              </div>
              <div>
                <p className="text-gray-600">Sistema Novo</p>
                <p className="text-xl font-bold">
                  R$ {resultado.comparison.newSystem.total.toFixed(2)}
                </p>
              </div>
              <div className={resultado.comparison.delta < 0 ? "text-green-600" : "text-red-600"}>
                <p className="text-gray-600">Variação</p>
                <p className="text-xl font-bold">
                  {resultado.comparison.delta < 0 ? "-" : "+"}
                  R$ {Math.abs(resultado.comparison.delta).toFixed(2)}
                </p>
                <p className="text-xs font-medium">
                  {resultado.comparison.deltaPercentage.toFixed(2)}%
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
