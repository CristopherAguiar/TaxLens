# 🐍 Guia de Integração Python ↔ Next.js

## 📋 Visão Geral

O TaxLens agora possui um motor de cálculo em **Python** (totalmente compatível com o código-fonte oficial do SERPRO) que precisa ser integrado ao frontend em **Next.js**.

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────────────────┐
│                     Navegador do Usuário                        │
│                   (Interface Next.js + React)                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Next.js Backend (Node.js)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  POST /api/tax-engine/v2                                │   │
│  │  - Valida entrada                                       │   │
│  │  - Normaliza formato                                    │   │
│  │  - Chama motor Python                                   │   │
│  │  - Retorna resultado                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────┬───────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│              Motor Python (FastAPI / Subprocess)                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  CalculadoraCbsIbs.calcular_operacao()                  │   │
│  │  - Valida CST/cClassTrib                                │   │
│  │  - Busca alíquotas em tabelas                           │   │
│  │  - Aplica reduções e diferimentos                       │   │
│  │  - Calcula tributos precisamente                        │   │
│  │  - Rastreia memória de cálculo                          │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Opções de Integração

### Opção 1: FastAPI Server (RECOMENDADO)

**Vantagens:**
- Servidor separado e escalável
- Fácil de fazer deploy
- Permite debugging independente
- Pronto para produção

**Implementação:**

```bash
pip install fastapi uvicorn pydantic python-multipart
```

**Arquivo: `python_backend/main.py`**

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from datetime import datetime
from tax_engine import CalculadoraCbsIbs, OperacaoConsumoBens
from tax_engine.models import ItemOperacao
import json

app = FastAPI(title="TaxLens Tax Engine", version="2.0.0")

@app.post("/api/tax-engine/calcular")
async def calcular_tributos(operacao: dict):
    """
    Endpoint que recebe OperacaoConsumoBens e retorna ResultadoOperacao
    """
    try:
        # Converter dict para modelos Python
        itens = []
        for item_dict in operacao.get("itens", []):
            item = ItemOperacao(
                numero=item_dict["numero"],
                cst=item_dict["cst"],
                cclassif_trib=item_dict.get("cClassTrib", item_dict.get("cclassif_trib")),
                base_calculo=Decimal(str(item_dict["baseCalculo"])),
                ncm=item_dict.get("ncm"),
                nbs=item_dict.get("nbs"),
                quantidade=Decimal(str(item_dict["quantidade"])) if item_dict.get("quantidade") else None,
                unidade=item_dict.get("unidade"),
            )
            itens.append(item)

        operacao_obj = OperacaoConsumoBens(
            id=operacao["id"],
            versao=operacao["versao"],
            dh_fato_gerador=datetime.fromisoformat(operacao["dhFatoGerador"]),
            municipio=operacao["municipio"],
            uf=operacao["uf"],
            itens=itens,
        )

        # Executar cálculo
        calculadora = CalculadoraCbsIbs()
        resultado = calculadora.calcular_operacao(operacao_obj)

        # Converter para JSON
        return {
            "success": True,
            "data": resultado.__dict__,
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/health")
async def health():
    return {"status": "ok", "service": "TaxLens Python Tax Engine"}
```

**Executar:**

```bash
uvicorn python_backend.main:app --host 0.0.0.0 --port 8000
```

### Opção 2: Subprocess Python

**Vantagens:**
- Sem necessidade de servidor separado
- Simples para começar
- Bom para MVPs

**Implementação em Node.js:**

```typescript
import { spawn } from "child_process";
import path from "path";

export async function executarMotorPython(
  operacao: TaxCalculationInput
): Promise<ResultadoOperacao> {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn("python", [
      path.join(process.cwd(), "tax_engine", "cli.py"),
    ]);

    let resultado = "";
    let erro = "";

    pythonProcess.stdout.on("data", (data) => {
      resultado += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      erro += data.toString();
    });

    pythonProcess.stdin.write(JSON.stringify(operacao));
    pythonProcess.stdin.end();

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(erro));
      } else {
        try {
          resolve(JSON.parse(resultado));
        } catch (e) {
          reject(new Error(`Erro ao parsear resultado: ${e}`));
        }
      }
    });

    setTimeout(() => {
      pythonProcess.kill();
      reject(new Error("Timeout no motor Python"));
    }, 30000);
  });
}
```

### Opção 3: WASM (WebAssembly)

**Vantagens:**
- Executa direto no navegador
- Sem latência de rede
- Funciona offline

**Desvantagem:** Requer compilação complexa

*Não recomendado para MVP*

---

## 📝 Implementação FastAPI (Passo a Passo)

### 1. Setup do Ambiente Python

```bash
# Criar venv
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate no Windows

