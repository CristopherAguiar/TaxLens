"""
Motor de cálculo principal de tributos CBS/IBS

Baseado na arquitetura oficial (SERPRO Calculadora RTC)
Implementa: Alíquotas variáveis, reduções, diferimentos, monofasia
"""

from decimal import Decimal, ROUND_HALF_UP, getcontext
from datetime import datetime, date
from typing import Dict, List, Optional, Any
import uuid

from .models import (
    ComponenteBaseCalculo,
    ComponentesNaoIntegram,
    ImpostoSeletivo,
    ItemOperacao,
    OperacaoConsumoBens,
    ResultadoCalculoCbs,
    ResultadoOperacao,
    CreditosTributarios,
    ComparativaSistemaAtual,
)
from .exceptions import (
    ValidationError,
    DataNotFoundError,
    BaseCalculoError,
    DadosFatoGeradorError,
    ImplementacaoNaoSuportadaError,
)
from .tables import (
    get_tabelas_aliquotas,
    get_tabelas_reducoes,
    get_tabelas_diferimentos,
    get_tabelas_tratamentos,
)

# Configurar precisão para cálculos fiscais (2 casas decimais mínimo)
getcontext().prec = 10


class CalculadoraCbsIbs:
    """
    Motor de cálculo de CBS e IBS

    Responsável por:
    - Validar inputs
    - Buscar alíquotas em tabelas
    - Aplicar reduções e diferimentos
    - Calcular tributos
    - Rastrear memória de cálculo
    """

    def __init__(self):
        self.tabelas_aliquotas = get_tabelas_aliquotas()
        self.tabelas_reducoes = get_tabelas_reducoes()
        self.tabelas_diferimentos = get_tabelas_diferimentos()
        self.tabelas_tratamentos = get_tabelas_tratamentos()

    def calcular_operacao(self, operacao: OperacaoConsumoBens) -> ResultadoOperacao:
        """
        Calcula uma operação completa de consumo de bens

        Args:
            operacao: OperacaoConsumoBens com itens

        Returns:
            ResultadoOperacao com cálculos por item e agregados
        """
        # Validar
        self._validar_operacao(operacao)

        data_fato_gerador = operacao.dh_fato_gerador.date()
        resultados_por_item: List[ResultadoCalculoCbs] = []

        cbs_total = Decimal("0")
        ibs_total = Decimal("0")
        is_total = Decimal("0")
        total_tributos = Decimal("0")
        creditos_total = Decimal("0")

        # Calcular cada item
        for item in operacao.itens:
            try:
                resultado = self._calcular_item_cbs_ibs(
                    item=item,
                    uf=operacao.uf,
                    municipio=operacao.municipio,
                    data=data_fato_gerador,
                )
                resultados_por_item.append(resultado)

                # Agregar valores
                tributo_devido = resultado.tributo_devido
                cbs_total += tributo_devido
                total_tributos += tributo_devido

            except Exception as e:
                raise BaseCalculoError(item.numero, str(e))

        # Calcular comparativa com sistema atual (simplificado)
        comparativa = self._calcular_comparativa_sistema_atual(
            total_novo=total_tributos, base_value=sum(
                (item.base_calculo for item in operacao.itens), Decimal("0")
            )
        )

        # Calcular créditos (simplificado - 40% de recuperação para B2B)
        creditos = CreditosTributarios(
            recuperavel=cbs_total * Decimal("0.4"),
            nao_recuperavel=Decimal("0"),
        )

        return ResultadoOperacao(
            id=operacao.id,
            dh_criacao=datetime.now(),
            operacao_input=operacao,
            resultados_por_item=resultados_por_item,
            cbs_total=cbs_total,
            ibs_total=ibs_total,
            imposto_seletivo_total=is_total,
            total_tributos=total_tributos,
            creditos=creditos,
            comparativa_sistema_atual=comparativa,
        )

    def _calcular_item_cbs_ibs(
        self,
        item: ItemOperacao,
        uf: str,
        municipio: int,
        data: date,
    ) -> ResultadoCalculoCbs:
        """Calcula CBS/IBS para um item individual"""

        memoria_calculo = {}

        # 1. Calcular base de cálculo
        base_calculo = self._calcular_base_calculo(item)
        memoria_calculo["base_calculo_calculada"] = str(base_calculo)

        # 2. Buscar alíquota CBS
        aliquota_cbs = self.tabelas_aliquotas.buscar_aliquota(
            tributo="CBS", uf="BR", municipio=0, data=data
        )
        memoria_calculo["aliquota_cbs_bruta"] = str(aliquota_cbs)

        # 3. Buscar alíquota IBS
        aliquota_ibs = self.tabelas_aliquotas.buscar_aliquota(
            tributo="IBS", uf=uf, municipio=0, data=data
        )
        memoria_calculo["aliquota_ibs_bruta"] = str(aliquota_ibs)

        # 4. Buscar e aplicar reduções
        reducao_cbs = self.tabelas_reducoes.buscar_reducao(
            cclassif_trib=item.cclassif_trib, tributo="CBS", data=data
        )
        reducao_ibs = self.tabelas_reducoes.buscar_reducao(
            cclassif_trib=item.cclassif_trib, tributo="IBS", data=data
        )

        # Alíquota efetiva = alíquota bruta * (1 - percentual_redução/100)
        aliquota_efetiva_cbs = aliquota_cbs * (1 - reducao_cbs / Decimal("100"))
        aliquota_efetiva_ibs = aliquota_ibs * (1 - reducao_ibs / Decimal("100"))

        memoria_calculo["reducao_percentual_cbs"] = str(reducao_cbs)
        memoria_calculo["reducao_percentual_ibs"] = str(reducao_ibs)
        memoria_calculo["aliquota_efetiva_cbs"] = str(aliquota_efetiva_cbs)
        memoria_calculo["aliquota_efetiva_ibs"] = str(aliquota_efetiva_ibs)

        # 5. Calcular tributos
        tributo_cbs_calculado = base_calculo * aliquota_efetiva_cbs
        tributo_ibs_calculado = base_calculo * aliquota_efetiva_ibs

        memoria_calculo["tributo_cbs_calculado"] = str(tributo_cbs_calculado)
        memoria_calculo["tributo_ibs_calculado"] = str(tributo_ibs_calculado)

        # 6. Buscar e aplicar diferimento
        dif_cbs = self.tabelas_diferimentos.buscar_diferimento(
            cclassif_trib=item.cclassif_trib, tributo="CBS", data=data
        )
        dif_ibs = self.tabelas_diferimentos.buscar_diferimento(
            cclassif_trib=item.cclassif_trib, tributo="IBS", data=data
        )

        pct_dif_cbs = dif_cbs.get("percentual", Decimal("0")) / Decimal("100")
        pct_dif_ibs = dif_ibs.get("percentual", Decimal("0")) / Decimal("100")

        tributo_cbs_devido = tributo_cbs_calculado * (1 - pct_dif_cbs)
        tributo_ibs_devido = tributo_ibs_calculado * (1 - pct_dif_ibs)

        valor_dif_cbs = tributo_cbs_calculado - tributo_cbs_devido
        valor_dif_ibs = tributo_ibs_calculado - tributo_ibs_devido

        memoria_calculo["pct_diferimento_cbs"] = str(pct_dif_cbs)
        memoria_calculo["pct_diferimento_ibs"] = str(pct_dif_ibs)
        memoria_calculo["tributo_cbs_devido"] = str(tributo_cbs_devido)
        memoria_calculo["tributo_ibs_devido"] = str(tributo_ibs_devido)

        # 7. Agregar CBS + IBS
        aliquota_total = aliquota_efetiva_cbs + aliquota_efetiva_ibs
        tributo_calculado_total = tributo_cbs_calculado + tributo_ibs_calculado
        tributo_devido_total = tributo_cbs_devido + tributo_ibs_devido
        percentual_dif_total = (
            (valor_dif_cbs + valor_dif_ibs) / tributo_calculado_total * 100
            if tributo_calculado_total > 0
            else Decimal("0")
        )
        valor_dif_total = valor_dif_cbs + valor_dif_ibs

        # Arredondar para 2 casas decimais (padrão fiscal brasileiro)
        base_calculo = base_calculo.quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        aliquota_total = aliquota_total.quantize(
            Decimal("0.0001"), rounding=ROUND_HALF_UP
        )
        tributo_calculado_total = tributo_calculado_total.quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        tributo_devido_total = tributo_devido_total.quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        percentual_dif_total = percentual_dif_total.quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        valor_dif_total = valor_dif_total.quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )

        return ResultadoCalculoCbs(
            base_calculo=base_calculo,
            aliquota=aliquota_total,
            aliquota_efetiva=aliquota_total,
            tributo_calculado=tributo_calculado_total,
            tributo_devido=tributo_devido_total,
            percentual_diferimento=percentual_dif_total,
            valor_diferimento=valor_dif_total,
            memoria_calculo=memoria_calculo,
        )

    def _calcular_base_calculo(self, item: ItemOperacao) -> Decimal:
        """
        Calcula base de cálculo integrada

        Soma componentes que integram e subtrai os que não integram
        """
        if item.componentes_integram:
            base = item.componentes_integram.calcular_base()
        else:
            # Se não informado, usa base_calculo informada
            base = item.base_calculo

        if item.componentes_nao_integram:
            base -= item.componentes_nao_integram.total_subtrair()

        return base

    def _calcular_comparativa_sistema_atual(
        self, total_novo: Decimal, base_value: Decimal
    ) -> ComparativaSistemaAtual:
        """
        Calcula comparativa com sistema atual

        Sistema atual (simplificado):
        - PIS: 1.65%
        - COFINS: 7.6%
        - ICMS: 18% (para bens)
        - ISS: 5% (para serviços)
        """
        # Assumir 50% bens, 50% serviços
        pis = base_value * Decimal("0.0165")
        cofins = base_value * Decimal("0.076")
        icms = base_value * Decimal("0.18") * Decimal("0.5")
        iss = base_value * Decimal("0.05") * Decimal("0.5")

        total_atual = pis + cofins + icms + iss
        taxa_atual = (
            (total_atual / base_value * 100) if base_value > 0 else Decimal("0")
        )

        taxa_nova = (
            (total_novo / base_value * 100) if base_value > 0 else Decimal("0")
        )

        delta = total_novo - total_atual
        delta_pct = (
            (delta / total_atual * 100) if total_atual > 0 else Decimal("0")
        )

        return ComparativaSistemaAtual(
            pis=pis.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            cofins=cofins.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            icms=icms.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            iss=iss.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            total_atual=total_atual.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            taxa_efetiva_atual=taxa_atual.quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            ),
            novo_total=total_novo.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            taxa_efetiva_nova=taxa_nova.quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            ),
            delta=delta.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP),
            delta_percentual=delta_pct.quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            ),
        )

    def _validar_operacao(self, operacao: OperacaoConsumoBens) -> None:
        """Valida operação antes de calcular"""
        if not operacao.dh_fato_gerador:
            raise DadosFatoGeradorError()

        if not operacao.itens or len(operacao.itens) == 0:
            raise ValidationError("itens", "Operação deve ter pelo menos 1 item")

        for item in operacao.itens:
            self._validar_item(item)

    def _validar_item(self, item: ItemOperacao) -> None:
        """Valida item individual"""
        if not item.cst or len(item.cst) != 3 or not item.cst.isdigit():
            raise ValidationError(
                "cst", f"CST inválido: {item.cst}. Deve ter 3 dígitos"
            )

        if (
            not item.cclassif_trib
            or len(item.cclassif_trib) != 6
            or not item.cclassif_trib.isdigit()
        ):
            raise ValidationError(
                "cClassTrib",
                f"Classificação tributária inválida: {item.cclassif_trib}. Deve ter 6 dígitos",
            )

        if item.base_calculo <= 0:
            raise ValidationError(
                "baseCalculo", "Base de cálculo deve ser > 0"
            )
