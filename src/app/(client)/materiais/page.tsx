import Link from "next/link";
import { FileText } from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { getAccessibleCourseIds } from "@/lib/access";
import { MaterialLink } from "@/components/client/material-link";

export default async function MateriaisPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const session = await getEffectiveSession();
  const userId = session!.userId;
  const courseIds = await getAccessibleCourseIds(userId);

  const allMaterials = await prisma.material.findMany({
    where: {
      archived: false,
      OR: [
        { courseId: { in: courseIds } },
        { lesson: { module: { courseId: { in: courseIds } } } },
      ],
    },
    orderBy: { publishedAt: "desc" },
    include: { course: true },
  });

  const categories = [...new Set(allMaterials.map((m) => m.category).filter(Boolean))] as string[];
  const materials = categoria
    ? allMaterials.filter((m) => m.category === categoria)
    : allMaterials;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Biblioteca de Materiais
        </h1>
        <p className="mt-1 text-sm text-muted">
          PDFs, planilhas, apresentações e outros materiais de apoio dos seus cursos.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href="/materiais"
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              !categoria
                ? "bg-primary text-primary-foreground"
                : "bg-surface-alt text-muted hover:text-foreground"
            }`}
          >
            Todos
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={`/materiais?categoria=${encodeURIComponent(c)}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                categoria === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-alt text-muted hover:text-foreground"
              }`}
            >
              {c}
            </Link>
          ))}
        </div>
      )}

      {materials.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
          Nenhum material disponível nesta categoria.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {materials.map((m) => (
            <MaterialLink
              key={m.id}
              materialId={m.id}
              href={m.fileUrl}
              className="flex items-start gap-3 rounded-xl border border-border bg-surface shadow-soft p-4 transition hover:border-primary/40 hover:shadow-card"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-strong">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{m.title}</p>
                {m.description && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted">{m.description}</p>
                )}
                <div className="mt-1.5 flex items-center gap-2 text-xs text-faint">
                  <span className="uppercase">{m.fileType}</span>
                  {m.course && (
                    <>
                      <span>&middot;</span>
                      <span className="truncate">{m.course.title}</span>
                    </>
                  )}
                </div>
              </div>
            </MaterialLink>
          ))}
        </div>
      )}
    </div>
  );
}
