import {
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  PlayCircle,
  FileText,
  LogIn,
  TrendingUp,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAccessibleCourseIds } from "@/lib/access";
import { getCourseProgressSummary } from "@/lib/progress";
import { StatCard } from "@/components/ui/stat-card";
import { FadeIn } from "@/components/ui/fade-in";
import { CourseCompletionChart } from "@/components/admin/course-completion-chart";

type ActivityItem = { label: string; date: Date };

export default async function AdminDashboardPage() {
  const [
    totalClients,
    activeClients,
    blockedClients,
    totalCourses,
    totalLessons,
    totalMaterials,
    totalAccesses,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.user.count({ where: { role: "CLIENT", status: "ACTIVE" } }),
    prisma.user.count({ where: { role: "CLIENT", status: "BLOCKED" } }),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.material.count(),
    prisma.accessLog.count({ where: { action: "LOGIN" } }),
  ]);

  const clients = await prisma.user.findMany({ where: { role: "CLIENT" } });
  let percentSum = 0;
  let countedClients = 0;
  for (const client of clients) {
    const courseIds = await getAccessibleCourseIds(client.id);
    if (courseIds.length === 0) continue;
    const summaries = await Promise.all(
      courseIds.map((id) => getCourseProgressSummary(client.id, id))
    );
    percentSum += summaries.reduce((sum, s) => sum + s.percent, 0) / summaries.length;
    countedClients++;
  }
  const avgCompletion = countedClients > 0 ? Math.round(percentSum / countedClients) : 0;

  const [viewGroups, loginGroups] = await Promise.all([
    prisma.accessLog.groupBy({
      by: ["entityId"],
      where: { action: "LESSON_VIEW", entityId: { not: null } },
      _count: { entityId: true },
      orderBy: { _count: { entityId: "desc" } },
      take: 5,
    }),
    prisma.accessLog.groupBy({
      by: ["userId"],
      where: { action: "LOGIN" },
      _count: { userId: true },
      orderBy: { _count: { userId: "desc" } },
      take: 5,
    }),
  ]);

  const topLessons = await Promise.all(
    viewGroups.map(async (g) => ({
      count: g._count.entityId,
      lesson: g.entityId ? await prisma.lesson.findUnique({ where: { id: g.entityId } }) : null,
    }))
  );

  const topClients = await Promise.all(
    loginGroups.map(async (g) => ({
      count: g._count.userId,
      user: await prisma.user.findUnique({ where: { id: g.userId } }),
    }))
  );

  const [logins, completions, newClients, newLessons, newMaterials] = await Promise.all([
    prisma.accessLog.findMany({
      where: { action: "LOGIN" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: true },
    }),
    prisma.accessLog.findMany({
      where: { action: "LESSON_COMPLETE" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: true },
    }),
    prisma.user.findMany({
      where: { role: "CLIENT" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.lesson.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.material.findMany({ orderBy: { publishedAt: "desc" }, take: 5 }),
  ]);

  const activity: ActivityItem[] = [
    ...logins.map((l) => ({ label: `${l.user.name} realizou login`, date: l.createdAt })),
    ...completions.map((l) => ({ label: `${l.user.name} concluiu uma aula`, date: l.createdAt })),
    ...newClients.map((c) => ({ label: `Novo cliente cadastrado: ${c.name}`, date: c.createdAt })),
    ...newLessons.map((l) => ({ label: `Nova aula publicada: ${l.title}`, date: l.createdAt })),
    ...newMaterials.map((m) => ({
      label: `Novo material disponibilizado: ${m.title}`,
      date: m.publishedAt,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8);

  const publishedCourses = await prisma.course.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { title: "asc" },
  });
  const courseCompletionData = await Promise.all(
    publishedCourses.map(async (course) => {
      const clientsWithAccess = await prisma.user.findMany({
        where: {
          role: "CLIENT",
          OR: [
            { courseAccess: { some: { courseId: course.id } } },
            { groups: { some: { group: { courseAccess: { some: { courseId: course.id } } } } } },
          ],
        },
      });
      let sum = 0;
      let counted = 0;
      for (const client of clientsWithAccess) {
        const summary = await getCourseProgressSummary(client.id, course.id);
        if (summary.total === 0) continue;
        sum += summary.percent;
        counted++;
      }
      return { name: course.title, conclusao: counted > 0 ? Math.round(sum / counted) : 0 };
    })
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Visão geral
        </h1>
        <p className="mt-1 text-sm text-muted">
          Indicadores da Contac Academy.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Clientes cadastrados", value: totalClients, icon: Users },
          { label: "Clientes ativos", value: activeClients, icon: UserCheck },
          { label: "Clientes bloqueados", value: blockedClients, icon: UserX },
          { label: "Cursos", value: totalCourses, icon: GraduationCap },
          { label: "Aulas", value: totalLessons, icon: PlayCircle },
          { label: "Materiais", value: totalMaterials, icon: FileText },
          { label: "Acessos à plataforma", value: totalAccesses, icon: LogIn },
          { label: "Conclusão média", value: `${avgCompletion}%`, icon: TrendingUp },
        ].map((stat, i) => (
          <FadeIn key={stat.label} delay={i * 0.04}>
            <StatCard label={stat.label} value={stat.value} icon={stat.icon} />
          </FadeIn>
        ))}
      </div>

      <FadeIn delay={0.2}>
        <section className="rounded-xl border border-border bg-surface shadow-soft p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">Conclusão por curso</h2>
          <CourseCompletionChart data={courseCompletionData} />
        </section>
      </FadeIn>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <FadeIn delay={0.28} className="lg:col-span-1">
          <section className="rounded-xl border border-border bg-surface shadow-soft p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">Aulas mais assistidas</h2>
            <div className="flex flex-col gap-3">
              {topLessons.filter((t) => t.lesson).map((t, i) => (
                <div key={t.lesson!.id} className="flex items-center gap-3 text-sm">
                  <span className="w-4 shrink-0 tabular-nums text-faint">{i + 1}</span>
                  <span className="flex-1 truncate text-foreground">{t.lesson!.title}</span>
                  <span className="shrink-0 tabular-nums text-xs text-faint">{t.count} views</span>
                </div>
              ))}
              {topLessons.length === 0 && (
                <p className="text-sm text-faint">Ainda sem dados de visualização.</p>
              )}
            </div>
          </section>
        </FadeIn>

        <FadeIn delay={0.34} className="lg:col-span-1">
          <section className="rounded-xl border border-border bg-surface shadow-soft p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">Clientes que mais acessam</h2>
            <div className="flex flex-col gap-3">
              {topClients.filter((t) => t.user).map((t, i) => (
                <div key={t.user!.id} className="flex items-center gap-3 text-sm">
                  <span className="w-4 shrink-0 tabular-nums text-faint">{i + 1}</span>
                  <span className="flex-1 truncate text-foreground">{t.user!.name}</span>
                  <span className="shrink-0 tabular-nums text-xs text-faint">{t.count} logins</span>
                </div>
              ))}
              {topClients.length === 0 && (
                <p className="text-sm text-faint">Ainda sem dados de acesso.</p>
              )}
            </div>
          </section>
        </FadeIn>

        <FadeIn delay={0.4} className="lg:col-span-1">
          <section className="rounded-xl border border-border bg-surface shadow-soft p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">Atividade recente</h2>
            <div className="flex flex-col gap-3">
              {activity.map((a, i) => (
                <div key={i} className="flex flex-col gap-0.5 text-sm">
                  <span className="text-foreground">{a.label}</span>
                  <span className="text-xs text-faint">{a.date.toLocaleString("pt-BR")}</span>
                </div>
              ))}
              {activity.length === 0 && (
                <p className="text-sm text-faint">Nenhuma atividade registrada ainda.</p>
              )}
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
