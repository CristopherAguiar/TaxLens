"""
Tabelas de dados oficiais para alíquotas, reduções e diferimentos

Estas tabelas são baseadas no código-fonte oficial (SERPRO) e na legislação
de Reforma Tributária (Lei Complementar 214/2025 e regulamentações)
"""

from decimal import Decimal
from datetime import date
from typing import Dict, Optional, Tuple
from .models import TipoAliquota


class TabelasAliquotas:
    """
    Tabela oficial de alíquotas de CBS e IBS

    Estrutura: {tributo: {uf: {municipio: {data_ini: aliquota}}}}
    """

    def __init__(self):
        # Alíquotas CBS (federal, não varia por UF/Município)
        self.aliquotas_cbs = {
            "CBS": {
                "BR": {
                    0: {  # municipio=0 significa Brasil todo
                        date(2026, 1, 1): Decimal("0.9"),   # Fase teste
                        date(2027, 1, 1): Decimal("0.9"),   # Fase teste
                        date(2028, 1, 1): Decimal("8.8"),   # Transição
                        date(2033, 1, 1): Decimal("8.8"),   # Pleno
                    }
                }
            }
        }

        # Alíquotas IBS (variam por estado)
        # Formato simplificado - em produção viriam de API consumo.tributos.gov.br
        self.aliquotas_ibs = {
            "IBS": {
                "AC": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "AL": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "AP": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "AM": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "BA": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "CE": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "DF": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "ES": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "GO": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "MA": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "MT": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "MS": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "MG": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "PA": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "PB": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "PR": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "PE": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "PI": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "RJ": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "RN": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "RS": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "RO": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "RR": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "SC": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "SP": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "SE": {0: {date(2026, 1, 1): Decimal("17.0")}},
                "TO": {0: {date(2026, 1, 1): Decimal("17.0")}},
            }
        }

    def buscar_aliquota(self, tributo: str, uf: str, municipio: int, data: date) -> Decimal:
        """
        Busca alíquota para um tributo em UF/Município/Data

        Args:
            tributo: "CBS" ou "IBS"
            uf: Sigla UF (ex: "RS")
            municipio: Código IBGE
            data: Data de vigência

        Returns:
            Alíquota em formato Decimal (ex: Decimal("8.8"))
        """
        if tributo == "CBS":
            aliquota = self.aliquotas_cbs.get("CBS", {}).get("BR", {}).get(0, {})
        elif tributo == "IBS":
            aliquota = self.aliquotas_ibs.get("IBS", {}).get(uf, {}).get(0, {})
        else:
            raise ValueError(f"Tributo desconhecido: {tributo}")

        # Encontrar alíquota vigente na data
        datas_vigentes = sorted([d for d in aliquota.keys() if d <= data], reverse=True)
        if not datas_vigentes:
            raise ValueError(f"Nenhuma alíquota vigente para {tributo} em {uf} para {data}")

        return aliquota[datas_vigentes[0]]


class TabelasReducoes:
    """
    Tabelas de redução de alíquota por legislação

    Estrutura: {cclassif_trib: {tributo: {data_ini: percentual_reducao}}}

    Exemplo: Se reduçãoé 20%, o percentual_reducao = Decimal("20")
    """

    def __init__(self):
        self.reducoes = {
            # Combustíveis com biocombustível tem 30% redução
            "170501": {  # Gasolina
                "CBS": {date(2026, 1, 1): Decimal("0")},  # Sem redução na fase teste
                "IBS": {date(2026, 1, 1): Decimal("0")},
            },
            # Produtos específicos com desonerações
            "120101": {  # Alimentação básica
                "IBS": {date(2026, 1, 1): Decimal("100")},  # 100% isento
            },
        }

    def buscar_reducao(
        self, cclassif_trib: str, tributo: str, data: date
    ) -> Decimal:
        """
        Busca percentual de redução para uma classificação/tributo/data

        Args:
            cclassif_trib: Código classificação tributária
            tributo: "CBS" ou "IBS"
            data: Data de vigência

        Returns:
            Percentual de redução como Decimal (0-100, ou 0-1 se dividir por 100)
        """
        if cclassif_trib not in self.reducoes:
            return Decimal("0")  # Sem redução

        tributo_reducoes = self.reducoes[cclassif_trib].get(tributo, {})
        if not tributo_reducoes:
            return Decimal("0")

        datas_vigentes = sorted(
            [d for d in tributo_reducoes.keys() if d <= data], reverse=True
        )
        if not datas_vigentes:
            return Decimal("0")

        # Retorna em percentual (0-100)
        return tributo_reducoes[datas_vigentes[0]]


