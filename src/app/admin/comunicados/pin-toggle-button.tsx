"use client";

import { useTransition } from "react";
import { Pin, PinOff } from "lucide-react";
import { togglePinAction } from "./actions";

export function PinToggleButton({ announcementId, pinned }: { announcementId: string; pinned: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => togglePinAction(announcementId, pinned))}
      className="rounded p-1.5 text-muted transition hover:bg-surface-alt hover:text-foreground disabled:opacity-30"
      aria-label={pinned ? "Desafixar comunicado" : "Fixar comunicado no topo"}
      title={pinned ? "Desafixar" : "Fixar no topo"}
    >
      {pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
    </button>
  );
}
