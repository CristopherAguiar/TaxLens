import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Painel Executivo",
  description: "Visão macro da carga tributária, KPIs e cronograma da Reforma Tributária.",
};

export default function DashboardPageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
