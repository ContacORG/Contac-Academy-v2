import { prisma } from "@/lib/prisma";

export async function getCourseProgressSummary(userId: string, courseId: string) {
  const lessons = await prisma.lesson.findMany({
    where: { module: { courseId }, status: "PUBLISHED" },
    select: { id: true },
  });
  const lessonIds = lessons.map((l) => l.id);
  if (lessonIds.length === 0) return { total: 0, completed: 0, percent: 0 };

  const completed = await prisma.lessonProgress.count({
    where: { userId, lessonId: { in: lessonIds }, completedAt: { not: null } },
  });

  return {
    total: lessonIds.length,
    completed,
    percent: Math.round((completed / lessonIds.length) * 100),
  };
}

export async function getContinueWatching(userId: string, courseIds: string[]) {
  if (courseIds.length === 0) return null;

  return prisma.lessonProgress.findFirst({
    where: {
      userId,
      completedAt: null,
      lesson: { module: { courseId: { in: courseIds } } },
    },
    orderBy: { updatedAt: "desc" },
    include: { lesson: { include: { module: { include: { course: true } } } } },
  });
}
