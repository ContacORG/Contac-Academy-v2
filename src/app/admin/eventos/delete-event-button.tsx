"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteEventAction } from "./actions";

export function DeleteEventButton({ eventId, eventTitle }: { eventId: string; eventTitle: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir o evento "${eventTitle}"?`)) {
          startTransition(() => deleteEventAction(eventId));
        }
      }}
      className="rounded p-1.5 text-muted transition hover:bg-critical-soft hover:text-critical disabled:opacity-30"
      aria-label="Excluir evento"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
