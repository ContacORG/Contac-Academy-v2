import { prisma } from "@/lib/prisma";

export async function getAccessibleCourseIds(userId: string): Promise<string[]> {
  const [direct, viaGroups] = await Promise.all([
    prisma.courseAccess.findMany({
      where: { userId },
      select: { courseId: true },
    }),
    prisma.courseAccess.findMany({
      where: { group: { members: { some: { userId } } } },
      select: { courseId: true },
    }),
  ]);

  const ids = new Set<string>();
  for (const row of direct) ids.add(row.courseId);
  for (const row of viaGroups) ids.add(row.courseId);
  return [...ids];
}

export async function userHasCourseAccess(userId: string, courseId: string) {
  const ids = await getAccessibleCourseIds(userId);
  return ids.includes(courseId);
}
