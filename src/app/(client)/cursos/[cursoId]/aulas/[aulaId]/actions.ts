"use server";

import { revalidatePath } from "next/cache";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";

export async function toggleLessonComplete(
  courseId: string,
  lessonId: string,
  complete: boolean
) {
  const session = await getEffectiveSession();
  if (!session) return;
  const userId = session.userId;

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: { completedAt: complete ? new Date() : null },
    create: { userId, lessonId, completedAt: complete ? new Date() : null },
  });

  if (complete) {
    await prisma.accessLog.create({
      data: { userId, action: "LESSON_COMPLETE", entityId: lessonId },
    });
  }

  revalidatePath(`/cursos/${courseId}`);
  revalidatePath(`/cursos/${courseId}/aulas/${lessonId}`);
  revalidatePath("/dashboard");
}

export async function updateLessonPosition(
  lessonId: string,
  positionSeconds: number,
  durationSeconds: number
) {
  const session = await getEffectiveSession();
  if (!session) return;
  const userId = session.userId;

  const existing = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  });
  if (existing?.completedAt) return;

  const watchedRatio = durationSeconds > 0 ? positionSeconds / durationSeconds : 0;
  const autoComplete = watchedRatio >= 0.8;

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: {
      lastPositionSeconds: positionSeconds,
      completedAt: autoComplete ? new Date() : undefined,
    },
    create: {
      userId,
      lessonId,
      lastPositionSeconds: positionSeconds,
      completedAt: autoComplete ? new Date() : null,
    },
  });

  if (autoComplete) {
    await prisma.accessLog.create({
      data: { userId, action: "LESSON_COMPLETE", entityId: lessonId },
    });
  }
}
