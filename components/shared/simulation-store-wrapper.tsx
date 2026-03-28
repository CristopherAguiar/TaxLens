"use client";

import { SimulationStoreProvider } from "@/lib/simulation-store";

export function SimulationStoreWrapper({ children }: { children: React.ReactNode }) {
  return <SimulationStoreProvider>{children}</SimulationStoreProvider>;
}