# Instalar dependências
pip install fastapi uvicorn pydantic python-multipart
pip install -e .  # Instalar tax_engine em modo desenvolvimento
```

### 2. Criar `python_backend/main.py`

```python
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from decimal import Decimal
import json
import sys
import os

# Adicionar tax_engine ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from tax_engine import CalculadoraCbsIbs
from tax_engine.models import (
    OperacaoConsumoBens,
    ItemOperacao,
    ComponenteBaseCalculo,
    ComponentesNaoIntegram,
)
from tax_engine.exceptions import TaxEngineException

app = FastAPI(
    title="TaxLens Tax Engine API",
    description="Motor de cálculo de tributos CBS/IBS - SERPRO Compatible",
    version="2.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

calculadora = CalculadoraCbsIbs()

class OperacaoRequest(BaseModel):
    id: str
    versao: str
    dhFatoGerador: str
    municipio: int
    uf: str
    itens: list

@app.post("/api/tax-engine/calcular")
async def calcular_operacao(req: OperacaoRequest):
    """Calcula tributos para uma operação de consumo"""
    try:
        # Parse items
        itens = []
        for item_data in req.itens:
            item = ItemOperacao(
                numero=item_data["numero"],
                cst=item_data["cst"],
                cclassif_trib=item_data.get("cClassTrib", ""),
                base_calculo=Decimal(str(item_data["baseCalculo"])),
                ncm=item_data.get("ncm"),
                nbs=item_data.get("nbs"),
                quantidade=(
                    Decimal(str(item_data["quantidade"]))
                    if item_data.get("quantidade")
                    else None
                ),
                unidade=item_data.get("unidade"),
            )
            itens.append(item)

        operacao = OperacaoConsumoBens(
            id=req.id,
            versao=req.versao,
            dh_fato_gerador=datetime.fromisoformat(req.dhFatoGerador),
            municipio=req.municipio,
            uf=req.uf,
            itens=itens,
        )

        # Calcular
        resultado = calculadora.calcular_operacao(operacao)

        # Converter para dict para JSON
        return {
            "success": True,
            "data": resultado_to_dict(resultado),
        }

    except TaxEngineException as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "TaxLens Python Tax Engine",
        "version": "2.0.0",
    }

@app.get("/")
async def root():
    return {
        "message": "TaxLens Tax Engine API",
        "version": "2.0.0",
        "endpoints": {
            "calcular": "POST /api/tax-engine/calcular",
            "health": "GET /health",
        },
    }

def resultado_to_dict(resultado):
    """Converte ResultadoOperacao para dict JSON-serializable"""
    return {
        "id": resultado.id,
        "dhCriacao": resultado.dh_criacao.isoformat(),
        "resultadosPorItem": [
            {
                "baseCalculo": float(r.base_calculo),
                "aliquota": float(r.aliquota),
                "aliquotaEfetiva": float(r.aliquota_efetiva),
                "tributoCalculado": float(r.tributo_calculado),
                "tributoDue": float(r.tributo_devido),
                "percentualDiferimento": float(r.percentual_diferimento),
                "valorDiferimento": float(r.valor_diferimento),
                "memoriaCalculo": r.memoria_calculo,
            }
            for r in resultado.resultados_por_item
        ],
        "cbsTotal": float(resultado.cbs_total),
        "ibsTotal": float(resultado.ibs_total),
        "impostoSeletivoTotal": float(resultado.imposto_seletivo_total),
        "totalTributos": float(resultado.total_tributos),
        "creditos": {
            "recuperavel": float(resultado.creditos.recuperavel),
            "naoRecuperavel": float(resultado.creditos.nao_recuperavel),
            "total": float(resultado.creditos.total),
        },
        "comparativaSistemaAtual": (
            {
                "pis": float(resultado.comparativa_sistema_atual.pis),
                "cofins": float(resultado.comparativa_sistema_atual.cofins),
                "icms": float(resultado.comparativa_sistema_atual.icms),
                "iss": float(resultado.comparativa_sistema_atual.iss),
                "totalAtual": float(resultado.comparativa_sistema_atual.total_atual),
                "taxaEfetivaAtual": float(resultado.comparativa_sistema_atual.taxa_efetiva_atual),
                "novoTotal": float(resultado.comparativa_sistema_atual.novo_total),
                "taxaEfetivaNova": float(resultado.comparativa_sistema_atual.taxa_efetiva_nova),
                "delta": float(resultado.comparativa_sistema_atual.delta),
                "deltaPercentual": float(resultado.comparativa_sistema_atual.delta_percentual),
            }
            if resultado.comparativa_sistema_atual
            else None
        ),
    }
