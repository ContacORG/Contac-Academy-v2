"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormToast } from "@/components/ui/form-toast";
import { loginAction, type LoginState } from "./actions";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    loginAction,
    undefined
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="voce@empresa.com.br"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Senha
          </label>
          <Link
            href="/esqueci-senha"
            className="text-xs font-medium text-accent-strong hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2.5 text-[15px] font-semibold text-accent-foreground transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
