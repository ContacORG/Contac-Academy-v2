"use client";

import { useTransition } from "react";
import { ChevronUp, ChevronDown, Trash2 } from "lucide-react";
import { moveLessonAction, deleteLessonAction } from "./actions";

export function LessonControls({
  courseId,
  moduleId,
  lessonId,
  lessonTitle,
  canMoveUp,
  canMoveDown,
}: {
  courseId: string;
  moduleId: string;
  lessonId: string;
  lessonTitle: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        disabled={isPending || !canMoveUp}
        onClick={() => startTransition(() => moveLessonAction(courseId, moduleId, lessonId, "up"))}
        className="rounded p-1.5 text-muted transition hover:bg-surface-alt hover:text-foreground disabled:opacity-30"
        aria-label="Mover aula para cima"
      >
        <ChevronUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isPending || !canMoveDown}
        onClick={() => startTransition(() => moveLessonAction(courseId, moduleId, lessonId, "down"))}
        className="rounded p-1.5 text-muted transition hover:bg-surface-alt hover:text-foreground disabled:opacity-30"
        aria-label="Mover aula para baixo"
      >
        <ChevronDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          if (window.confirm(`Excluir a aula "${lessonTitle}"?`)) {
            startTransition(() => deleteLessonAction(courseId, lessonId));
          }
        }}
        className="rounded p-1.5 text-muted transition hover:bg-critical-soft hover:text-critical disabled:opacity-30"
        aria-label="Excluir aula"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