```

### 3. Atualizar Next.js para Chamar Python

**Arquivo: `app/api/tax-engine/v2/route.ts`**

```typescript
async function executarMotorPython(
  operacao: TaxCalculationInput
): Promise<ResultadoOperacao> {
  const response = await fetch("http://localhost:8000/api/tax-engine/calcular", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(operacao),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Erro no motor de cálculo");
  }

  const result = await response.json();
  return result.data;
}
```

### 4. Executar em Desenvolvimento

**Terminal 1 (Python):**
```bash
cd TaxLens
source venv/bin/activate
python -m uvicorn python_backend.main:app --reload --port 8000
```

**Terminal 2 (Next.js):**
```bash
npm run dev
```

---

## 🧪 Testar Integração

### Request de Teste

```bash
curl -X POST http://localhost:8000/api/tax-engine/calcular \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test-123",
    "versao": "0.0.1",
    "dhFatoGerador": "2026-03-28T14:30:00-03:00",
    "municipio": 4314902,
    "uf": "RS",
    "itens": [
      {
        "numero": 1,
        "ncm": "24021000",
        "cst": "000",
        "cClassTrib": "000001",
        "baseCalculo": 1000.00,
        "quantidade": 100,
        "unidade": "UN"
      }
    ]
  }'
```

### No Navegador (através Next.js)

```typescript
const operacao = {
  id: crypto.randomUUID(),
  versao: "0.0.1",
  dhFatoGerador: new Date().toISOString(),
  municipio: 4314902,
  uf: "RS",
  itens: [
    {
      numero: 1,
      ncm: "24021000",
      cst: "000",
      cClassTrib: "000001",
      baseCalculo: 1000,
    },
  ],
};

const response = await fetch("/api/tax-engine/v2", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(operacao),
});

const resultado = await response.json();
console.log(resultado.data);
```

---

## 📦 Deploy em Produção

### Docker (Recomendado)

**`docker-compose.yml`:**

```yaml
version: "3.9"

services:
  nextjs:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PYTHON_TAX_ENGINE_URL=http://python-engine:8000
    depends_on:
      - python-engine

  python-engine:
    build:
      context: .
      dockerfile: Dockerfile.python
    ports:
      - "8000:8000"
    environment:
      - PYTHONUNBUFFERED=1
```

**`Dockerfile.python`:**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY tax_engine/ /app/tax_engine/
COPY python_backend/ /app/python_backend/

CMD ["uvicorn", "python_backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Railway.app / Render.com / Vercel

Ambos suportam múltiplos serviços/idiomas simultaneamente.

---

## 🔍 Debugging

### Ver logs Python

```bash
# Terminal Python
python -m uvicorn python_backend.main:app --log-level debug
```

### Testar com ipython

```bash
from tax_engine import CalculadoraCbsIbs
from tax_engine.models import OperacaoConsumoBens, ItemOperacao
from datetime import datetime
from decimal import Decimal

calc = CalculadoraCbsIbs()
operacao = OperacaoConsumoBens(
    id="test",
    versao="0.0.1",
    dh_fato_gerador=datetime.now(),
    municipio=4314902,
    uf="RS",
    itens=[
        ItemOperacao(
            numero=1,
            cst="000",
            cclassif_trib="000001",
            base_calculo=Decimal("1000"),
        )
    ],
)

resultado = calc.calcular_operacao(operacao)
print(resultado)
```

---

## ✅ Checklist de Integração

- [ ] Python instalado (3.9+)
- [ ] `tax_engine/` criado com models.py, calculator.py, tables.py
- [ ] FastAPI server criado em `python_backend/main.py`
- [ ] Tipos TypeScript atualizados em `lib/types.ts`
- [ ] Endpoint v2 criado em `app/api/tax-engine/v2/route.ts`
- [ ] Testes manuais passando (curl + navegador)
- [ ] Docker configurado
- [ ] Deploy testado em staging

---

**Status:** 🚧 MVP em desenvolvimento
**Próximo:** Integração real com FastAPI

