"use client";

import { useTransition } from "react";
import { XCircle } from "lucide-react";
import { rejectRegistrationAction } from "./actions";

export function RejectButton({ userId, userName }: { userId: string; userName: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Rejeitar o cadastro de "${userName}"? O e-mail poderá se cadastrar novamente depois.`)) {
          startTransition(() => rejectRegistrationAction(userId));
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-critical-soft hover:text-critical disabled:cursor-not-allowed disabled:opacity-60"
    >
      <XCircle className="h-4 w-4" />
      {isPending ? "Rejeitando..." : "Rejeitar"}
    </button>
  );
}
