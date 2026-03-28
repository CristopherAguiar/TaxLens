import { Sidebar } from "@/components/shared/sidebar";
import { AIAssistantButton } from "@/components/shared/ai-assistant-button";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      <AIAssistantButton />
    </div>
  );
}
