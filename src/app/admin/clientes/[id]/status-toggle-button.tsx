"use client";

import { useTransition } from "react";
import { Ban, CheckCircle2 } from "lucide-react";
import type { UserStatus } from "@prisma/client";
import { toggleClientStatus } from "./actions";

export function StatusToggleButton({
  clientId,
  status,
}: {
  clientId: string;
  status: UserStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const isActive = status === "ACTIVE";

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleClientStatus(clientId, isActive ? "ACTIVE" : "BLOCKED"))}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        isActive
          ? "border-critical-soft text-critical hover:bg-critical-soft"
          : "border-success-soft text-success hover:bg-success-soft"
      }`}
    >
      {isActive ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
      {isPending ? "Aplicando..." : isActive ? "Bloquear acesso" : "Desbloquear acesso"}
    </button>
  );
}
