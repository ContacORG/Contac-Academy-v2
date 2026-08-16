"use client";

import { useActionState, useRef, useEffect } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { createGroupAction, type GroupState } from "./actions";

export function CreateGroupForm() {
  const [state, formAction, pending] = useActionState<GroupState, FormData>(
    createGroupAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset();
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <input
        name="name"
        required
        placeholder="Nome do grupo (ex.: Lucro Real)"
        className="flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
      />
      <input
        name="description"
        placeholder="Descrição (opcional)"
        className="flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
      />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Criando..." : "Criar grupo"}
      </button>
      <FormToast state={state} />
    </form>
  );
}
