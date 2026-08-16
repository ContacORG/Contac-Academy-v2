"use client";

import { useActionState, useRef, useEffect, useState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/announcement-categories";
import { createAnnouncementAction, type AnnouncementState } from "./actions";

export function CreateAnnouncementForm({
  groups,
  clients,
}: {
  groups: { id: string; name: string }[];
  clients: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState<AnnouncementState, FormData>(
    createAnnouncementAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [audience, setAudience] = useState("todos");

  useEffect(() => {
    if (!pending && !state?.error) {
      formRef.current?.reset();
    }
  }, [pending, state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      onReset={() => setAudience("todos")}
      className="flex flex-col gap-4"
    >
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

      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium text-foreground">Destinatários</p>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-1.5 text-sm text-foreground">
            <input
              type="radio"
              name="audience"
              value="todos"
              checked={audience === "todos"}
              onChange={() => setAudience("todos")}
              className="h-4 w-4 border-border text-primary focus:ring-primary-soft"
            />
            Todos os clientes
          </label>
          <label className="flex items-center gap-1.5 text-sm text-foreground">
            <input
              type="radio"
              name="audience"
              value="grupo"
              checked={audience === "grupo"}
              onChange={() => setAudience("grupo")}
              className="h-4 w-4 border-border text-primary focus:ring-primary-soft"
            />
            Grupo específico
          </label>
          <label className="flex items-center gap-1.5 text-sm text-foreground">
            <input
              type="radio"
              name="audience"
              value="cliente"
              checked={audience === "cliente"}
              onChange={() => setAudience("cliente")}
              className="h-4 w-4 border-border text-primary focus:ring-primary-soft"
            />
            Cliente específico
          </label>
        </div>
        {audience === "grupo" && (
          <select
            name="groupId"
            required
            className="max-w-xs rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Selecione um grupo</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}
        {audience === "cliente" && (
          <select
            name="targetUserId"
            required
            className="max-w-xs rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Selecione um cliente</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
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
        <div className="flex flex-col gap-1.5">
          <label htmlFor="publishAt" className="text-sm font-medium text-foreground">
            Agendar publicação (opcional)
          </label>
          <input
            id="publishAt"
            name="publishAt"
            type="datetime-local"
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
          <p className="text-xs text-faint">Deixe em branco para publicar imediatamente.</p>
        </div>
        <label className="mt-6 flex items-center gap-1.5 text-sm text-foreground">
          <input
            type="checkbox"
            name="pinned"
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
          />
          Fixar no topo
        </label>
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
