import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus, PlayCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { CourseInfoForm } from "./course-info-form";
import { CourseStatusToggle } from "./course-status-toggle";
import { ArchiveCourseButton } from "./archive-course-button";
import { DeleteCourseButton } from "./delete-course-button";
import { ModuleControls } from "./module-controls";
import { LessonControls } from "./lesson-controls";
import { createModuleAction, createLessonAction, updateCourseAccess } from "./actions";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      modules: {
        orderBy: { orderIndex: "asc" },
        include: { lessons: { orderBy: { orderIndex: "asc" } } },
      },
    },
  });
  if (!course) notFound();

  const [allGroups, allClients, access, categories] = await Promise.all([
    prisma.clientGroup.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ where: { role: "CLIENT" }, orderBy: { name: "asc" } }),
    prisma.courseAccess.findMany({ where: { courseId: id } }),
    prisma.category.findMany({ where: { kind: "course" }, orderBy: { name: "asc" } }),
  ]);
  const grantedGroupIds = new Set(access.filter((a) => a.groupId).map((a) => a.groupId));
  const grantedUserIds = new Set(access.filter((a) => a.userId).map((a) => a.userId));

  const updateAccessAction = updateCourseAccess.bind(null, id);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Link
        href="/admin/cursos"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Cursos
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2.5">
            <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
              {course.title}
            </h1>
            {course.status === "PUBLISHED" && <Badge variant="success">Publicado</Badge>}
            {course.status === "DRAFT" && <Badge variant="neutral">Rascunho</Badge>}
            {course.status === "ARCHIVED" && <Badge variant="neutral">Arquivado</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {course.status !== "ARCHIVED" && (
            <CourseStatusToggle courseId={course.id} status={course.status} />
          )}
          <ArchiveCourseButton courseId={course.id} archived={course.status === "ARCHIVED"} />
          <DeleteCourseButton courseId={course.id} courseTitle={course.title} />
        </div>
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-base font-semibold text-foreground">Informações do curso</h2>
        <CourseInfoForm
          courseId={course.id}
          title={course.title}
          description={course.description}
          coverImageUrl={course.coverImageUrl}
          category={course.category}
          targetRegimes={course.targetRegimes}
          categories={categories.map((c) => c.name)}
        />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Módulos e aulas</h2>
        </div>

        {course.modules.map((module, moduleIdx) => (
          <div key={module.id} className="overflow-hidden rounded-xl border border-border bg-surface shadow-soft">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-alt px-5 py-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-faint">
                  Módulo {moduleIdx + 1}
                </p>
                <h3 className="font-semibold text-foreground">{module.title}</h3>
              </div>
              <ModuleControls
                courseId={course.id}
                moduleId={module.id}
                moduleTitle={module.title}
                canMoveUp={moduleIdx > 0}
                canMoveDown={moduleIdx < course.modules.length - 1}
              />
            </div>

            <div className="flex flex-col divide-y divide-border">
              {module.lessons.map((lesson, lessonIdx) => (
                <div key={lesson.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <PlayCircle className="h-4 w-4 shrink-0 text-primary" />
                  <Link
                    href={`/admin/cursos/${course.id}/aulas/${lesson.id}`}
                    className="flex-1 truncate font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {lesson.title}
                  </Link>
                  {lesson.status === "PUBLISHED" ? (
                    <Badge variant="success">Publicada</Badge>
                  ) : (
                    <Badge variant="neutral">Rascunho</Badge>
                  )}
                  <LessonControls
                    courseId={course.id}
                    moduleId={module.id}
                    lessonId={lesson.id}
                    lessonTitle={lesson.title}
                    canMoveUp={lessonIdx > 0}
                    canMoveDown={lessonIdx < module.lessons.length - 1}
                  />
                </div>
              ))}
            </div>

            <form
              action={createLessonAction.bind(null, course.id, module.id)}
              className="flex flex-col items-stretch gap-2 border-t border-border p-3 sm:flex-row sm:items-center"
            >
              <input
                name="title"
                required
                placeholder="Título da nova aula"
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface-alt"
              >
                <Plus className="h-4 w-4" /> Adicionar aula
              </button>
            </form>
          </div>
        ))}

        <form
          action={createModuleAction.bind(null, course.id)}
          className="flex flex-col items-stretch gap-2 rounded-xl border border-dashed border-border p-4 sm:flex-row sm:items-center"
        >
          <input
            name="title"
            required
            placeholder="Título do novo módulo"
            className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-faint outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
          >
            <Plus className="h-4 w-4" /> Adicionar módulo
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Liberar acesso</h2>
        <p className="mb-4 text-sm text-muted">
          Selecione quais clientes e grupos podem visualizar este curso.
        </p>
        <form action={updateAccessAction} className="flex flex-col gap-6">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
              Grupos de clientes
            </p>
            <div className="flex flex-col gap-2">
              {allGroups.map((group) => (
                <label key={group.id} className="flex items-center gap-2.5 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="groupIds"
                    value={group.id}
                    defaultChecked={grantedGroupIds.has(group.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
                  />
                  {group.name}
                </label>
              ))}
              {allGroups.length === 0 && (
                <p className="text-sm text-faint">Nenhum grupo cadastrado ainda.</p>
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
              Clientes individuais
            </p>
            <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
              {allClients.map((client) => (
                <label key={client.id} className="flex items-center gap-2.5 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="userIds"
                    value={client.id}
                    defaultChecked={grantedUserIds.has(client.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
                  />
                  {client.name}
                  <span className="text-xs text-faint">{client.email}</span>
                </label>
              ))}
              {allClients.length === 0 && (
                <p className="text-sm text-faint">Nenhum cliente cadastrado ainda.</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
          >
            Salvar liberação de acesso
          </button>
        </form>
      </section>
    </div>
  );
}
