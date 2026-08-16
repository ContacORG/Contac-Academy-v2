"use client";

import { useActionState, useRef, useEffect } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/announcement-categories";
import { createAnnouncementAction, type AnnouncementState } from "./actions";

export function CreateAnnouncementForm() {
  const [state, formAction, pending] = useActionState<AnnouncementState, FormData>(
    createAnnouncementAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset();
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          Título
        </label>
        <input
          id="title"
          name="title"
          required
          placeholder="Ex.: Nova aula sobre a regulamentação da Reforma Tributária"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="body" className="text-sm font-medium text-foreground">
          Texto
        </label>
        <textarea
          id="body"
          name="body"
          rows={3}
          required
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="category" className="text-sm font-medium text-foreground">
          Categoria
        </label>
        <select
          id="category"
          name="category"
          defaultValue=""
          className="max-w-xs rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        >
          <option value="">Sem categoria</option>
          {ANNOUNCEMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="linkUrl" className="text-sm font-medium text-foreground">
            Link relacionado (opcional)
          </label>
          <input
            id="linkUrl"
            name="linkUrl"
            placeholder="/meus-cursos"
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="expiresAt" className="text-sm font-medium text-foreground">
            Expira em (opcional)
          </label>
          <input
            id="expiresAt"
            name="expiresAt"
            type="date"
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
        {pending ? "Publicando..." : "Publicar comunicado"}
      </button>
    </form>
  );
}
