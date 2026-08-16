import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EditLessonForm } from "./edit-lesson-form";
import { DeleteLessonButton } from "./delete-lesson-button";

export default async function LessonEditPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  const { id, lessonId } = await params;

  const [course, lesson, materials] = await Promise.all([
    prisma.course.findUnique({ where: { id } }),
    prisma.lesson.findUnique({ where: { id: lessonId }, include: { module: true } }),
    prisma.material.findMany({ where: { lessonId } }),
  ]);

  if (!course || !lesson || lesson.module.courseId !== id) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <Link
        href={`/admin/cursos/${course.id}`}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> {course.title}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-faint">
            {lesson.module.title}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
            {lesson.title}
          </h1>
        </div>
        <DeleteLessonButton courseId={course.id} lessonId={lesson.id} lessonTitle={lesson.title} />
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <EditLessonForm courseId={course.id} lesson={lesson} />
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Materiais desta aula</h2>
        <p className="mb-4 text-sm text-muted">
          Vincule materiais a esta aula na seção{" "}
          <Link href="/admin/materiais" className="text-primary hover:underline">
            Materiais
          </Link>
          .
        </p>
        <div className="flex flex-col gap-2">
          {materials.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-accent-strong" />
              <span className="flex-1 font-medium text-foreground">{m.title}</span>
              <span className="text-xs uppercase text-faint">{m.fileType}</span>
            </div>
          ))}
          {materials.length === 0 && (
            <p className="text-sm text-faint">Nenhum material vinculado a esta aula.</p>
          )}
        </div>
      </section>
    </div>
  );
}
