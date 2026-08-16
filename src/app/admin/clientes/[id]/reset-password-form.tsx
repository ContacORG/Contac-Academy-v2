"use client";

import { useActionState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { resetClientPassword, type ActionState } from "./actions";

export function ResetPasswordForm({ clientId }: { clientId: string }) {
  const action = resetClientPassword.bind(null, clientId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <input
        name="newPassword"
        type="text"
        required
        minLength={8}
        placeholder="Nova senha (mín. 8 caracteres)"
        className="flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
      />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex shrink-0 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Redefinindo..." : "Redefinir senha"}
      </button>
      <FormToast state={state} />
    </form>
  );
}
