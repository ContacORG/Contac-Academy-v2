"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteMaterialAction } from "./actions";

export function DeleteMaterialButton({ materialId, materialTitle }: { materialId: string; materialTitle: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir o material "${materialTitle}"?`)) {
          startTransition(() => deleteMaterialAction(materialId));
        }
      }}
      className="rounded p-1.5 text-muted transition hover:bg-critical-soft hover:text-critical disabled:opacity-30"
      aria-label="Excluir material"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
