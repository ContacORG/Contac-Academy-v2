import Link from "next/link";
import { Plus, Tags } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { getCourseTheme } from "@/lib/course-themes";

export default async function CursosPage() {
  const courses = await prisma.course.findMany({
    orderBy: { updatedAt: "desc" },
    include: { modules: { include: { lessons: true } } },
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
            Cursos
          </h1>
          <p className="mt-1 text-sm text-muted">
            {courses.length} curso{courses.length === 1 ? "" : "s"} cadastrado
            {courses.length === 1 ? "" : "s"}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/admin/categorias"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-alt"
          >
            <Tags className="h-4 w-4" /> Categorias
          </Link>
          <Link
            href="/admin/cursos/novo"
            className="inline-flex items-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
          >
            <Plus className="h-4 w-4" /> Novo curso
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => {
          const lessonCount = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
          const theme = getCourseTheme(course.category);
          return (
            <Link
              key={course.id}
              href={`/admin/cursos/${course.id}`}
              className={`flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-soft transition hover:border-primary/40 hover:shadow-card ${
                course.status === "ARCHIVED" ? "opacity-60" : ""
              }`}
            >
              <div className="relative h-20" style={{ background: theme.gradient }}>
                {course.coverImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.coverImageUrl}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold text-foreground">{course.title}</h2>
                  {course.status === "PUBLISHED" && <Badge variant="success">Publicado</Badge>}
                  {course.status === "DRAFT" && <Badge variant="neutral">Rascunho</Badge>}
                  {course.status === "ARCHIVED" && <Badge variant="neutral">Arquivado</Badge>}
                </div>
                <span className="w-fit rounded-full bg-surface-alt px-2.5 py-0.5 text-[11px] font-medium text-muted">
                  {theme.label}
                </span>
                {course.description && (
                  <p className="line-clamp-2 text-sm text-muted">{course.description}</p>
                )}
                <p className="mt-auto text-xs text-faint">
                  {course.modules.length} módulo(s) · {lessonCount} aula(s)
                </p>
              </div>
            </Link>
          );
        })}
        {courses.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
            Nenhum curso cadastrado ainda.
          </p>
        )}
      </div>
    </div>
  );
}
