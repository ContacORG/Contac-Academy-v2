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

type SuggestedLessons = {
  mode: "continue" | "start" | "none";
  courseTitle: string | null;
  lessons: {
    id: string;
    title: string;
    courseId: string;
    courseTitle: string;
  }[];
};

export async function getSuggestedLessons(
  userId: string,
  courseIds: string[]
): Promise<SuggestedLessons> {
  if (courseIds.length === 0) return { mode: "none", courseTitle: null, lessons: [] };

  const lastActivity = await prisma.lessonProgress.findFirst({
    where: { userId, lesson: { module: { courseId: { in: courseIds } } } },
    orderBy: { updatedAt: "desc" },
    include: { lesson: { include: { module: true } } },
  });

  if (lastActivity) {
    const activeCourseId = lastActivity.lesson.module.courseId;
    const lessons = await prisma.lesson.findMany({
      where: { module: { courseId: activeCourseId }, status: "PUBLISHED" },
      orderBy: [{ module: { orderIndex: "asc" } }, { orderIndex: "asc" }],
      include: { module: { include: { course: true } } },
    });
    const progress = await prisma.lessonProgress.findMany({
      where: { userId, lessonId: { in: lessons.map((l) => l.id) } },
    });
    const completedIds = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonId));
    const next = lessons.filter((l) => !completedIds.has(l.id)).slice(0, 3);
    if (next.length > 0) {
      return {
        mode: "continue",
        courseTitle: next[0].module.course.title,
        lessons: next.map((l) => ({
          id: l.id,
          title: l.title,
          courseId: l.module.courseId,
          courseTitle: l.module.course.title,
        })),
      };
    }
  }

  const candidateCourses = await prisma.course.findMany({
    where: { id: { in: courseIds }, status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
  });

  for (const course of candidateCourses) {
    const startLessons = await prisma.lesson.findMany({
      where: { module: { courseId: course.id }, status: "PUBLISHED" },
      orderBy: [{ module: { orderIndex: "asc" } }, { orderIndex: "asc" }],
      include: { module: { include: { course: true } } },
      take: 3,
    });
    if (startLessons.length > 0) {
      return {
        mode: "start",
        courseTitle: course.title,
        lessons: startLessons.map((l) => ({
          id: l.id,
          title: l.title,
          courseId: l.module.courseId,
          courseTitle: l.module.course.title,
        })),
      };
    }
  }

  return { mode: "none", courseTitle: null, lessons: [] };
}
