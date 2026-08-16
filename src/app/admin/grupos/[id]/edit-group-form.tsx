"use client";

import { useActionState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { updateGroupAction, type GroupState } from "../actions";

export function EditGroupForm({
  groupId,
  name,
  description,
}: {
  groupId: string;
  name: string;
  description: string | null;
}) {
  const action = updateGroupAction.bind(null, groupId);
  const [state, formAction, pending] = useActionState<GroupState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Nome do grupo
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
          <label htmlFor="description" className="text-sm font-medium text-foreground">
            Descrição
          </label>
          <input
            id="description"
            name="description"
            defaultValue={description ?? ""}
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
      </div>
      <FormToast state={state} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar grupo"}
      </button>
    </form>
  );
}
