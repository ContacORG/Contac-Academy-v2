"use client";

import { useTransition } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toggleCourseStatus } from "./actions";

export function CourseStatusToggle({
  courseId,
  status,
}: {
  courseId: string;
  status: "DRAFT" | "PUBLISHED";
}) {
  const [isPending, startTransition] = useTransition();
  const isPublished = status === "PUBLISHED";

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleCourseStatus(courseId, status))}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        isPublished
          ? "border-border text-muted hover:bg-surface-alt"
          : "border-success-soft text-success hover:bg-success-soft"
      }`}
    >
      {isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      {isPending ? "Aplicando..." : isPublished ? "Voltar para rascunho" : "Publicar curso"}
    </button>
  );
}
