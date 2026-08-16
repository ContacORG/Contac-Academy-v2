"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormToast } from "@/components/ui/form-toast";
import { TAX_REGIMES } from "@/lib/tax-regimes";
import { updateCourseInfo, type CourseFormState } from "./actions";

export function CourseInfoForm({
  courseId,
  title,
  description,
  coverImageUrl,
  category,
  targetRegimes,
  categories,
}: {
  courseId: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  category: string | null;
  targetRegimes: string | null;
  categories: string[];
}) {
  const selectedRegimes = new Set((targetRegimes ?? "").split(",").filter(Boolean));
  const action = updateCourseInfo.bind(null, courseId);
  const [state, formAction, pending] = useActionState<CourseFormState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          Título
        </label>
        <input
          id="title"
          name="title"
          defaultValue={title}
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
          defaultValue={description ?? ""}
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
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
          defaultValue={category ?? ""}
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        >
          <option value="">Geral</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <p className="text-xs text-faint">
          Define a cor da capa do curso exibida para os clientes.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground">Imagem de capa</label>
        {coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImageUrl}
            alt="Capa atual do curso"
            className="h-32 w-full rounded-lg border border-border object-cover"
          />
        )}
        <input
          id="coverImageFile"
          name="coverImageFile"
          type="file"
          accept="image/*"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition file:mr-3 file:rounded-md file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary-strong focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
        {coverImageUrl && (
          <label className="flex items-center gap-1.5 text-sm text-foreground">
            <input
              type="checkbox"
              name="removeCoverImage"
              className="h-4 w-4 rounded border-border text-critical focus:ring-critical"
            />
            Remover capa atual
          </label>
        )}
        <p className="text-xs text-faint">
          Se não houver imagem, o curso usa uma capa colorida gerada a partir da categoria.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium text-foreground">Recomendado para</p>
        <div className="flex flex-wrap gap-3">
          {TAX_REGIMES.map((r) => (
            <label key={r} className="flex items-center gap-1.5 text-sm text-foreground">
              <input
                type="checkbox"
                name="targetRegimes"
                value={r}
                defaultChecked={selectedRegimes.has(r)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
              />
              {r}
            </label>
          ))}
        </div>
        <p className="text-xs text-faint">
          Clientes desses regimes verão este curso na seção &ldquo;Recomendado para você&rdquo;.
        </p>
      </div>
      <FormToast state={state} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar curso"}
      </button>
    </form>
  );
}
