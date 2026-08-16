"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormToast } from "@/components/ui/form-toast";
import { resetPasswordAction, type ResetState } from "./actions";

export function ResetForm({ token }: { token: string }) {
  const actionWithToken = resetPasswordAction.bind(null, token);
  const [state, formAction, pending] = useActionState<ResetState, FormData>(
    actionWithToken,
    undefined
  );

  if (state?.success) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-lg border border-success-soft bg-success-soft px-3.5 py-2.5 text-sm text-success">
          Senha redefinida com sucesso.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-[15px] font-semibold text-primary-foreground transition hover:bg-primary-strong"
        >
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-foreground">
          Nova senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Mínimo de 8 caracteres"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
          Confirmar nova senha
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-[15px] font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Redefinir senha"}
      </button>
    </form>
  );
}
