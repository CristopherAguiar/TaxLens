"""
TaxLens Tax Calculation Engine

Motor de cálculo de tributos baseado no código-fonte oficial da Calculadora
de Reforma Tributária (SERPRO - consumo.tributos.gov.br)

Suporta CBS, IBS, Imposto Seletivo, reduções, diferimentos e monofasia.
"""

__version__ = "0.1.0"
__author__ = "TaxLens Team"

from .models import (
    ComponenteBaseCalculo,
    ComponentesNaoIntegram,
    ImpostoSeletivo,
    TributacaoRegular,
    ItemOperacao,
    OperacaoConsumoBens,
    ResultadoCalculoCbs,
    ResultadoOperacao,
)
from .calculator import CalculadoraCbsIbs

__all__ = [
    "ComponenteBaseCalculo",
    "ComponentesNaoIntegram",
    "ImpostoSeletivo",
    "TributacaoRegular",
    "ItemOperacao",
    "OperacaoConsumoBens",
    "ResultadoCalculoCbs",
    "ResultadoOperacao",
    "CalculadoraCbsIbs",
]
