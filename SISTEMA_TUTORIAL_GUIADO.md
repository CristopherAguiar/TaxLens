# Sistema de Tutorial Guiado + Nível de Conhecimento

## 📋 Resumo

Implementado um sistema completo de onboarding interativo com tutorial guiado (coach marks) e adaptação de linguagem baseada no nível de conhecimento do usuário.

---

## 🎯 Funcionalidades

### 1. **Nível de Conhecimento do Usuário**
- ✅ Capturado no onboarding: `iniciante | intermediario | avancado`
- ✅ Persistido em `localStorage["taxlens_onboarding"]`
- ✅ Gerenciado via hook `useUserPreferences()`

### 2. **Tutorial Guiado (Coach Marks)**
- ✅ 6 steps completos para iniciantes
- ✅ 3 steps reduzidos para intermediários e avançados
- ✅ Spotlight com highlight ao redor do elemento alvo
- ✅ Tooltip posicionável (top/bottom/left/right)
- ✅ Navegação: Voltar / Próximo / Concluir
- ✅ Opção de pular tutorial
- ✅ Inicia automaticamente 1s após entrar no dashboard (primeira vez)

### 3. **Adaptação de Linguagem**
- ✅ Labels verbosos para iniciantes
- ✅ Placeholders descritivos
- ✅ Helpers explicativos
- ✅ Linguagem técnica para avançados

### 4. **Gerenciamento de Preferências**
- ✅ Seção no perfil para editar nível
- ✅ Botão "Reiniciar tutorial"
- ✅ Mudança de nível reflete imediatamente na simulação

---

## 📁 Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `lib/user-preferences.ts` | Hook que lê/escreve preferências de usuário no localStorage |
| `lib/tutorial-store.tsx` | Context para estado do tutorial (active, currentStep, etc) |
| `lib/tutorial-steps.ts` | Definição dos 6 steps para iniciantes + 3 para outros níveis |
| `components/shared/tutorial-overlay.tsx` | Coach mark com spotlight + tooltip |
| `components/shared/tutorial-provider.tsx` | Provider + auto-iniciador do tutorial |

---

## 📁 Arquivos Modificados

| Arquivo | Mudanças |
|---------|----------|
| `lib/types.ts` | + `UserLevel`, `OnboardingData`, `TutorialStepConfig` |
| `app/(dashboard)/layout.tsx` | Wrap com `TutorialProviderWithInitializer` |
| `components/shared/sidebar.tsx` | + `data-tutorial-id` em cada nav item |
| `app/(dashboard)/dashboard/page.tsx` | + `data-tutorial-id="dashboard-kpi-grid"` |
| `app/(dashboard)/simulacao/page.tsx` | + Labels adaptativos por nível + hook useUserPreferences |
| `app/(dashboard)/perfil/page.tsx` | + Seção "Nível de Conhecimento" + "Reiniciar tutorial" |

---

## 🔄 Fluxo End-to-End

```
1. Usuário completa onboarding (step 4 = knowledgeLevel)
   ↓
2. Dados salvos em localStorage["taxlens_onboarding"]
   ↓
3. Usuário vai para /dashboard
   ↓
4. TutorialProvider monta
   ↓
5. Detecta tutorialCompleted=false && completedAt existe
   ↓
6. Após 1s: inicia tutorial com getTutorialSteps(knowledgeLevel)
   ↓
7. Spotlight + coach marks guiam o usuário
   ↓
8. Último step: endTutorial() → marca tutorialCompleted=true
   ↓
9. Simulação usa labels adaptativos baseado em knowledgeLevel
   ↓
10. Perfil permite editar nível + reiniciar tutorial
```

---

## 🎨 Visual do Tutorial

- **Overlay**: Fundo preto semitransparente (60%)
- **Spotlight**: Janela clara ao redor do elemento alvo com borda azul
- **Tooltip**: Card escuro com:
  - Título do step
  - Descrição explicativa
  - Botão "Pular" (X)
  - Contador "1 de 6"
  - Botões "Anterior" (condicional) / "Próximo" ou "Concluir"
  - Seta apontando para o elemento

---

## 🧪 Como Testar

### 1. **Tutorial Automático**
- Abrir o app em navegador privado (localStorage vazio)
- Completar onboarding selecionando `iniciante`
- Ir para /dashboard
- Após 1s, tutorial deve aparecer automaticamente

### 2. **Linguagem Adaptativa**
- Completar onboarding como `iniciante`
- Ir para /simulacao
- Labels devem ser verbosos e descritivos
- Repetir como `avancado` → labels técnicos e concisos

### 3. **Gerenciamento do Perfil**
- Ir para /perfil
- Ver nível atual destacado
- Clicar em outro nível → deve mudar imediatamente
- Clicar "Reiniciar tutorial" → tutorial deve reiniciar

### 4. **Persistência**
- Completar tutorial
- Reload da página → tutorial NÃO deve aparecer
- Ir para /perfil → clicar "Reiniciar tutorial" → tutorial reaparece

---

## 🔧 Customização

### Adicionar Novo Step
Editar `lib/tutorial-steps.ts`:
```ts
export const TUTORIAL_STEPS_INICIANTE: TutorialStepConfig[] = [
  // ... steps existentes
  {
    id: "novo-step",
    targetId: "meu-elemento",  // data-tutorial-id do elemento
    title: "Título",
    description: "Descrição...",
    position: "right",
    route: "/dashboard",  // opcional
  },
];
```

### Adicionar Novo Elemento para Tutorial
No componente:
```tsx
<div data-tutorial-id="meu-elemento">
  Conteúdo
</div>
```

### Adaptar Mais Labels
Editar `LABEL_BY_LEVEL` em `simulacao/page.tsx` e passar `labels` aos step components.

---

## ✅ Checklist de Implementação

- [x] Tipos criados (`UserLevel`, `TutorialStepConfig`, etc)
- [x] Hook `useUserPreferences` para ler/escrever dados
- [x] Context `TutorialStore` para estado do tutorial
- [x] 6 steps para iniciante, 3 para outros
- [x] Coach mark overlay com spotlight + tooltip
- [x] Auto-inicializador do tutorial (1s após mount)
- [x] Integração no layout principal
- [x] `data-tutorial-id` em sidebar
- [x] `data-tutorial-id` no dashboard
- [x] Labels adaptativos na simulação
- [x] Seção de nível no perfil
- [x] Botão "Reiniciar tutorial"

---

## 📚 Referências Rápidas

**Hook de Preferências:**
```ts
const { knowledgeLevel, isIniciante, updateLevel, resetTutorial } = useUserPreferences();
```

**Store de Tutorial:**
```ts
const { active, currentStepIndex, startTutorial, nextStep, endTutorial } = useTutorialStore();
```

**Steps Globais:**
```ts
const steps = getTutorialSteps("iniciante"); // ou "intermediario", "avancado"
```

---

## 🚀 Próximas Melhorias (Sugestões)

- [ ] Armazenar timestamp de quando tutorial foi completado
- [ ] Analytics: rastrear quantos usuários completam o tutorial
- [ ] Variar duração do delay inicial (mais longo se muitos modais abertos)
- [ ] Skip automático se usuário clica em elemento não-alvo
- [ ] Video integrável nos steps
- [ ] Suporte a breakpoints responsivos para mobile

---

**Criado em:** 2026-03-28
**Status:** ✅ Implementação Completa
