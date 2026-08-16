"use client";

import { useActionState, useRef, useEffect } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { createCategoryAction, type CategoryState } from "./actions";

export function CreateCategoryForm({
  kind = "course",
  placeholder = "Nome da categoria (ex.: Societário)",
}: {
  kind?: "course" | "material";
  placeholder?: string;
}) {
  const [state, formAction, pending] = useActionState<CategoryState, FormData>(
    createCategoryAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset();
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <input type="hidden" name="kind" value={kind} />
      <input
        name="name"
        required
        placeholder={placeholder}
        className="flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
      />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Criando..." : "Adicionar categoria"}
      </button>
      <FormToast state={state} />
    </form>
  );
}
