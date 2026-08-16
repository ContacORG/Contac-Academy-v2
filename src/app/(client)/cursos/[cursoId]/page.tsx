import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, PlayCircle, Circle, Layers, ListChecks, Clock, Award } from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { userHasCourseAccess } from "@/lib/access";
import { getCourseProgressSummary } from "@/lib/progress";
import { formatDuration } from "@/lib/format";
import { ProgressBar } from "@/components/ui/progress-bar";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const { cursoId } = await params;
  const session = await getEffectiveSession();
  const userId = session!.userId;

  const hasAccess = await userHasCourseAccess(userId, cursoId);
  if (!hasAccess) notFound();

  const course = await prisma.course.findUnique({
    where: { id: cursoId },
    include: {
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: { where: { status: "PUBLISHED" }, orderBy: { orderIndex: "asc" } },
        },
      },
    },
  });
  if (!course || course.status !== "PUBLISHED") notFound();

  const progress = await getCourseProgressSummary(userId, cursoId);
  const progressRows = await prisma.lessonProgress.findMany({
    where: { userId, lesson: { module: { courseId: cursoId } } },
    select: { lessonId: true, completedAt: true },
  });
  const completedLessonIds = new Set(
    progressRows.filter((r) => r.completedAt).map((r) => r.lessonId)
  );
  const startedLessonIds = new Set(
    progressRows.filter((r) => !r.completedAt).map((r) => r.lessonId)
  );

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const totalSeconds = allLessons.reduce((sum, l) => sum + l.durationSeconds, 0);
  const totalDuration = formatDuration(totalSeconds);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-faint">Curso</p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          {course.title}
        </h1>
        {course.description && (
          <p className="mt-2 max-w-2xl text-sm text-muted">{course.description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-faint">
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" /> {allLessons.length} aula
            {allLessons.length === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> {course.modules.length} módulo
            {course.modules.length === 1 ? "" : "s"}
          </span>
          {totalDuration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {totalDuration}
            </span>
          )}
        </div>

        <div className="mt-5 flex max-w-xs flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-faint">
            <span>
              {progress.completed}/{progress.total} aulas concluídas
            </span>
            <span className="font-semibold text-accent-strong">{progress.percent}%</span>
          </div>
          <ProgressBar percent={progress.percent} />
        </div>

        {progress.percent === 100 && (
          <Link
            href={`/cursos/${cursoId}/certificado`}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-accent-glow transition hover:bg-accent-strong"
          >
            <Award className="h-4 w-4" /> Ver certificado de conclusão
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {course.modules.map((module, moduleIdx) => (
          <div key={module.id} className="overflow-hidden rounded-xl border border-border bg-surface shadow-soft">
            <div className="border-b border-border bg-surface-alt px-5 py-3">
              <p className="text-xs font-medium uppercase tracking-wide text-faint">
                Módulo {moduleIdx + 1}
              </p>
              <h2 className="font-semibold text-foreground">{module.title}</h2>
            </div>
            <div className="flex flex-col divide-y divide-border">
              {module.lessons.map((lesson) => {
                const done = completedLessonIds.has(lesson.id);
                const started = startedLessonIds.has(lesson.id);
                const duration = formatDuration(lesson.durationSeconds);
                return (
                  <Link
                    key={lesson.id}
                    href={`/cursos/${cursoId}/aulas/${lesson.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 text-sm transition hover:bg-surface-alt"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                    ) : started ? (
                      <PlayCircle className="h-5 w-5 shrink-0 text-accent-strong" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-faint" />
                    )}
                    <span className="flex-1 font-medium text-foreground">{lesson.title}</span>
                    <span
                      className={`shrink-0 text-xs ${
                        done
                          ? "font-medium text-success"
                          : started
                            ? "font-medium text-accent-strong"
                            : "text-faint"
                      }`}
                    >
                      {done ? "Concluída" : started ? "Continuar" : duration || "Não iniciada"}
                    </span>
                  </Link>
                );
              })}
              {module.lessons.length === 0 && (
                <p className="px-5 py-4 text-sm text-faint">Nenhuma aula publicada neste módulo.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
