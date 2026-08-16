"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset, type ForgotState } from "./actions";

export function ForgotForm() {
  const [state, formAction, pending] = useActionState<ForgotState, FormData>(
    requestPasswordReset,
    undefined
  );

  if (state?.submitted) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-lg border border-success-soft bg-success-soft px-3.5 py-2.5 text-sm text-success">
          Se o e-mail informado estiver cadastrado, as instruções de redefinição
          foram geradas.
        </p>
        {state.resetUrl && (
          <div className="rounded-lg border border-accent-soft bg-accent-soft px-3.5 py-3 text-sm text-accent-strong">
            <p className="mb-1 font-semibold">Ambiente local — sem envio de e-mail</p>
            <p className="mb-2 text-foreground/80">
              Use o link abaixo para definir a nova senha:
            </p>
            <Link
              href={state.resetUrl}
              className="break-all font-medium text-primary underline"
            >
              {state.resetUrl}
            </Link>
          </div>
        )}
        <Link
          href="/login"
          className="text-sm font-medium text-primary hover:underline"
        >
          Voltar para o login
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          E-mail cadastrado
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="voce@empresa.com.br"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-[15px] font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando..." : "Enviar instruções"}
      </button>

      <Link
        href="/login"
        className="text-center text-sm font-medium text-muted hover:text-primary hover:underline"
      >
        Voltar para o login
      </Link>
    </form>
  );
}
