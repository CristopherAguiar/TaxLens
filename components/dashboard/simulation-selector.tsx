"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Plus } from "lucide-react";
import { useSimulationStore } from "@/lib/simulation-store";
import { formatDate, formatPercentage } from "@/lib/utils";

function SimulationCard({
  simulationId,
  isActive,
  onSelect,
  onDelete,
  onRename,
}: {
  simulationId: string;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: (name: string) => void;
}) {
  const { simulations } = useSimulationStore();
  const simulation = simulations.find((s) => s.id === simulationId);

  if (!simulation) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(simulation.name);

  const handleRename = () => {
    const trimmed = editName.trim();
    if (trimmed) {
      onRename(trimmed);
    } else {
      setEditName(simulation.name);
    }
    setIsEditing(false);
  };

  return (
    <div
      onClick={onSelect}
      className={`
        flex-shrink-0 w-56 rounded-lg border px-4 py-3 cursor-pointer
        transition-all duration-200 group
        ${
          isActive
            ? "border-[#00e5c4] bg-slate-900/60"
            : "border-white/10 bg-slate-900/30 hover:border-white/20 hover:bg-slate-900/50"
        }
      `}
    >
      {/* Header: Name + Delete button */}
      <div className="flex items-start justify-between gap-2 mb-2">
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") {
                setEditName(simulation.name);
                setIsEditing(false);
              }
            }}
            autoFocus
            className="flex-1 bg-slate-800 border border-white/20 rounded px-2 py-1 text-xs font-medium text-white focus:outline-none focus:border-[#00e5c4]"
          />
        ) : (
          <div className="flex-1 flex items-center gap-2">
            <h3
              onDoubleClick={() => setIsEditing(true)}
              className="text-xs font-semibold text-white truncate cursor-text hover:text-slate-300"
            >
              {simulation.name}
            </h3>
          </div>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 rounded text-red-500/60 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
          title="Excluir simulação"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Data + State */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
        <span>{formatDate(simulation.createdAt)}</span>
        <span className="font-mono text-slate-300">{simulation.inputs.estado}</span>
      </div>

      {/* Rate */}
      <div className="flex items-baseline gap-1">
        <span className="text-xs text-slate-400">Alíquota:</span>
        <span className="text-sm font-semibold text-white">
          {formatPercentage(simulation.result.reformaCarga)}
        </span>
      </div>
    </div>
  );
}

export function SimulationSelector() {
  const { simulations, activeId, setActive, deleteSimulation, updateSimulation } =
    useSimulationStore();

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta simulação?")) {
      deleteSimulation(id);
    }
  };

  const handleRename = (id: string, name: string) => {
    updateSimulation(id, { name });
  };

  if (simulations.length === 0) {
    return null;
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 px-1">
      {simulations.map((sim) => (
        <SimulationCard
          key={sim.id}
          simulationId={sim.id}
          isActive={sim.id === activeId}
          onSelect={() => setActive(sim.id)}
          onDelete={() => handleDelete(sim.id)}
          onRename={(name) => handleRename(sim.id, name)}
        />
      ))}

      {/* Add button */}
      <Link href="/simulacao" className="flex-shrink-0">
        <button
          className="
            flex items-center justify-center w-14 h-14 rounded-lg
            border border-dashed border-white/20
            hover:border-[#00e5c4] hover:bg-slate-900/50
            transition-colors
          "
          title="Nova simulação"
        >
          <Plus className="w-5 h-5 text-slate-400 hover:text-[#00e5c4]" />
        </button>
      </Link>
    </div>
  );
}
