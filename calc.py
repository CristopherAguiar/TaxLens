#!/usr/bin/env python3
import json
import sys
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP

# Dados de alíquotas simplificados
ALIQUOTAS = {
    "CBS": Decimal("8.8"),
    "IBS": Decimal("17.0"),
}

# Imposto seletivo por NCM
IMPOSTO_SELETIVO = {
    "240210": Decimal("100"),  # Cigarro
    "271019": Decimal("27.5"), # Gasolina
}

def calcular(dados):
    """Calcula CBS + IBS de forma simples"""

    ncm = dados.get("ncm", "")
    base = Decimal(str(dados.get("baseValue", 0)))
    ano = dados.get("year", 2028)

    # Alíquotas
    cbs_aliq = ALIQUOTAS["CBS"]
    ibs_aliq = ALIQUOTAS["IBS"]

    # Imposto seletivo (se aplicável)
    is_aliq = IMPOSTO_SELETIVO.get(ncm[:6], Decimal("0"))

    # Cálculos
    cbs = (base * cbs_aliq / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    ibs = (base * ibs_aliq / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    is_valor = (base * is_aliq / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    total = cbs + ibs + is_valor
    taxa_efetiva = ((total / base) * 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP) if base > 0 else Decimal("0")

    # Sistema atual (para comparação)
    pis = (base * Decimal("1.65") / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    cofins = (base * Decimal("7.6") / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    icms = (base * Decimal("18") / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    iss = (base * Decimal("5") / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    total_atual = pis + cofins + icms + iss
    taxa_atual = ((total_atual / base) * 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP) if base > 0 else Decimal("0")

    delta = total - total_atual
    delta_pct = ((delta / total_atual) * 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP) if total_atual > 0 else Decimal("0")

    return {
        "id": dados.get("id"),
        "createdAt": datetime.now().isoformat(),
        "input": dados,
        "breakdown": {
            "cbs": float(cbs),
            "cbsRate": float(cbs_aliq),
            "ibsState": float(ibs),
            "ibsStateRate": float(ibs_aliq),
            "ibsMunicipal": 0,
            "ibsMunicipalRate": 0,
            "selectiveImposto": float(is_valor),
            "selectiveRate": float(is_aliq),
            "totalTax": float(total),
            "effectiveRate": float(taxa_efetiva),
            "netTax": float(total),
            "credits": {
                "recoverable": float(cbs * Decimal("0.4")),
                "nonRecoverable": 0,
                "total": float(cbs * Decimal("0.4")),
                "inputCredits": float(cbs * Decimal("0.4")),
                "employeeCredits": 0,
            },
        },
        "comparison": {
            "currentSystem": {
                "pis": float(pis),
                "cofins": float(cofins),
                "icms": float(icms),
                "iss": float(iss),
                "total": float(total_atual),
                "effectiveRate": float(taxa_atual),
            },
            "newSystem": {
                "cbs": float(cbs),
                "ibs": float(ibs),
                "total": float(total),
                "effectiveRate": float(taxa_efetiva),
            },
            "delta": float(delta),
            "deltaPercentage": float(delta_pct),
            "isReduction": delta < 0,
        },
        "insights": [],
        "timeline": [],
    }

if __name__ == "__main__":
    # Ler JSON do stdin
    dados = json.load(sys.stdin)
    resultado = calcular(dados)
    print(json.dumps(resultado))
