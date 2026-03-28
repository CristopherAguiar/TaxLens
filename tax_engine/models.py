"""
Modelos de dados para cálculos de tributos CBS/IBS
"""

from dataclasses import dataclass, field
from datetime import datetime, date
from typing import Optional, List, Dict, Any
from decimal import Decimal
from enum import Enum


class TipoAliquota(Enum):
    """Tipos de alíquota suportados"""
    PADRAO = "Padrão"
    UNIFORME_NACIONAL = "Uniforme nacional (referência)"
    UNIFORME_SETORIAL = "Uniforme setorial"
    AD_VALOREM = "Ad Valorem"
    AD_REM = "Ad Rem"


@dataclass
class ComponenteBaseCalculo:
    """Componentes que INTEGRAM a base de cálculo"""
    valor_bem: Decimal
    ajuste_acrescimos: Decimal = Decimal("0")
    juros: Decimal = Decimal("0")
    multas: Decimal = Decimal("0")
    encargos: Decimal = Decimal("0")
    frete: Decimal = Decimal("0")
    imposto_seletivo: Decimal = Decimal("0")
    outros_tributos: Decimal = Decimal("0")
    demais_importancias: Decimal = Decimal("0")

    def calcular_base(self) -> Decimal:
        """Calcula base de cálculo integrada"""
        return (
            self.valor_bem
            + self.ajuste_acrescimos
            + self.juros
            + self.multas
            + self.encargos
            + self.frete
            + self.imposto_seletivo
            + self.outros_tributos
            + self.demais_importancias
        )


@dataclass
class ComponentesNaoIntegram:
    """Componentes que NÃO integram a base (são subtraídos)"""
    icms: Decimal = Decimal("0")
    iss: Decimal = Decimal("0")
    pis: Decimal = Decimal("0")
    pis_importacao: Decimal = Decimal("0")
    cofins: Decimal = Decimal("0")
    cofins_importacao: Decimal = Decimal("0")
    cosip: Decimal = Decimal("0")
    ipi: Decimal = Decimal("0")
    desconto_incondicional: Decimal = Decimal("0")

    def total_subtrair(self) -> Decimal:
        """Calcula total a subtrair da base"""
        return (
            self.icms
            + self.iss
            + self.pis
            + self.pis_importacao
            + self.cofins
            + self.cofins_importacao
            + self.cosip
            + self.ipi
            + self.desconto_incondicional
        )


@dataclass
class ImpostoSeletivo:
    """Dados do Imposto Seletivo (IS)"""
    cst: str
    cclassif_trib: str
    base_calculo: Decimal
    quantidade: Decimal = Decimal("0")
    unidade: str = ""
    aliquota_ad_valorem: Optional[Decimal] = None  # em %
    aliquota_ad_rem: Optional[Decimal] = None      # por unidade
    valor_informado: Optional[Decimal] = None

    def calcular(self) -> Decimal:
        """Calcula valor do Imposto Seletivo"""
        valor = Decimal("0")

        if self.aliquota_ad_valorem and self.aliquota_ad_valorem > 0:
            valor += self.base_calculo * (self.aliquota_ad_valorem / Decimal("100"))

        if self.aliquota_ad_rem and self.aliquota_ad_rem > 0:
            valor += self.quantidade * self.aliquota_ad_rem

        return valor


@dataclass
class TributacaoRegular:
    """Reclassificação tributária opcional (suspensão, diferimento, etc)"""
    cst: str
    cclassif_trib: str


@dataclass
class ItemOperacao:
    """Item individual da operação de consumo"""
    numero: int
    cst: str  # OBRIGATÓRIO - Código Situação Tributária
    cclassif_trib: str  # OBRIGATÓRIO - Classificação Tributária
    base_calculo: Decimal

    # Opcionais
    ncm: Optional[str] = None
    nbs: Optional[str] = None
    quantidade: Optional[Decimal] = None
    unidade: Optional[str] = None
    imposto_seletivo: Optional[ImpostoSeletivo] = None
    tributacao_regular: Optional[TributacaoRegular] = None
    componentes_integram: Optional[ComponenteBaseCalculo] = None
    componentes_nao_integram: Optional[ComponentesNaoIntegram] = None


@dataclass
class OperacaoConsumoBens:
    """Input principal: Operação de Consumo de Bens e Serviços"""
    id: str  # UUID do ROC (Relatório de Operação Consumo)
    versao: str  # ex: "0.0.1"
    dh_fato_gerador: datetime  # Data/hora UTC do fato gerador - OBRIGATÓRIO
    municipio: int  # Código IBGE do município
    uf: str  # Sigla UF (ex: "RS")
    itens: List[ItemOperacao]


@dataclass
class TratamentoTributario:
    """Tratamento tributário associado a um cClassTrib"""
    id: str
    codigo_classificacao: str
    tributo: str
    tipo_aliquota: TipoAliquota

    # Expressões aritméticas (como na oficial)
    expressao_aliquota: Optional[str] = None
    expressao_base_calculo: Optional[str] = None
    expressao_aliquota_efetiva: Optional[str] = None
    expressao_tributo_calculado: Optional[str] = None
    expressao_tributo_devido: Optional[str] = None
    expressao_percentual_diferimento: Optional[str] = None
    expressao_valor_diferimento: Optional[str] = None

    # Flags de comportamento
    possui_percentual_reducao: bool = False
    possui_monofasia: bool = False
    possui_ajuste: bool = False
    possui_redutor: bool = False


@dataclass
class ResultadoCalculoCbs:
    """Resultado do cálculo para um item CBS/IBS"""
    base_calculo: Decimal
    aliquota: Decimal
    aliquota_efetiva: Decimal
    tributo_calculado: Decimal
    tributo_devido: Decimal
    percentual_diferimento: Decimal = Decimal("0")
    valor_diferimento: Decimal = Decimal("0")
    memoria_calculo: Dict[str, Any] = field(default_factory=dict)


@dataclass
class CreditosTributarios:
    """Detalhamento de créditos tributários"""
    recuperavel: Decimal
    nao_recuperavel: Decimal

    @property
    def total(self) -> Decimal:
        return self.recuperavel + self.nao_recuperavel


@dataclass
class ComparativaSistemaAtual:
    """Comparação com sistema de tributos atual (PIS, COFINS, ICMS, ISS)"""
    pis: Decimal
    cofins: Decimal
    icms: Decimal
    iss: Decimal
    total_atual: Decimal
    taxa_efetiva_atual: Decimal

    novo_total: Decimal
    taxa_efetiva_nova: Decimal

    delta: Decimal  # novo - atual
    delta_percentual: Decimal


@dataclass
class ResultadoOperacao:
    """Output: Resultado completo da operação"""
    id: str
    dh_criacao: datetime
    operacao_input: OperacaoConsumoBens
    resultados_por_item: List[ResultadoCalculoCbs]

    cbs_total: Decimal
    ibs_total: Decimal
    imposto_seletivo_total: Decimal
    total_tributos: Decimal

    creditos: CreditosTributarios
    comparativa_sistema_atual: Optional[ComparativaSistemaAtual] = None

    # Insights/alertas
    alertas: List[Dict[str, Any]] = field(default_factory=list)


# Tipos para resposta JSON
@dataclass
class ApiResponse:
    """Envelope padrão para respostas API"""
    success: bool
    data: Optional[Any] = None
    message: Optional[str] = None
    errors: Optional[List[str]] = None
