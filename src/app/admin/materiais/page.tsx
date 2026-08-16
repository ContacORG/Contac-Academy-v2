import { FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { CreateMaterialForm } from "./create-material-form";
import { DeleteMaterialButton } from "./delete-material-button";
import { ArchiveMaterialButton } from "./archive-material-button";

export default async function AdminMateriaisPage() {
  const [materials, courses, modules, categories] = await Promise.all([
    prisma.material.findMany({
      orderBy: { publishedAt: "desc" },
      include: { course: true, lesson: true },
    }),
    prisma.course.findMany({ orderBy: { title: "asc" } }),
    prisma.module.findMany({
      orderBy: { orderIndex: "asc" },
      include: { course: true, lessons: { orderBy: { orderIndex: "asc" } } },
    }),
    prisma.category.findMany({ where: { kind: "material" }, orderBy: { name: "asc" } }),
  ]);

  const lessonOptions = modules.flatMap((m) =>
    m.lessons.map((l) => ({ id: l.id, title: l.title, courseTitle: m.course.title }))
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Materiais
        </h1>
        <p className="mt-1 text-sm text-muted">
          PDFs, planilhas, apresentações e outros documentos de apoio.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Novo material</h2>
        <CreateMaterialForm
          courses={courses}
          lessons={lessonOptions}
          categories={categories.map((c) => c.name)}
        />
      </section>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-soft">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-faint">
              <th className="px-5 py-3 font-medium">Material</th>
              <th className="px-5 py-3 font-medium">Categoria</th>
              <th className="px-5 py-3 font-medium">Relacionado a</th>
              <th className="px-5 py-3 font-medium">Publicado em</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => (
              <tr
                key={m.id}
                className={`border-b border-border last:border-0 hover:bg-surface-alt ${
                  m.archived ? "opacity-60" : ""
                }`}
              >
                <td className="px-5 py-3.5">
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 font-medium text-foreground hover:text-primary"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-accent-strong" />
                    {m.title}
                    {m.archived && <Badge variant="neutral">Arquivado</Badge>}
                  </a>
                </td>
                <td className="px-5 py-3.5 text-muted">{m.category ?? "—"}</td>
                <td className="px-5 py-3.5 text-muted">
                  {m.lesson ? m.lesson.title : m.course ? m.course.title : "—"}
                </td>
                <td className="px-5 py-3.5 text-xs text-muted">
                  {m.publishedAt.toLocaleDateString("pt-BR")}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <ArchiveMaterialButton materialId={m.id} archived={m.archived} />
                    <DeleteMaterialButton materialId={m.id} materialTitle={m.title} />
                  </div>
                </td>
              </tr>
            ))}
            {materials.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">
                  Nenhum material publicado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