class TabelasDiferimentos:
    """
    Tabelas de diferimento de tributo

    Estrutura: {cclassif_trib: {tributo: {data_ini: {percentual, tipo}}}}

    Diferimento permite pagar parte do tributo later ou em fases
    """

    def __init__(self):
        self.diferimentos = {
            # Combustíveis com diferimento
            "170501": {
                "IBS": {
                    date(2028, 1, 1): {
                        "percentual": Decimal("30"),  # 30% diferido
                        "tipo": "percentual"  # ou "valor"
                    }
                }
            }
        }

    def buscar_diferimento(
        self, cclassif_trib: str, tributo: str, data: date
    ) -> Dict[str, any]:
        """
        Busca diferimento para uma classificação/tributo/data

        Returns:
            Dict com "percentual" e "tipo"
        """
        if cclassif_trib not in self.diferimentos:
            return {"percentual": Decimal("0"), "tipo": "percentual"}

        tributo_dif = self.diferimentos[cclassif_trib].get(tributo, {})
        if not tributo_dif:
            return {"percentual": Decimal("0"), "tipo": "percentual"}

        datas_vigentes = sorted(
            [d for d in tributo_dif.keys() if d <= data], reverse=True
        )
        if not datas_vigentes:
            return {"percentual": Decimal("0"), "tipo": "percentual"}

        return tributo_dif[datas_vigentes[0]]


class TabelasTratamentosTributarios:
    """
    Tabelas de tratamento tributário por cClassTrib

    Estas tabelas ligam uma classificação tributária a:
    - Tipo de alíquota (Padrão, Uniforme, Ad Valorem, etc)
    - Expressões aritméticas para cálculo
    - Flags de comportamento (monofasia, redução, etc)
    """

    def __init__(self):
        # Estrutura simplificada - em produção seria muito maior
        self.tratamentos = {
            "000001": {  # Mercadorias sujeitas a CBS/IBS
                "tipo_aliquota": TipoAliquota.PADRAO,
                "tributos": ["CBS", "IBS"],
                "possui_percentual_reducao": False,
                "possui_monofasia": False,
                "expressao_aliquota": None,
                "expressao_base_calculo": "BASE_CALCULO_INFORMADA",
                "expressao_tributo_calculado": "BASE_CALCULO * ALIQUOTA",
            },
            "170501": {  # Gasolina
                "tipo_aliquota": TipoAliquota.UNIFORME_SETORIAL,
                "tributos": ["CBS", "IBS"],
                "possui_percentual_reducao": False,
                "possui_monofasia": True,  # Tem biocombustível
                "expressao_aliquota": None,
                "expressao_base_calculo": "BASE_CALCULO_INFORMADA",
                "expressao_tributo_calculado": "BASE_CALCULO * ALIQUOTA",
            },
        }

    def buscar_tratamento(self, cclassif_trib: str) -> Dict:
        """Busca tratamento tributário para uma classificação"""
        if cclassif_trib not in self.tratamentos:
            # Retorna tratamento padrão
            return self.tratamentos.get("000001")
        return self.tratamentos[cclassif_trib]


# Singletons de tabelas
_tabelas_aliquotas = None
_tabelas_reducoes = None
_tabelas_diferimentos = None
_tabelas_tratamentos = None


def get_tabelas_aliquotas() -> TabelasAliquotas:
    global _tabelas_aliquotas
    if _tabelas_aliquotas is None:
        _tabelas_aliquotas = TabelasAliquotas()
    return _tabelas_aliquotas


def get_tabelas_reducoes() -> TabelasReducoes:
    global _tabelas_reducoes
    if _tabelas_reducoes is None:
        _tabelas_reducoes = TabelasReducoes()
    return _tabelas_reducoes


def get_tabelas_diferimentos() -> TabelasDiferimentos:
    global _tabelas_diferimentos
    if _tabelas_diferimentos is None:
        _tabelas_diferimentos = TabelasDiferimentos()
    return _tabelas_diferimentos


def get_tabelas_tratamentos() -> TabelasTratamentosTributarios:
    global _tabelas_tratamentos
    if _tabelas_tratamentos is None:
        _tabelas_tratamentos = TabelasTratamentosTributarios()
    return _tabelas_tratamentos
