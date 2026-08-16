import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, FileText, MessageCircle } from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { userHasCourseAccess } from "@/lib/access";
import { getSupportSettings, whatsappLink } from "@/lib/support";
import { formatDuration } from "@/lib/format";
import { CompleteButton } from "./complete-button";
import { VideoPlayer } from "@/components/client/video-player";
import { MaterialLink } from "@/components/client/material-link";

async function getOrderedLessons(courseId: string) {
  const modules = await prisma.module.findMany({
    where: { courseId },
    orderBy: { orderIndex: "asc" },
    include: {
      lessons: { where: { status: "PUBLISHED" }, orderBy: { orderIndex: "asc" } },
    },
  });
  return modules.flatMap((m) => m.lessons);
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ cursoId: string; aulaId: string }>;
}) {
  const { cursoId, aulaId } = await params;
  const session = await getEffectiveSession();
  const userId = session!.userId;

  const hasAccess = await userHasCourseAccess(userId, cursoId);
  if (!hasAccess) notFound();

  const [course, lesson, materials, support] = await Promise.all([
    prisma.course.findUnique({ where: { id: cursoId } }),
    prisma.lesson.findUnique({
      where: { id: aulaId },
      include: { module: true },
    }),
    prisma.material.findMany({
      where: { lessonId: aulaId, archived: false },
      orderBy: { publishedAt: "desc" },
    }),
    getSupportSettings(),
  ]);

  if (!course || !lesson || lesson.module.courseId !== cursoId || lesson.status !== "PUBLISHED") {
    notFound();
  }

  const orderedLessons = await getOrderedLessons(cursoId);
  const currentIndex = orderedLessons.findIndex((l) => l.id === aulaId);
  const prevLesson = currentIndex > 0 ? orderedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < orderedLessons.length - 1
      ? orderedLessons[currentIndex + 1]
      : null;

  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: aulaId } },
    update: {},
    create: { userId, lessonId: aulaId },
  });
  await prisma.accessLog.create({
    data: { userId, action: "LESSON_VIEW", entityId: aulaId },
  });

  const duration = formatDuration(lesson.durationSeconds);
  const doubtLink = whatsappLink(
    support.whatsappNumber,
    `Olá! Tenho uma dúvida sobre a aula "${lesson.title}", do curso ${course.title}.`
  );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="text-sm text-faint">
        <Link href={`/cursos/${cursoId}`} className="hover:text-primary hover:underline">
          {course.title}
        </Link>
        <span className="mx-1.5">/</span>
        <span>{lesson.module.title}</span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-black">
        <VideoPlayer
          lessonId={lesson.id}
          videoUrl={lesson.videoUrl}
          videoProvider={lesson.videoProvider}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-xl text-primary-strong">
            {lesson.title}
          </h1>
          {duration && <p className="mt-1 text-xs text-faint">{duration}</p>}
          {lesson.description && (
            <p className="mt-3 max-w-2xl text-sm text-muted">{lesson.description}</p>
          )}
        </div>
        <CompleteButton
          courseId={cursoId}
          lessonId={aulaId}
          initiallyComplete={!!progress.completedAt}
        />
      </div>

      {materials.length > 0 && (
        <div className="rounded-xl border border-border bg-surface shadow-soft p-5">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Materiais desta aula</h2>
          <div className="flex flex-col gap-2">
            {materials.map((m) => (
              <MaterialLink
                key={m.id}
                materialId={m.id}
                href={m.fileUrl}
                className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-sm transition hover:bg-surface-alt"
              >
                <FileText className="h-4 w-4 shrink-0 text-accent-strong" />
                <span className="flex-1 font-medium text-foreground">{m.title}</span>
                <span className="text-xs uppercase text-faint">{m.fileType}</span>
              </MaterialLink>
            ))}
          </div>
        </div>
      )}

      {doubtLink && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-alt p-4">
          <p className="text-sm text-muted">Ficou com alguma dúvida sobre esta aula?</p>
          <a
            href={doubtLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
          >
            <MessageCircle className="h-4 w-4" /> Falar com a Contac
          </a>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border pt-5">
        {prevLesson ? (
          <Link
            href={`/cursos/${cursoId}/aulas/${prevLesson.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4" /> Aula anterior
          </Link>
        ) : (
          <span />
        )}
        {nextLesson ? (
          <Link
            href={`/cursos/${cursoId}/aulas/${nextLesson.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Próxima aula <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            href={`/cursos/${cursoId}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Voltar ao curso <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
