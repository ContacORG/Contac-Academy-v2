import Link from "next/link";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { getAccessibleCourseIds } from "@/lib/access";
import { getCourseProgressSummary } from "@/lib/progress";
import { CourseCard } from "@/components/client/course-card";
import { FadeIn } from "@/components/ui/fade-in";

export default async function MeusCursosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const session = await getEffectiveSession();
  const userId = session!.userId;

  const courseIds = await getAccessibleCourseIds(userId);
  const allCourses = await prisma.course.findMany({
    where: { id: { in: courseIds }, status: "PUBLISHED" },
    orderBy: { title: "asc" },
  });

  const categories = [...new Set(allCourses.map((c) => c.category).filter(Boolean))] as string[];
  const courses = categoria ? allCourses.filter((c) => c.category === categoria) : allCourses;

  const progressList = await Promise.all(
    courses.map(async (course) => ({
      course,
      progress: await getCourseProgressSummary(userId, course.id),
    }))
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Cursos
        </h1>
        <p className="mt-1 text-sm text-muted">
          Cursos e treinamentos liberados para a sua empresa.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href="/meus-cursos"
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
              href={`/meus-cursos?categoria=${encodeURIComponent(c)}`}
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

      {progressList.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
          {categoria
            ? "Nenhum curso liberado nessa categoria."
            : "Nenhum curso liberado até o momento. Entre em contato com a Contac para solicitar acesso a um treinamento."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {progressList.map(({ course, progress }, i) => (
            <FadeIn key={course.id} delay={i * 0.05}>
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
    </div>
  );
}
