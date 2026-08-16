import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Award } from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { userHasCourseAccess } from "@/lib/access";
import { getCourseProgressSummary } from "@/lib/progress";
import { formatDuration } from "@/lib/format";
import { PrintButton } from "./print-button";

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const { cursoId } = await params;
  const session = await getEffectiveSession();
  const userId = session!.userId;

  const hasAccess = await userHasCourseAccess(userId, cursoId);
  if (!hasAccess) notFound();

  const [course, user, progress] = await Promise.all([
    prisma.course.findUnique({
      where: { id: cursoId },
      include: { modules: { include: { lessons: true } } },
    }),
    prisma.user.findUnique({ where: { id: userId } }),
    getCourseProgressSummary(userId, cursoId),
  ]);

  if (!course || !user || course.status !== "PUBLISHED") notFound();
  if (progress.percent < 100) notFound();

  const totalSeconds = course.modules
    .flatMap((m) => m.lessons)
    .reduce((sum, l) => sum + l.durationSeconds, 0);
  const workload = formatDuration(totalSeconds) ?? `${progress.total} aulas`;

  const lastCompletion = await prisma.lessonProgress.findFirst({
    where: { userId, lesson: { module: { courseId: cursoId } }, completedAt: { not: null } },
    orderBy: { completedAt: "desc" },
  });
  const completionDate = (lastCompletion?.completedAt ?? new Date()).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        href={`/cursos/${cursoId}`}
        className="print:hidden inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Voltar ao curso
      </Link>

      <div className="relative overflow-hidden rounded-2xl border-4 border-double border-primary/30 bg-surface p-10 shadow-elevated sm:p-14 print:border-2 print:shadow-none">
        <div
          aria-hidden
          className="bg-hero-glow pointer-events-none absolute inset-0 opacity-[0.06]"
        />
        <div className="relative flex flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary-strong">
            <Award className="h-8 w-8" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong">
            Certificado de conclusão
          </p>
          <p className="mt-6 text-sm text-muted">Certificamos que</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-primary-strong">
            {user.name}
          </p>
          {user.companyName && (
            <p className="mt-1 text-sm text-muted">{user.companyName}</p>
          )}
          <p className="mt-6 max-w-lg text-sm leading-relaxed text-muted">
            concluiu com sucesso o treinamento
          </p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground text-balance">
            {course.title}
          </p>
          <p className="mt-4 text-sm text-muted">
            Carga horária: {workload} · Concluído em {completionDate}
          </p>

          <div className="mt-10 flex w-full items-center justify-between gap-6 border-t border-border pt-6">
            <div className="text-left">
              <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-primary-strong">
                Contac Academy
              </p>
              <p className="text-xs text-faint">Área exclusiva de treinamentos Contac</p>
            </div>
            <p className="text-xs text-faint">ID: {cursoId.slice(-8).toUpperCase()}-{userId.slice(-6).toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className="print:hidden flex justify-center">
        <PrintButton />
      </div>
    </div>
  );
}
