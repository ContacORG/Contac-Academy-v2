"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteGroupAction } from "../actions";

export function DeleteGroupButton({ groupId, groupName }: { groupId: string; groupName: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir o grupo "${groupName}"? Os clientes não serão excluídos.`)) {
          startTransition(() => {
            deleteGroupAction(groupId);
          });
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-critical-soft px-4 py-2.5 text-sm font-semibold text-critical transition hover:bg-critical-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Trash2 className="h-4 w-4" />
      {isPending ? "Excluindo..." : "Excluir grupo"}
    </button>
  );
}
