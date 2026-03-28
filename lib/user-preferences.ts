"use client";

import { useState, useEffect } from "react";
import type { OnboardingData, UserLevel } from "@/lib/types";

/**
 * Hook que lê e gerencia preferências de usuário armazenadas no localStorage
 * A partir dos dados do onboarding (knowledgeLevel, etc.)
 */
export function useUserPreferences() {
  const [data, setData] = useState<OnboardingData | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("taxlens_onboarding");
    if (raw) {
      try {
        setData(JSON.parse(raw));
      } catch (e) {
        console.error("Failed to parse taxlens_onboarding:", e);
      }
    }
    setMounted(true);
  }, []);

  /**
   * Atualiza o nível de conhecimento do usuário
   */
  const updateLevel = (level: UserLevel) => {
    if (!data) return;
    const updated = { ...data, knowledgeLevel: level };
    setData(updated);
    localStorage.setItem("taxlens_onboarding", JSON.stringify(updated));
  };

  /**
   * Marca o tutorial como concluído
   */
  const markTutorialCompleted = () => {
    if (!data) return;
    const updated = { ...data, tutorialCompleted: true };
    setData(updated);
    localStorage.setItem("taxlens_onboarding", JSON.stringify(updated));
  };

  /**
   * Reseta o tutorial para que ele apareça novamente
   */
  const resetTutorial = () => {
    if (!data) return;
    const updated = { ...data, tutorialCompleted: false };
    setData(updated);
    localStorage.setItem("taxlens_onboarding", JSON.stringify(updated));
  };

  return {
    data,
    mounted,
    knowledgeLevel: data?.knowledgeLevel,
    isIniciante: data?.knowledgeLevel === "iniciante",
    isIntermediario: data?.knowledgeLevel === "intermediario",
    isAvancado: data?.knowledgeLevel === "avancado",
    tutorialCompleted: data?.tutorialCompleted ?? false,
    updateLevel,
    markTutorialCompleted,
    resetTutorial,
  };
}
