import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TaxLens — A Reforma Tributária, Traduzida em Dados",
    template: "%s | TaxLens",
  },
  description:
    "Plataforma SaaS de simulação e análise da Reforma Tributária Brasileira. CBS, IBS e Imposto Seletivo com insights de negócio acionáveis.",
  keywords: ["reforma tributária", "CBS", "IBS", "imposto seletivo", "simulador fiscal", "TaxLens"],
  authors: [{ name: "TaxLens" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: "TaxLens — A Reforma Tributária, Traduzida em Dados",
    description: "Simule o impacto da Reforma Tributária no seu negócio com precisão e insights acionáveis.",
    siteName: "TaxLens",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e3a8a",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={cn("h-full", inter.variable, jetbrainsMono.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
