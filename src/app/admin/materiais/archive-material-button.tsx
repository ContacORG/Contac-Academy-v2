"use client";

import { useTransition } from "react";
import { Archive, ArchiveRestore } from "lucide-react";
import { toggleMaterialArchivedAction } from "./actions";

export function ArchiveMaterialButton({
  materialId,
  archived,
}: {
  materialId: string;
  archived: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleMaterialArchivedAction(materialId, archived))}
      className="rounded p-1.5 text-muted transition hover:bg-surface-alt hover:text-foreground disabled:opacity-30"
      aria-label={archived ? "Restaurar material" : "Arquivar material"}
      title={archived ? "Restaurar" : "Arquivar"}
    >
      {archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
    </button>
  );
}
