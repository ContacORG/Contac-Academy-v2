"use client";

import { useTransition } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { toggleLessonComplete } from "./actions";

export function CompleteButton({
  courseId,
  lessonId,
  initiallyComplete,
}: {
  courseId: string;
  lessonId: string;
  initiallyComplete: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(() => {
          toggleLessonComplete(courseId, lessonId, !initiallyComplete);
        })
      }
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        initiallyComplete
          ? "border border-success-soft bg-success-soft text-success"
          : "bg-primary text-primary-foreground hover:bg-primary-strong"
      }`}
    >
      {initiallyComplete ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <Circle className="h-4 w-4" />
      )}
      {initiallyComplete ? "Aula concluída" : "Marcar como concluída"}
    </button>
  );
}
