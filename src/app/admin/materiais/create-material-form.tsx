"use client";

import { useActionState, useRef, useEffect } from "react";
import Link from "next/link";
import { FormToast } from "@/components/ui/form-toast";
import { createMaterialAction, type MaterialState } from "./actions";

type CourseOption = { id: string; title: string };
type LessonOption = { id: string; title: string; courseTitle: string };

export function CreateMaterialForm({
  courses,
  lessons,
  categories,
}: {
  courses: CourseOption[];
  lessons: LessonOption[];
  categories: string[];
}) {
  const [state, formAction, pending] = useActionState<MaterialState, FormData>(
    createMaterialAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset();
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium text-foreground">
            Título
          </label>
          <input
            id="title"
            name="title"
            required
            placeholder="Ex.: Guia rápido — IBS e CBS"
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="category" className="text-sm font-medium text-foreground">
              Categoria
            </label>
            <Link href="/admin/categorias" className="text-xs font-medium text-primary hover:underline">
              Gerenciar categorias
            </Link>
          </div>
          <select
            id="category"
            name="category"
            defaultValue=""
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-foreground">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="courseId" className="text-sm font-medium text-foreground">
            Curso relacionado
          </label>
          <select
            id="courseId"
            name="courseId"
            defaultValue=""
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Nenhum (biblioteca geral)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lessonId" className="text-sm font-medium text-foreground">
            Aula relacionada
          </label>
          <select
            id="lessonId"
            name="lessonId"
            defaultValue=""
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          >
            <option value="">Nenhuma</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.courseTitle} — {l.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="file" className="text-sm font-medium text-foreground">
          Arquivo
        </label>
        <input
          id="file"
          name="file"
          type="file"
          required
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition file:mr-3 file:rounded-md file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-strong focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
        <p className="text-xs text-faint">PDF, Word, Excel, PowerPoint, imagens e outros documentos.</p>
      </div>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando..." : "Enviar material"}
      </button>
    </form>
  );
}
