"use client";

import { useActionState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { TAX_REGIMES } from "@/lib/tax-regimes";
import { updateClientInfo, type ActionState } from "./actions";

export function EditInfoForm({
  clientId,
  name,
  email,
  companyName,
  tradeName,
  cnpj,
  taxRegime,
}: {
  clientId: string;
  name: string;
  email: string;
  companyName: string | null;
  tradeName: string | null;
  cnpj: string | null;
  taxRegime: string | null;
}) {
  const action = updateClientInfo.bind(null, clientId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Nome do responsável
          </label>
          <input
            id="name"
            name="name"
            defaultValue={name}
            required
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={email}
            required
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="companyName" className="text-sm font-medium text-foreground">
            Razão social
          </label>
          <input
            id="companyName"
            name="companyName"
            defaultValue={companyName ?? ""}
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
            defaultValue={tradeName ?? ""}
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
            defaultValue={cnpj ?? ""}
            placeholder="00.000.000/0000-00"
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="taxRegime" className="text-sm font-medium text-foreground">
          Regime tributário
        </label>
        <select
          id="taxRegime"
          name="taxRegime"
          defaultValue={taxRegime ?? ""}
          className="max-w-xs rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        >
          <option value="">Não informado</option>
          {TAX_REGIMES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar dados"}
      </button>
    </form>
  );
}
