"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteClientAction } from "./actions";

export function DeleteClientButton({ clientId, clientName }: { clientId: string; clientName: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir o cliente "${clientName}"? Essa ação não pode ser desfeita.`)) {
          startTransition(() => {
            deleteClientAction(clientId);
          });
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-critical-soft px-4 py-2.5 text-sm font-semibold text-critical transition hover:bg-critical-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Trash2 className="h-4 w-4" />
      {isPending ? "Excluindo..." : "Excluir cliente"}
    </button>
  );
}
