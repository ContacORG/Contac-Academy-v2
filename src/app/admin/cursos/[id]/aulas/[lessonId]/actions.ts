"use server";

import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";
import { detectVideoSource } from "@/lib/video-source";

export type LessonFormState = { error?: string; success?: string } | undefined;

const VIDEO_DIR = path.join(process.cwd(), "storage", "videos");

async function deleteLocalVideoFile(videoUrl: string | null) {
  if (videoUrl && !/^https?:\/\//.test(videoUrl)) {
    await unlink(path.join(VIDEO_DIR, videoUrl)).catch(() => {});
  }
}

export async function updateLessonAction(
  courseId: string,
  lessonId: string,
  _prevState: LessonFormState,
  formData: FormData
): Promise<LessonFormState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const videoLink = String(formData.get("videoLink") ?? "").trim();
  const removeVideo = formData.get("removeVideo") === "on";
  const thumbnailUrl = String(formData.get("thumbnailUrl") ?? "").trim() || null;
  const durationMinutes = Number(formData.get("durationMinutes") ?? 0) || 0;
  const status = formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";

  if (!title) return { error: "Informe o título da aula." };

  const existing = await prisma.lesson.findUnique({ where: { id: lessonId } });
  const videoFile = formData.get("videoFile") as File | null;

  let videoUrl = existing?.videoUrl ?? null;
  let videoProvider = existing?.videoProvider ?? null;

  if (removeVideo) {
    await deleteLocalVideoFile(existing?.videoProvider === "upload" ? existing.videoUrl : null);
    videoUrl = null;
    videoProvider = null;
  } else if (videoFile && videoFile.size > 0) {
    await mkdir(VIDEO_DIR, { recursive: true });
    if (existing?.videoProvider === "upload") {
      await deleteLocalVideoFile(existing.videoUrl);
    }

    const ext = path.extname(videoFile.name) || ".mp4";
    const safeName = `${lessonId}-${Date.now()}${ext}`;
    const buffer = Buffer.from(await videoFile.arrayBuffer());
    await writeFile(path.join(VIDEO_DIR, safeName), buffer);
    videoUrl = safeName;
    videoProvider = "upload";
  } else if (videoLink) {
    const detected = detectVideoSource(videoLink);
    if (existing?.videoProvider === "upload") {
      await deleteLocalVideoFile(existing.videoUrl);
    }
    videoUrl = detected.value;
    videoProvider = detected.provider;
  }
  // If neither a file, a link, nor removal was submitted: keep the existing video untouched.

  await prisma.lesson.update({
    where: { id: lessonId },
    data: {
      title,
      description,
      videoUrl,
      videoProvider,
      thumbnailUrl,
      durationSeconds: Math.round(durationMinutes * 60),
      status,
    },
  });

  revalidatePath(`/admin/cursos/${courseId}`);
  revalidatePath(`/admin/cursos/${courseId}/aulas/${lessonId}`);
  revalidatePath(`/cursos/${courseId}`);
  revalidatePath(`/cursos/${courseId}/aulas/${lessonId}`);
  revalidatePath("/dashboard");
  return { success: "Aula atualizada." };
}

export async function deleteLessonFromEditor(courseId: string, lessonId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (lesson?.videoProvider === "upload") {
    await deleteLocalVideoFile(lesson.videoUrl);
  }

  await prisma.lesson.delete({ where: { id: lessonId } });
  revalidatePath(`/admin/cursos/${courseId}`);
  redirect(`/admin/cursos/${courseId}`);
}
