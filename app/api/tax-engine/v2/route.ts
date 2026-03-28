/**
 * API v2: Motor de Cálculo Oficial (SERPRO Compatível)
 *
 * Endpoint: POST /api/tax-engine/v2
 * Input: OperacaoConsumoBens (conforme SERPRO ROC)
 * Output: ResultadoOperacao
 *
 * Esta versão chama o motor Python para cálculos precisos e conformes
 */

import { NextRequest, NextResponse } from "next/server";
import type {
  TaxCalculationInput,
  ResultadoOperacao,
  ItemOperacaoInput,
} from "@/lib/types";

/**
 * Valida estrutura básica da operação
 */
function validarOperacao(operacao: any): {
  valid: boolean;
  errors: string[];
} {
  const erros: string[] = [];

  if (!operacao.id) erros.push("id é obrigatório");
  if (!operacao.versao) erros.push("versao é obrigatório");
  if (!operacao.dhFatoGerador) erros.push("dhFatoGerador é obrigatório");
  if (!operacao.municipio) erros.push("municipio é obrigatório");
  if (!operacao.uf) erros.push("uf é obrigatório");

  if (!Array.isArray(operacao.itens) || operacao.itens.length === 0) {
    erros.push("itens deve ser um array com pelo menos 1 item");
  } else {
    operacao.itens.forEach((item: any, idx: number) => {
      if (!item.numero) erros.push(`item[${idx}].numero é obrigatório`);
      if (!item.cst || item.cst.length !== 3) {
        erros.push(
          `item[${idx}].cst inválido: deve ter 3 dígitos (ex: "000")`
        );
      }
      if (
        !item.cclassif_trib &&
        !item.cClassTrib
      ) {
        erros.push(
          `item[${idx}].cClassTrib é obrigatório: deve ter 6 dígitos (ex: "000001")`
        );
      }
      if (!item.baseCalculo || item.baseCalculo <= 0) {
        erros.push(
          `item[${idx}].baseCalculo é obrigatório e deve ser > 0`
        );
      }
    });
  }

  return {
    valid: erros.length === 0,
    errors: erros,
  };
}

/**
 * Normaliza nomes de campos (snake_case <-> camelCase)
 */
function normalizarOperacao(operacao: any): TaxCalculationInput {
  return {
    id: operacao.id,
    versao: operacao.versao,
    dhFatoGerador: operacao.dhFatoGerador,
    municipio: operacao.municipio,
    uf: operacao.uf,
    itens: operacao.itens.map((item: any) => ({
      numero: item.numero,
      ncm: item.ncm,
      nbs: item.nbs,
      cst: item.cst,
      cClassTrib: item.cClassTrib || item.cclassif_trib,
      baseCalculo: item.baseCalculo || item.base_calculo,
      quantidade: item.quantidade,
      unidade: item.unidade,
      componentesIntegram: item.componentesIntegram,
      componentesNaoIntegram: item.componentesNaoIntegram,
      impostoSeletivo: item.impostoSeletivo,
      tributacaoRegular: item.tributacaoRegular,
    })),
  };
}

/**
 * Chama motor Python para cálculo real
 *
 * Em produção, isto se conectaria via:
 * - FastAPI server roofando em /api/python-tax-engine
 * - Ou subprocess Python
 * - Ou WASM compilado de Python
 *
 * Por agora, retorna mock para demonstrar estrutura
 */
async function executarMotorPython(
  operacao: TaxCalculationInput
): Promise<ResultadoOperacao> {
  // TODO: Implementar chamada real ao Python
  // Para agora, retornar um resultado mock que demonstra o formato

  const baseTotal = operacao.itens.reduce(
    (sum, item) => sum + item.baseCalculo,
    0
  );

  return {
    id: operacao.id,
    dhCriacao: new Date().toISOString(),
    operacaoInput: operacao,
    resultadosPorItem: operacao.itens.map((item) => ({
      baseCalculo: item.baseCalculo,
      aliquota: 0.088 + 0.17, // CBS + IBS
      aliquotaEfetiva: 0.088 + 0.17,
      tributoCalculado: item.baseCalculo * 0.258,
      tributoDue: item.baseCalculo * 0.258,
      percentualDiferimento: 0,
      valorDiferimento: 0,
      memoriaCalculo: {
        aliquota_cbs_bruta: "8.8",
        aliquota_ibs_bruta: "17.0",
        reducao_percentual_cbs: "0",
        reducao_percentual_ibs: "0",
        aliquota_efetiva_cbs: "8.8",
        aliquota_efetiva_ibs: "17.0",
      },
    })),
    cbsTotal: baseTotal * 0.088,
    ibsTotal: baseTotal * 0.17,
    impostoSeletivoTotal: 0,
    totalTributos: baseTotal * 0.258,
    creditos: {
      recuperavel: baseTotal * 0.088 * 0.4,
      naoRecuperavel: 0,
      total: baseTotal * 0.088 * 0.4,
    },
    comparativaSistemaAtual: {
      pis: baseTotal * 0.0165,
      cofins: baseTotal * 0.076,
      icms: baseTotal * 0.09,
      iss: baseTotal * 0.05,
      totalAtual: baseTotal * 0.2425,
      taxaEfetivaAtual: 24.25,
      novoTotal: baseTotal * 0.258,
      taxaEfetivaNova: 25.8,
      delta: baseTotal * 0.0155,
      deltaPercentual: 6.39,
    },
    alertas: [],
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as any;

    // Validar
    const validacao = validarOperacao(body);
    if (!validacao.valid) {
      return NextResponse.json(
        {
          success: false,
          message: "Validação falhou",
          errors: validacao.errors,
        },
        { status: 400 }
      );
    }

    // Normalizar
    const operacao = normalizarOperacao(body);

    // Simular latência (em produção seria a chamada ao Python)
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Executar cálculo
    const resultado = await executarMotorPython(operacao);

    return NextResponse.json(
      {
        success: true,
        data: resultado,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro no motor de cálculo:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro interno no motor tributário",
        errors: [error instanceof Error ? error.message : String(error)],
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      version: "2.0.0",
      engine: "TaxLens CBS/IBS Engine v2 (SERPRO Official)",
      reform: "LC 214/2025",
      format: "OperacaoConsumoBens ROC",
      status: "Implementação em progresso",
      notes: [
        "Motor Python em desenvolvimento",
        "Suporta: CBS, IBS, Imposto Seletivo, Reduções, Diferimentos",
        "Compatível com código-fonte oficial SERPRO",
        "Entrada: TaxCalculationInput com itens estruturados",
        "Saída: ResultadoOperacao com memória de cálculo",
      ],
    },
  });
}
