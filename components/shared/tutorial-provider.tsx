"use client";

import React, { useEffect } from "react";
import { TutorialProvider, useTutorialStore } from "@/lib/tutorial-store";
import { useUserPreferences } from "@/lib/user-preferences";
import { getTutorialSteps } from "@/lib/tutorial-steps";
import { TutorialOverlay } from "@/components/shared/tutorial-overlay";

/**
 * Componente interno que detecta se deve iniciar o tutorial
 */
function TutorialInitializer({ children }: { children: React.ReactNode }) {
  const { startTutorial } = useTutorialStore();
  const { data, knowledgeLevel, tutorialCompleted, mounted } = useUserPreferences();

  useEffect(() => {
    // Esperar pela hidratação do localStorage
    if (!mounted || !data) return;

    // Se o onboarding foi completado e o tutorial ainda não foi feito, iniciar após 1s
    if (data.completedAt && !tutorialCompleted && knowledgeLevel) {
      const timer = setTimeout(() => {
        const steps = getTutorialSteps(knowledgeLevel);
        startTutorial(steps);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [mounted, data, tutorialCompleted, knowledgeLevel, startTutorial]);

  return (
    <>
      {children}
      <TutorialOverlay />
    </>
  );
}

/**
 * Wrapper que combina o TutorialProvider + TutorialInitializer + overlay
 * Use este componente no layout raiz do dashboard
 */
export function TutorialProviderWithInitializer({ children }: { children: React.ReactNode }) {
  return (
    <TutorialProvider>
      <TutorialInitializer>{children}</TutorialInitializer>
    </TutorialProvider>
  );
}
