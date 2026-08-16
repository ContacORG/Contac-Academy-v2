"use server";

import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";

export async function markNotificationsChecked() {
  const session = await getEffectiveSession();
  if (!session) return;

  await prisma.user.update({
    where: { id: session.userId },
    data: { notificationsCheckedAt: new Date() },
  });
}
