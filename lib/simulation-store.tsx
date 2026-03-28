"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type { StoredSimulation, SimulationResult, SimulationInputsSnapshot } from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Store Types
// ─────────────────────────────────────────────────────────────────────────────

interface SimulationStoreState {
  simulations: StoredSimulation[];
  activeId: string | null;
  activeSimulation: StoredSimulation | null;
}

interface SimulationStoreActions {
  addSimulation(result: SimulationResult, inputs: SimulationInputsSnapshot): string;
  updateSimulation(
    id: string,
    patch: Partial<Pick<StoredSimulation, "name" | "inputs" | "result">>
  ): void;
  deleteSimulation(id: string): void;
  setActive(id: string): void;
}

type SimulationStore = SimulationStoreState & SimulationStoreActions;

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

const SimulationStoreContext = createContext<SimulationStore | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

export function SimulationStoreProvider({ children }: { children: React.ReactNode }) {
  const [simulations, setSimulations] = useState<StoredSimulation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("taxlens_simulations");
      const activeStored = localStorage.getItem("taxlens_active_sim");

      if (stored) {
        const parsedSims = JSON.parse(stored) as StoredSimulation[];
        setSimulations(parsedSims);

        if (activeStored && parsedSims.some((s) => s.id === activeStored)) {
          setActiveId(activeStored);
        } else if (parsedSims.length > 0) {
          setActiveId(parsedSims[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to load simulations from localStorage:", error);
    } finally {
      setMounted(true);
    }
  }, []);

  // Persist to localStorage whenever state changes
  const persistToStorage = useCallback((newSimulations: StoredSimulation[], newActiveId: string | null) => {
    try {
      localStorage.setItem("taxlens_simulations", JSON.stringify(newSimulations));
      localStorage.setItem("taxlens_active_sim", newActiveId || "");
    } catch (error) {
      console.error("Failed to persist simulations to localStorage:", error);
    }
  }, []);

  const addSimulation = useCallback(
    (result: SimulationResult, inputs: SimulationInputsSnapshot): string => {
      const newId = crypto.randomUUID();
      const now = new Date().toISOString();
      const defaultName = `Simulação ${simulations.length + 1}`;

      const newSim: StoredSimulation = {
        id: newId,
        name: defaultName,
        createdAt: now,
        updatedAt: now,
        inputs,
        result,
      };

      const newSimulations = [...simulations, newSim];
      setSimulations(newSimulations);
      setActiveId(newId);
      persistToStorage(newSimulations, newId);

      return newId;
    },
    [simulations.length, persistToStorage]
  );

  const updateSimulation = useCallback(
    (
      id: string,
      patch: Partial<Pick<StoredSimulation, "name" | "inputs" | "result">>
    ) => {
      const newSimulations = simulations.map((sim) =>
        sim.id === id
          ? {
              ...sim,
              ...patch,
              updatedAt: new Date().toISOString(),
            }
          : sim
      );
      setSimulations(newSimulations);
      persistToStorage(newSimulations, activeId);
    },
    [simulations, activeId, persistToStorage]
  );

  const deleteSimulation = useCallback(
    (id: string) => {
      const newSimulations = simulations.filter((sim) => sim.id !== id);
      let newActiveId = activeId;

      if (activeId === id) {
        // Deleting active sim: pick the most recent remaining
        newActiveId = newSimulations.length > 0 ? newSimulations[newSimulations.length - 1].id : null;
      }

      setSimulations(newSimulations);
      setActiveId(newActiveId);
      persistToStorage(newSimulations, newActiveId);
    },
    [simulations, activeId, persistToStorage]
  );

  const setActiveSimulation = useCallback(
    (id: string) => {
      if (simulations.some((s) => s.id === id)) {
        setActiveId(id);
        persistToStorage(simulations, id);
      }
    },
    [simulations, persistToStorage]
  );

  // Derived active simulation
  const activeSim = useMemo(
    () => simulations.find((s) => s.id === activeId) ?? null,
    [simulations, activeId]
  );

  const store: SimulationStore = {
    simulations,
    activeId,
    activeSimulation: activeSim,
    addSimulation,
    updateSimulation,
    deleteSimulation,
    setActive: setActiveSimulation,
  };

  return (
    <SimulationStoreContext.Provider value={store}>
      {mounted ? children : null}
    </SimulationStoreContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export function useSimulationStore(): SimulationStore {
  const context = useContext(SimulationStoreContext);
  if (!context) {
    throw new Error("useSimulationStore must be used within SimulationStoreProvider");
  }
  return context;
}
