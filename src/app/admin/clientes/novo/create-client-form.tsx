"use client";

import { useActionState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { TAX_REGIMES } from "@/lib/tax-regimes";
import { createClientAction, type CreateClientState } from "./actions";

export function CreateClientForm() {
  const [state, formAction, pending] = useActionState<CreateClientState, FormData>(
    createClientAction,
    undefined
  );

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Nome do responsável
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="Nome da pessoa que vai acessar"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          E-mail de acesso
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="cliente@empresa.com.br"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-foreground">
          Senha inicial
        </label>
        <input
          id="password"
          name="password"
          type="text"
          required
          minLength={8}
          placeholder="Mínimo de 8 caracteres"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
        <p className="text-xs text-faint">
          Compartilhe com o cliente por um canal seguro. Ele poderá alterá-la depois em Meu Perfil.
        </p>
      </div>

      <div className="border-t border-border pt-5">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-faint">
          Dados da empresa (opcional)
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="companyName" className="text-sm font-medium text-foreground">
              Razão social
            </label>
            <input
              id="companyName"
              name="companyName"
              placeholder="Razão social"
              className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tradeName" className="text-sm font-medium text-foreground">
              Nome fantasia
            </label>
            <input
              id="tradeName"
              name="tradeName"
              placeholder="Nome fantasia (opcional)"
              className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cnpj" className="text-sm font-medium text-foreground">
              CNPJ
            </label>
            <input
              id="cnpj"
              name="cnpj"
              placeholder="00.000.000/0000-00"
              className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          <label htmlFor="taxRegime" className="text-sm font-medium text-foreground">
            Regime tributário
          </label>
          <select
            id="taxRegime"
            name="taxRegime"
            defaultValue=""
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Não informado</option>
            {TAX_REGIMES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <p className="text-xs text-faint">
            Usado para recomendar conteúdos relevantes para a empresa do cliente.
          </p>
        </div>
      </div>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Cadastrando..." : "Cadastrar cliente"}
      </button>
    </form>
  );
}
