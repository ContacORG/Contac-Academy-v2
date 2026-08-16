"use client";

import { useTransition } from "react";
import { Archive, ArchiveRestore } from "lucide-react";
import { archiveCourseAction, restoreCourseAction } from "./actions";

export function ArchiveCourseButton({
  courseId,
  archived,
}: {
  courseId: string;
  archived: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  if (archived) {
    return (
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => restoreCourseAction(courseId))}
        className="inline-flex items-center gap-2 rounded-lg border border-success-soft px-4 py-2.5 text-sm font-semibold text-success transition hover:bg-success-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        <ArchiveRestore className="h-4 w-4" />
        {isPending ? "Restaurando..." : "Restaurar curso"}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm("Arquivar este curso? Ele deixará de aparecer para os clientes, mas todo o conteúdo é preservado e pode ser restaurado depois.")) {
          startTransition(() => archiveCourseAction(courseId));
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Archive className="h-4 w-4" />
      {isPending ? "Arquivando..." : "Arquivar curso"}
    </button>
  );
}
