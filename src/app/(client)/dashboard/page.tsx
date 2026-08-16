import Link from "next/link";
import {
  PlayCircle,
  FileText,
  Megaphone,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  FolderOpen,
  Lock,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { getAccessibleCourseIds } from "@/lib/access";
import { getCourseProgressSummary, getContinueWatching, getSuggestedLessons } from "@/lib/progress";
import { formatDuration } from "@/lib/format";
import { getSupportSettings, whatsappLink } from "@/lib/support";
import { getCourseTheme } from "@/lib/course-themes";
import { announcementBadgeVariant } from "@/lib/announcement-categories";
import { getVisibleAnnouncements } from "@/lib/announcements";
import { CourseCard } from "@/components/client/course-card";
import { MaterialLink } from "@/components/client/material-link";
import { FadeIn } from "@/components/ui/fade-in";
import { StatCard } from "@/components/ui/stat-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await getEffectiveSession();
  const userId = session!.userId;

  const [user, courseIds, support] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { taxRegime: true } }),
    getAccessibleCourseIds(userId),
    getSupportSettings(),
  ]);

  const courses = await prisma.course.findMany({
    where: { id: { in: courseIds }, status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
  });

  const recommendedCourses = user?.taxRegime
    ? await prisma.course.findMany({
        where: {
          status: "PUBLISHED",
          id: { notIn: courseIds },
          targetRegimes: { contains: user.taxRegime },
        },
        take: 3,
      })
    : [];

  const progressList = await Promise.all(
    courses.map(async (course) => ({
      course,
      progress: await getCourseProgressSummary(userId, course.id),
    }))
  );

  const totalLessons = progressList.reduce((sum, p) => sum + p.progress.total, 0);
  const totalCompleted = progressList.reduce((sum, p) => sum + p.progress.completed, 0);

  const featuredCourse = courses[0] ?? null;

  const continueWatching = await getContinueWatching(userId, courseIds);
  const continueWatchingPercent =
    continueWatching && continueWatching.lesson.durationSeconds > 0
      ? Math.min(
          100,
          Math.round(
            (continueWatching.lastPositionSeconds / continueWatching.lesson.durationSeconds) * 100
          )
        )
      : null;

  const [suggestedLessons, recentMaterials, materialsCount, announcements] = await Promise.all([
    getSuggestedLessons(userId, courseIds),
    prisma.material.findMany({
      where: {
        archived: false,
        OR: [{ courseId: { in: courseIds } }, { lesson: { module: { courseId: { in: courseIds } } } }],
      },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.material.count({
      where: {
        archived: false,
        OR: [{ courseId: { in: courseIds } }, { lesson: { module: { courseId: { in: courseIds } } } }],
      },
    }),
    getVisibleAnnouncements(userId, 3),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <FadeIn>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Olá, {session!.name?.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-muted">
          Bem-vindo à sua área de conhecimento Contac — conteúdos e treinamentos
          preparados para ajudar sua empresa a decidir com mais segurança.
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FadeIn delay={0.04}>
          <StatCard
            label="Cursos disponíveis"
            value={`${courses.length}`}
            icon={GraduationCap}
          />
        </FadeIn>
        <FadeIn delay={0.08}>
          <StatCard
            label="Aulas concluídas"
            value={`${totalCompleted} de ${totalLessons}`}
            icon={CheckCircle2}
          />
        </FadeIn>
        <FadeIn delay={0.12}>
          <StatCard label="Materiais disponíveis" value={`${materialsCount}`} icon={FolderOpen} />
        </FadeIn>
      </div>

      {continueWatching && (
        <FadeIn delay={0.16}>
          <Link
            href={`/cursos/${continueWatching.lesson.module.courseId}/aulas/${continueWatching.lesson.id}`}
            className="flex flex-col gap-4 rounded-xl border border-border bg-surface shadow-soft p-5 transition hover:border-primary/40 hover:shadow-card sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
                <PlayCircle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-faint">
                  Continuar assistindo
                </p>
                <p className="truncate text-xs text-faint">
                  {continueWatching.lesson.module.course.title} · {continueWatching.lesson.module.title}
                </p>
                <p className="font-semibold text-foreground">{continueWatching.lesson.title}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-4 sm:w-56">
              {continueWatchingPercent !== null ? (
                <div className="flex flex-1 flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs text-faint">
                    <span>{formatDuration(continueWatching.lesson.durationSeconds)}</span>
                    <span className="font-semibold text-accent-strong">
                      {continueWatchingPercent}%
                    </span>
                  </div>
                  <ProgressBar percent={continueWatchingPercent} />
                </div>
              ) : (
                <span className="flex-1" />
              )}
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground">
                Continuar <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </FadeIn>
      )}

      {featuredCourse ? (
        <FadeIn
          delay={0.2}
          className="relative overflow-hidden rounded-2xl bg-primary-strong shadow-elevated"
        >
          <div aria-hidden className="bg-hero-glow pointer-events-none absolute inset-0" />
          <div className="relative flex flex-col gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent-strong">
                Em destaque
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-xl text-white text-balance">
                {featuredCourse.title}
              </h2>
              {featuredCourse.description && (
                <p className="mt-1.5 max-w-xl text-sm text-white/70">
                  {featuredCourse.description}
                </p>
              )}
            </div>
            <Link
              href={`/cursos/${featuredCourse.id}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-accent-glow transition hover:bg-accent-strong"
            >
              Ver curso <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </FadeIn>
      ) : (
        <FadeIn
          delay={0.2}
          className="relative overflow-hidden rounded-2xl bg-primary-strong shadow-elevated"
        >
          <div aria-hidden className="bg-hero-glow pointer-events-none absolute inset-0" />
          <div className="relative flex flex-col gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent-strong">
                Bem-vindo
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-xl text-white">
                Seus cursos aparecerão aqui assim que forem liberados
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-white/70">
                Fale com a equipe Contac para solicitar acesso aos treinamentos da Academy.
              </p>
            </div>
          </div>
        </FadeIn>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Seus cursos</h2>
          <Link href="/meus-cursos" className="text-sm font-medium text-primary hover:underline">
            Ver todos
          </Link>
        </div>
        {progressList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            Nenhum curso liberado até o momento. Entre em contato com a Contac
            para solicitar acesso.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {progressList.map(({ course, progress }, i) => (
              <FadeIn key={course.id} delay={0.24 + i * 0.05}>
                <CourseCard
                  id={course.id}
                  title={course.title}
                  description={course.description}
                  category={course.category}
                  coverImageUrl={course.coverImageUrl}
                  percent={progress.percent}
                  completed={progress.completed}
                  total={progress.total}
                />
              </FadeIn>
            ))}
          </div>
        )}
      </section>

      {recommendedCourses.length > 0 && (
        <FadeIn delay={0.3}>
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent-strong" />
              <h2 className="text-lg font-semibold text-foreground">Recomendado para sua empresa</h2>
            </div>
            <p className="mb-4 -mt-2 text-sm text-muted">
              Selecionamos estes conteúdos com base no regime tributário da sua empresa
              ({user!.taxRegime}).
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedCourses.map((course) => {
                const theme = getCourseTheme(course.category);
                const doubtLink = whatsappLink(
                  support.whatsappNumber,
                  `Olá! Vi o curso "${course.title}" recomendado para minha empresa e gostaria de solicitar acesso.`
                );
                return (
                  <div
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-soft"
                  >
                    <div
                      className="relative flex h-24 items-center justify-between overflow-hidden p-4"
                      style={{ background: theme.gradient }}
                    >
                      {course.coverImageUrl && (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={course.coverImageUrl}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                          <div aria-hidden className="absolute inset-0 bg-black/25" />
                        </>
                      )}
                      <span className="relative rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                        {theme.label}
                      </span>
                      <Lock className="relative h-4 w-4 text-white/70" />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <p className="font-semibold text-foreground">{course.title}</p>
                      {course.description && (
                        <p className="line-clamp-2 text-sm text-muted">{course.description}</p>
                      )}
                      {doubtLink && (
                        <a
                          href={doubtLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-border pt-2.5 pb-2.5 text-sm font-semibold text-primary transition hover:bg-surface-alt"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> Solicitar acesso
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </FadeIn>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <FadeIn delay={0.34} className="lg:col-span-1">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {suggestedLessons.mode === "continue"
              ? "Continue aprendendo"
              : suggestedLessons.mode === "start"
                ? "Comece por aqui"
                : "Aulas"}
          </h2>
          <div className="flex flex-col gap-3">
            {suggestedLessons.lessons.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/cursos/${lesson.courseId}/aulas/${lesson.id}`}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-sm transition hover:border-primary/40"
              >
                <PlayCircle className="h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{lesson.title}</p>
                  <p className="truncate text-xs text-faint">{lesson.courseTitle}</p>
                </div>
              </Link>
            ))}
            {suggestedLessons.lessons.length === 0 && (
              <p className="text-sm text-faint">Nenhuma aula disponível ainda.</p>
            )}
          </div>
        </section>
        </FadeIn>

        <FadeIn delay={0.4} className="lg:col-span-1">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Materiais recentes</h2>
          <div className="flex flex-col gap-3">
            {recentMaterials.map((material) => (
              <MaterialLink
                key={material.id}
                materialId={material.id}
                href={material.fileUrl}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-sm transition hover:border-primary/40"
              >
                <FileText className="h-4 w-4 shrink-0 text-accent-strong" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{material.title}</p>
                  <p className="truncate text-xs uppercase text-faint">{material.fileType}</p>
                </div>
              </MaterialLink>
            ))}
            {recentMaterials.length === 0 && (
              <p className="text-sm text-faint">Nenhum material publicado ainda.</p>
            )}
          </div>
        </section>
        </FadeIn>

        <FadeIn delay={0.46} className="lg:col-span-1">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Comunicados</h2>
          <div className="flex flex-col gap-3">
            {announcements.map((a) => (
              <div key={a.id} className="rounded-lg border border-border bg-surface p-3 text-sm">
                <div className="mb-1 flex items-center gap-2">
                  <Megaphone className="h-4 w-4 shrink-0 text-accent-strong" />
                  <p className="font-medium text-foreground">{a.title}</p>
                  {a.category && (
                    <Badge variant={announcementBadgeVariant(a.category)}>{a.category}</Badge>
                  )}
                </div>
                <p className="text-xs text-muted">{a.body}</p>
              </div>
            ))}
            {announcements.length === 0 && (
              <p className="text-sm text-faint">Nenhum comunicado no momento.</p>
            )}
          </div>
        </section>
        </FadeIn>
      </div>
    </div>
  );
}
