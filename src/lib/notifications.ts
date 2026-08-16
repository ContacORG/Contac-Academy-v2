import { prisma } from "@/lib/prisma";
import { getAccessibleCourseIds } from "@/lib/access";

export type NotificationItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  date: Date;
};

export async function getNotifications(userId: string, checkedAt: Date | null) {
  const courseIds = await getAccessibleCourseIds(userId);
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);
  const userGroups = await prisma.userGroup.findMany({ where: { userId }, select: { groupId: true } });
  const groupIds = userGroups.map((g) => g.groupId);

  const [lessons, materials, announcements, events] = await Promise.all([
    prisma.lesson.findMany({
      where: {
        module: { courseId: { in: courseIds } },
        status: "PUBLISHED",
        createdAt: { gte: since },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { module: { include: { course: true } } },
    }),
    prisma.material.findMany({
      where: {
        publishedAt: { gte: since },
        archived: false,
        OR: [
          { courseId: { in: courseIds } },
          { lesson: { module: { courseId: { in: courseIds } } } },
        ],
      },
      orderBy: { publishedAt: "desc" },
      take: 10,
    }),
    prisma.announcement.findMany({
      where: {
        publishedAt: { gte: since, lte: new Date() },
        OR: [{ groupId: null, targetUserId: null }, { groupId: { in: groupIds } }, { targetUserId: userId }],
      },
      orderBy: { publishedAt: "desc" },
      take: 10,
    }),
    prisma.event.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const items: NotificationItem[] = [
    ...lessons.map((l) => ({
      id: `lesson-${l.id}`,
      title: "Nova aula publicada",
      description: `${l.title} · ${l.module.course.title}`,
      href: `/cursos/${l.module.courseId}/aulas/${l.id}`,
      date: l.createdAt,
    })),
    ...materials.map((m) => ({
      id: `material-${m.id}`,
      title: "Novo material disponível",
      description: m.title,
      href: "/materiais",
      date: m.publishedAt,
    })),
    ...announcements.map((a) => ({
      id: `announcement-${a.id}`,
      title: "Novo comunicado",
      description: a.title,
      href: "/comunicados",
      date: a.publishedAt,
    })),
    ...events.map((e) => ({
      id: `event-${e.id}`,
      title: "Novo evento agendado",
      description: `${e.title} · ${e.startsAt.toLocaleDateString("pt-BR")}`,
      href: "/eventos",
      date: e.createdAt,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 12);

  const unreadCount = checkedAt ? items.filter((i) => i.date > checkedAt).length : items.length;

  return { items, unreadCount };
}
