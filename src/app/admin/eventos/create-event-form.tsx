"use client";

import { useActionState, useRef, useEffect, useState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { createEventAction, type EventState } from "./actions";

type CourseOption = { id: string; title: string };

export function CreateEventForm({ courses }: { courses: CourseOption[] }) {
  const [state, formAction, pending] = useActionState<EventState, FormData>(
    createEventAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [isOnline, setIsOnline] = useState(true);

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
          placeholder="Ex.: Bate-papo: Tributação da Alta Renda e Dividendos"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-foreground">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          placeholder="Entenda as principais mudanças e seus impactos..."
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="startsAt" className="text-sm font-medium text-foreground">
            Data e hora
          </label>
          <input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            required
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="courseId" className="text-sm font-medium text-foreground">
            Curso relacionado (opcional)
          </label>
          <select
            id="courseId"
            name="courseId"
            defaultValue=""
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Nenhum</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-foreground">
        <input
          type="checkbox"
          name="isOnline"
          checked={isOnline}
          onChange={(e) => setIsOnline(e.target.checked)}
          className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
        />
        Evento online
      </label>

      {isOnline ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="meetingUrl" className="text-sm font-medium text-foreground">
            Link da chamada
          </label>
          <input
            id="meetingUrl"
            name="meetingUrl"
            placeholder="https://..."
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="location" className="text-sm font-medium text-foreground">
            Local
          </label>
          <input
            id="location"
            name="location"
            placeholder="Endereço do encontro"
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
      )}

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Criando..." : "Criar evento"}
      </button>
    </form>
  );
}
