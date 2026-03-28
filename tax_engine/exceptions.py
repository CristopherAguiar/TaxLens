"""
Exceções customizadas para o motor de cálculo
"""


class TaxEngineException(Exception):
    """Exceção base para o motor de cálculo"""
    pass


class ValidationError(TaxEngineException):
    """Erro de validação de entrada"""
    def __init__(self, field: str, message: str):
        self.field = field
        self.message = message
        super().__init__(f"Validação falhou em '{field}': {message}")


class DataNotFoundError(TaxEngineException):
    """Dados não encontrados em tabelas"""
    def __init__(self, table: str, criteria: dict):
        self.table = table
        self.criteria = criteria
        super().__init__(f"Nenhum registro encontrado em '{table}' com critérios {criteria}")


class CstError(ValidationError):
    """CST inválido ou não suportado"""
    def __init__(self, cst: str, message: str = "CST inválido"):
        super().__init__("cst", f"{message}: {cst}")


class ClassificacaoTributariaError(ValidationError):
    """Classificação tributária inválida ou não suportada"""
    def __init__(self, cclassif: str, message: str = "Classificação tributária inválida"):
        super().__init__("cClassTrib", f"{message}: {cclassif}")


class AliquotaError(TaxEngineException):
    """Erro ao buscar ou calcular alíquota"""
    def __init__(self, tributo: str, uf: str, municipio: int, message: str = ""):
        self.tributo = tributo
        self.uf = uf
        self.municipio = municipio
        msg = f"Erro ao buscar alíquota para {tributo}/{uf}/{municipio}"
        if message:
            msg += f": {message}"
        super().__init__(msg)


class BaseCalculoError(TaxEngineException):
    """Erro ao calcular base de cálculo"""
    def __init__(self, item_numero: int, message: str):
        super().__init__(f"Erro ao calcular base do item {item_numero}: {message}")


class DadosFatoGeradorError(TaxEngineException):
    """Data/hora do fato gerador não informada ou inválida"""
    def __init__(self):
        super().__init__("dhFatoGerador é obrigatório e deve ser válido")


class ImplementacaoNaoSuportadaError(TaxEngineException):
    """Funcionalidade não implementada ainda"""
    def __init__(self, feature: str):
        super().__init__(f"Funcionalidade não suportada ainda: {feature}")
