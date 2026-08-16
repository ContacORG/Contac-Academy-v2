"use client";

import { useTransition } from "react";
import { ChevronUp, ChevronDown, Trash2 } from "lucide-react";
import { moveModuleAction, deleteModuleAction } from "./actions";

export function ModuleControls({
  courseId,
  moduleId,
  moduleTitle,
  canMoveUp,
  canMoveDown,
}: {
  courseId: string;
  moduleId: string;
  moduleTitle: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        disabled={isPending || !canMoveUp}
        onClick={() => startTransition(() => moveModuleAction(courseId, moduleId, "up"))}
        className="rounded p-1.5 text-muted transition hover:bg-surface-alt hover:text-foreground disabled:opacity-30"
        aria-label="Mover módulo para cima"
      >
        <ChevronUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isPending || !canMoveDown}
        onClick={() => startTransition(() => moveModuleAction(courseId, moduleId, "down"))}
        className="rounded p-1.5 text-muted transition hover:bg-surface-alt hover:text-foreground disabled:opacity-30"
        aria-label="Mover módulo para baixo"
      >
        <ChevronDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          if (window.confirm(`Excluir o módulo "${moduleTitle}" e todas as suas aulas?`)) {
            startTransition(() => deleteModuleAction(courseId, moduleId));
          }
        }}
        className="rounded p-1.5 text-muted transition hover:bg-critical-soft hover:text-critical disabled:opacity-30"
        aria-label="Excluir módulo"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
