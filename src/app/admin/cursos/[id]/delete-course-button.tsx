"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteCourseAction } from "./actions";

export function DeleteCourseButton({ courseId, courseTitle }: { courseId: string; courseTitle: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir o curso "${courseTitle}" e todo o seu conteúdo?`)) {
          startTransition(() => {
            deleteCourseAction(courseId);
          });
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-critical-soft px-4 py-2.5 text-sm font-semibold text-critical transition hover:bg-critical-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Trash2 className="h-4 w-4" />
      {isPending ? "Excluindo..." : "Excluir curso"}
    </button>
  );
}
