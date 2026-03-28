"use client";

import React, { createContext, useContext, useState } from "react";
import type { TutorialStepConfig } from "@/lib/types";

interface TutorialContextType {
  active: boolean;
  currentStepIndex: number;
  steps: TutorialStepConfig[];
  startTutorial: (steps: TutorialStepConfig[]) => void;
  nextStep: () => void;
  prevStep: () => void;
  endTutorial: () => void;
  skipTutorial: () => void;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

export function useTutorialStore() {
  const context = useContext(TutorialContext);
  if (!context) {
    throw new Error("useTutorialStore must be used within TutorialProvider");
  }
  return context;
}

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [steps, setSteps] = useState<TutorialStepConfig[]>([]);

  const startTutorial = (tutorialSteps: TutorialStepConfig[]) => {
    setSteps(tutorialSteps);
    setCurrentStepIndex(0);
    setActive(true);
  };

  const nextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      // Chegou ao final
      endTutorial();
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const endTutorial = () => {
    setActive(false);
    setCurrentStepIndex(0);
  };

  const skipTutorial = () => {
    endTutorial();
  };

  const value: TutorialContextType = {
    active,
    currentStepIndex,
    steps,
    startTutorial,
    nextStep,
    prevStep,
    endTutorial,
    skipTutorial,
  };

  return <TutorialContext.Provider value={value}>{children}</TutorialContext.Provider>;
}
