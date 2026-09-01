import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  PlayCircle,
  FileText,
  LogIn,
  TrendingUp,
  AlertTriangle,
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

  const clients = await prisma.user.findMany({ where: { role: "CLIENT", status: { not: "PENDING" } } });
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

  const [viewGroups, completeGroups] = await Promise.all([
    prisma.accessLog.groupBy({
      by: ["entityId"],
      where: { action: "LESSON_VIEW", entityId: { not: null } },
      _count: { entityId: true },
      orderBy: { _count: { entityId: "desc" } },
      take: 5,
    }),
    prisma.accessLog.groupBy({
      by: ["entityId"],
      where: { action: "LESSON_COMPLETE", entityId: { not: null } },
      _count: { entityId: true },
    }),
  ]);

  const completeCountByLesson = new Map(completeGroups.map((g) => [g.entityId, g._count.entityId]));

  const topLessons = await Promise.all(
    viewGroups.map(async (g) => ({
      count: g._count.entityId,
      completions: g.entityId ? completeCountByLesson.get(g.entityId) ?? 0 : 0,
      lesson: g.entityId ? await prisma.lesson.findUnique({ where: { id: g.entityId } }) : null,
    }))
  );

  const attentionClients = clients
    .filter((c) => c.status === "ACTIVE")
    .sort((a, b) => {
      const aTime = a.lastLoginAt?.getTime() ?? 0;
      const bTime = b.lastLoginAt?.getTime() ?? 0;
      return aTime - bTime;
    })
    .slice(0, 5);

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

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const sevenDaysAhead = new Date();
  sevenDaysAhead.setDate(sevenDaysAhead.getDate() + 7);

  const inactiveClients = clients.filter(
    (c) => c.status === "ACTIVE" && (!c.lastLoginAt || c.lastLoginAt < thirtyDaysAgo)
  ).length;

  let neverStartedCount = 0;
  for (const client of clients) {
    const courseIds = await getAccessibleCourseIds(client.id);
    for (const courseId of courseIds) {
      const summary = await getCourseProgressSummary(client.id, courseId);
      if (summary.total > 0 && summary.completed === 0) neverStartedCount++;
    }
  }

  const clientsWithoutAccess = (
    await Promise.all(
      clients.map(async (c) => ((await getAccessibleCourseIds(c.id)).length === 0 ? c : null))
    )
  ).filter(Boolean).length;

  const recentAnnouncements = await prisma.announcement.findMany({
    where: { publishedAt: { gte: thirtyDaysAgo, lte: new Date() } },
    include: { _count: { select: { reads: true } } },
  });
  let lowReadAnnouncements = 0;
  for (const a of recentAnnouncements) {
    const audience = a.targetUserId ? 1 : a.groupId ? undefined : totalClients;
    const size = audience ?? totalClients;
    if (size > 0 && a._count.reads / size < 0.5) lowReadAnnouncements++;
  }

  const nextEvent = await prisma.event.findFirst({
    where: { startsAt: { gte: new Date(), lte: sevenDaysAhead } },
    orderBy: { startsAt: "asc" },
  });

  const pendingRegistrations = await prisma.user.count({
    where: { role: "CLIENT", status: "PENDING" },
  });

  const attentionItems = [
    pendingRegistrations > 0 && {
      level: "critical" as const,
      text: `${pendingRegistrations} cadastro${pendingRegistrations === 1 ? "" : "s"} aguardando aprovação`,
      href: "/admin/cadastros",
    },
    inactiveClients > 0 && {
      level: "critical" as const,
      text: `${inactiveClients} cliente${inactiveClients === 1 ? "" : "s"} inativo${inactiveClients === 1 ? "" : "s"} há mais de 30 dias`,
      href: "/admin/clientes?filtro=inativos-30d",
    },
    neverStartedCount > 0 && {
      level: "warning" as const,
      text: `${neverStartedCount} liberação${neverStartedCount === 1 ? "" : "ões"} de curso ainda não iniciada${neverStartedCount === 1 ? "" : "s"}`,
      href: "/admin/relatorios",
    },
    lowReadAnnouncements > 0 && {
      level: "warning" as const,
      text: `${lowReadAnnouncements} comunicado${lowReadAnnouncements === 1 ? "" : "s"} recente${lowReadAnnouncements === 1 ? "" : "s"} com baixa leitura`,
      href: "/admin/comunicados",
    },
    clientsWithoutAccess > 0 && {
      level: "warning" as const,
      text: `${clientsWithoutAccess} cliente${clientsWithoutAccess === 1 ? "" : "s"} sem nenhum curso liberado`,
      href: "/admin/clientes",
    },
    nextEvent && {
      level: "info" as const,
      text: `Evento "${nextEvent.title}" em ${nextEvent.startsAt.toLocaleDateString("pt-BR")}`,
      href: "/admin/eventos",
    },
  ].filter(Boolean) as { level: "critical" | "warning" | "info"; text: string; href: string }[];

  const dotColor = { critical: "bg-critical", warning: "bg-accent-strong", info: "bg-primary" };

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

      {attentionItems.length > 0 && (
        <FadeIn>
          <section className="rounded-xl border border-accent-strong/30 bg-accent-soft/40 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <AlertTriangle className="h-4 w-4 text-accent-strong" /> Atenção necessária
            </h2>
            <div className="flex flex-col gap-2">
              {attentionItems.map((item, i) => (
                <Link
                  key={i}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-foreground transition hover:bg-surface/60"
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor[item.level]}`} />
                  {item.text}
                </Link>
              ))}
            </div>
          </section>
        </FadeIn>
      )}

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
              {topLessons.filter((t) => t.lesson).map((t, i) => {
                const completionRate = t.count > 0 ? Math.round((t.completions / t.count) * 100) : 0;
                return (
                  <div key={t.lesson!.id} className="flex items-center gap-3 text-sm">
                    <span className="w-4 shrink-0 tabular-nums text-faint">{i + 1}</span>
                    <span className="flex-1 truncate text-foreground">{t.lesson!.title}</span>
                    <span className="shrink-0 tabular-nums text-xs text-faint">
                      {t.count} views · {completionRate}% concluíram
                    </span>
                  </div>
                );
              })}
              {topLessons.length === 0 && (
                <p className="text-sm text-faint">Ainda sem dados de visualização.</p>
              )}
            </div>
          </section>
        </FadeIn>

        <FadeIn delay={0.34} className="lg:col-span-1">
          <section className="rounded-xl border border-border bg-surface shadow-soft p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">Clientes que precisam de atenção</h2>
            <div className="flex flex-col gap-3">
              {attentionClients.map((c) => (
                <Link
                  key={c.id}
                  href={`/admin/clientes/${c.id}`}
                  className="flex items-center gap-3 text-sm hover:text-primary"
                >
                  <span className="flex-1 truncate text-foreground">{c.name}</span>
                  <span className="shrink-0 tabular-nums text-xs text-faint">
                    {c.lastLoginAt ? `Último acesso ${c.lastLoginAt.toLocaleDateString("pt-BR")}` : "Nunca acessou"}
                  </span>
                </Link>
              ))}
              {attentionClients.length === 0 && (
                <p className="text-sm text-faint">Nenhum cliente cadastrado ainda.</p>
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
