"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteLessonFromEditor } from "./actions";

export function DeleteLessonButton({
  courseId,
  lessonId,
  lessonTitle,
}: {
  courseId: string;
  lessonId: string;
  lessonTitle: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir a aula "${lessonTitle}"?`)) {
          startTransition(() => {
            deleteLessonFromEditor(courseId, lessonId);
          });
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-critical-soft px-4 py-2.5 text-sm font-semibold text-critical transition hover:bg-critical-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Trash2 className="h-4 w-4" />
      {isPending ? "Excluindo..." : "Excluir aula"}
    </button>
  );
}
