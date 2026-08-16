import { prisma } from "@/lib/prisma";

export async function getVisibleAnnouncements(userId: string, take?: number) {
  const groups = await prisma.userGroup.findMany({ where: { userId }, select: { groupId: true } });
  const groupIds = groups.map((g) => g.groupId);

  return prisma.announcement.findMany({
    where: {
      publishedAt: { lte: new Date() },
      OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
      AND: {
        OR: [
          { groupId: null, targetUserId: null },
          { groupId: { in: groupIds } },
          { targetUserId: userId },
        ],
      },
    },
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
    ...(take ? { take } : {}),
  });
}
