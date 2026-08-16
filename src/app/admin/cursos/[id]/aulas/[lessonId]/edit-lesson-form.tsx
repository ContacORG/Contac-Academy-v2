"use client";

import { useActionState } from "react";
import { ShieldCheck, PlayCircle, Link2, Upload } from "lucide-react";
import { FormToast } from "@/components/ui/form-toast";
import { updateLessonAction, type LessonFormState } from "./actions";
import type { Lesson } from "@prisma/client";

function currentVideoLabel(lesson: Lesson) {
  if (!lesson.videoUrl) return "Nenhum vídeo definido ainda.";
  if (lesson.videoProvider === "youtube") return `YouTube (ID: ${lesson.videoUrl})`;
  if (lesson.videoProvider === "vimeo") return `Vimeo (ID: ${lesson.videoUrl})`;
  if (/^https?:\/\//.test(lesson.videoUrl)) return "Link direto de arquivo externo.";
  return "Arquivo enviado — protegido, sem link de download.";
}

export function EditLessonForm({ courseId, lesson }: { courseId: string; lesson: Lesson }) {
  const action = updateLessonAction.bind(null, courseId, lesson.id);
  const [state, formAction, pending] = useActionState<LessonFormState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          Título
        </label>
        <input
          id="title"
          name="title"
          defaultValue={lesson.title}
          required
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-foreground">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={lesson.description ?? ""}
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface-alt p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <PlayCircle className="h-4 w-4 text-primary" />
          Vídeo da aula
        </div>
        <p className="text-xs text-muted">
          Atual: <span className="font-medium text-foreground">{currentVideoLabel(lesson)}</span>
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="videoLink" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Link2 className="h-3.5 w-3.5" /> Colar link do vídeo
          </label>
          <input
            id="videoLink"
            name="videoLink"
            placeholder="Link do YouTube, do Vimeo ou de um arquivo de vídeo (.mp4)"
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
          <p className="text-xs text-faint">
            Detectamos automaticamente se é YouTube, Vimeo ou um link direto — não precisa
            escolher nada, só colar o link aqui.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-faint">ou</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="videoFile" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Upload className="h-3.5 w-3.5" /> Enviar arquivo de vídeo
          </label>
          <input
            id="videoFile"
            name="videoFile"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-strong"
          />
          <div className="mt-1 flex items-start gap-2 text-xs text-muted">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
            <span>
              Arquivos enviados aqui ficam protegidos: só tocam dentro da plataforma para
              clientes com acesso ao curso, sem link de download direto.
            </span>
          </div>
        </div>

        {lesson.videoUrl && (
          <label className="flex items-center gap-2.5 border-t border-border pt-3 text-sm text-critical">
            <input
              type="checkbox"
              name="removeVideo"
              className="h-4 w-4 rounded border-border text-critical focus:ring-critical-soft"
            />
            Remover o vídeo atual desta aula
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="thumbnailUrl" className="text-sm font-medium text-foreground">
            Thumbnail (URL da imagem)
          </label>
          <input
            id="thumbnailUrl"
            name="thumbnailUrl"
            defaultValue={lesson.thumbnailUrl ?? ""}
            placeholder="https://..."
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="durationMinutes" className="text-sm font-medium text-foreground">
            Duração (minutos)
          </label>
          <input
            id="durationMinutes"
            name="durationMinutes"
            type="number"
            min={0}
            step="0.5"
            defaultValue={(lesson.durationSeconds / 60).toFixed(1)}
            className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-foreground">Status</legend>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="radio"
            name="status"
            value="DRAFT"
            defaultChecked={lesson.status === "DRAFT"}
            className="h-4 w-4 border-border text-primary focus:ring-primary-soft"
          />
          Rascunho (não visível para clientes)
        </label>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="radio"
            name="status"
            value="PUBLISHED"
            defaultChecked={lesson.status === "PUBLISHED"}
            className="h-4 w-4 border-border text-primary focus:ring-primary-soft"
          />
          Publicada
        </label>
      </fieldset>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar aula"}
      </button>
    </form>
  );
}
