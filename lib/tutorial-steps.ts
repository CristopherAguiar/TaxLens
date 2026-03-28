import type { TutorialStepConfig } from "@/lib/types";

/**
 * Steps completo do tutorial para usuários iniciantes
 */
export const TUTORIAL_STEPS_INICIANTE: TutorialStepConfig[] = [
  {
    id: "welcome",
    targetId: "sidebar-dashboard",
    title: "Bem-vindo ao TaxLens! 👋",
    description:
      "Aqui no Painel Executivo você vê um resumo da sua carga tributária estimada na Reforma Tributária. Vamos aprender a usar a plataforma juntos?",
    position: "right",
    route: "/dashboard",
  },
  {
    id: "nav-simulacao",
    targetId: "sidebar-simulacao",
    title: "Crie uma Nova Simulação",
    description:
      "Clique aqui para simular sua empresa na Reforma Tributária. Você informará dados da sua empresa e receberá uma análise personalizada.",
    position: "right",
  },
  {
    id: "kpi-cards",
    targetId: "dashboard-kpi-grid",
    title: "Seus Indicadores Tributários",
    description:
      "Estes cards mostram sua carga tributária estimada na Reforma e a comparação com o sistema atual. Quanto menor, melhor para seu negócio!",
    position: "bottom",
    route: "/dashboard",
  },
  {
    id: "assistente",
    targetId: "sidebar-assistente",
    title: "Assistente IA",
    description:
      "Dúvidas sobre a Reforma Tributária? Este assistente explica tudo em linguagem simples e responde suas perguntas.",
    position: "right",
  },
  {
    id: "perfil",
    targetId: "sidebar-perfil",
    title: "Seu Perfil e Preferências",
    description:
      "Aqui você ajusta suas preferências, vê seu histórico de simulações e pode reiniciar este tutorial a qualquer momento.",
    position: "right",
  },
];

/**
 * Steps reduzido para usuários intermediários e avançados
 */
export const TUTORIAL_STEPS_REDUZIDO: TutorialStepConfig[] = [
  {
    id: "quick-sim",
    targetId: "sidebar-simulacao",
    title: "Nova Simulação",
    description: "Acesse aqui para simular sua empresa na Reforma Tributária.",
    position: "right",
  },
  {
    id: "quick-dashboard",
    targetId: "dashboard-kpi-grid",
    title: "Indicadores",
    description: "Acompanhe sua carga tributária estimada versus o sistema atual.",
    position: "bottom",
    route: "/dashboard",
  },
  {
    id: "quick-perfil",
    targetId: "sidebar-perfil",
    title: "Preferências",
    description: "Configure suas preferências e acesse seu histórico de simulações.",
    position: "right",
  },
];

/**
 * Retorna os steps apropriados para o nível do usuário
 */
export function getTutorialSteps(level: "iniciante" | "intermediario" | "avancado") {
  return level === "iniciante" ? TUTORIAL_STEPS_INICIANTE : TUTORIAL_STEPS_REDUZIDO;
}
