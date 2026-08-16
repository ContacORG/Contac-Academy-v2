"use server";

import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type CourseFormState = { error?: string; success?: string } | undefined;

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function updateCourseInfo(
  courseId: string,
  _prevState: CourseFormState,
  formData: FormData
): Promise<CourseFormState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "").trim() || null;
  const targetRegimes = formData.getAll("targetRegimes").map(String).join(",") || null;
  const removeCoverImage = formData.get("removeCoverImage") === "on";
  if (!title) return { error: "Informe o título do curso." };

  let coverImageUrl: string | null | undefined = undefined;
  const coverFile = formData.get("coverImageFile") as File | null;
  if (coverFile && coverFile.size > 0) {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const ext = path.extname(coverFile.name) || "";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const buffer = Buffer.from(await coverFile.arrayBuffer());
    await writeFile(path.join(UPLOAD_DIR, safeName), buffer);
    coverImageUrl = `/uploads/${safeName}`;
  } else if (removeCoverImage) {
    coverImageUrl = null;
  }

  await prisma.course.update({
    where: { id: courseId },
    data: {
      title,
      description,
      category,
      targetRegimes,
      ...(coverImageUrl !== undefined ? { coverImageUrl } : {}),
    },
  });

  revalidatePath(`/admin/cursos/${courseId}`);
  revalidatePath("/admin/cursos");
  revalidatePath("/dashboard");
  revalidatePath("/meus-cursos");
  return { success: "Curso atualizado." };
}

export async function toggleCourseStatus(courseId: string, currentStatus: "DRAFT" | "PUBLISHED") {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.course.update({
    where: { id: courseId },
    data: { status: currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED" },
  });

  revalidatePath(`/admin/cursos/${courseId}`);
  revalidatePath("/admin/cursos");
  revalidatePath("/meus-cursos");
  revalidatePath("/dashboard");
}

export async function archiveCourseAction(courseId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.course.update({ where: { id: courseId }, data: { status: "ARCHIVED" } });
  revalidatePath(`/admin/cursos/${courseId}`);
  revalidatePath("/admin/cursos");
  revalidatePath("/meus-cursos");
  revalidatePath("/dashboard");
}

export async function restoreCourseAction(courseId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.course.update({ where: { id: courseId }, data: { status: "DRAFT" } });
  revalidatePath(`/admin/cursos/${courseId}`);
  revalidatePath("/admin/cursos");
}

export async function deleteCourseAction(courseId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.course.delete({ where: { id: courseId } });
  revalidatePath("/admin/cursos");
  redirect("/admin/cursos");
}

export async function updateCourseAccess(courseId: string, formData: FormData) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const groupIds = formData.getAll("groupIds").map(String);
  const userIds = formData.getAll("userIds").map(String);

  await prisma.courseAccess.deleteMany({ where: { courseId } });
  const rows = [
    ...groupIds.map((groupId) => ({ courseId, groupId })),
    ...userIds.map((userId) => ({ courseId, userId })),
  ];
  if (rows.length > 0) {
    await prisma.courseAccess.createMany({ data: rows });
  }

  revalidatePath(`/admin/cursos/${courseId}`);
  revalidatePath("/meus-cursos");
  revalidatePath("/dashboard");
}

export async function createModuleAction(courseId: string, formData: FormData) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const lastModule = await prisma.module.findFirst({
    where: { courseId },
    orderBy: { orderIndex: "desc" },
  });

  await prisma.module.create({
    data: { courseId, title, orderIndex: (lastModule?.orderIndex ?? -1) + 1 },
  });

  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function createLessonAction(courseId: string, moduleId: string, formData: FormData) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const lastLesson = await prisma.lesson.findFirst({
    where: { moduleId },
    orderBy: { orderIndex: "desc" },
  });

  await prisma.lesson.create({
    data: { moduleId, title, orderIndex: (lastLesson?.orderIndex ?? -1) + 1, status: "DRAFT" },
  });

  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function deleteModuleAction(courseId: string, moduleId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.module.delete({ where: { id: moduleId } });
  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function moveModuleAction(
  courseId: string,
  moduleId: string,
  direction: "up" | "down"
) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const modules = await prisma.module.findMany({
    where: { courseId },
    orderBy: { orderIndex: "asc" },
  });
  const index = modules.findIndex((m) => m.id === moduleId);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= modules.length) return;

  const a = modules[index];
  const b = modules[swapIndex];
  await prisma.$transaction([
    prisma.module.update({ where: { id: a.id }, data: { orderIndex: b.orderIndex } }),
    prisma.module.update({ where: { id: b.id }, data: { orderIndex: a.orderIndex } }),
  ]);

  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function deleteLessonAction(courseId: string, lessonId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.lesson.delete({ where: { id: lessonId } });
  revalidatePath(`/admin/cursos/${courseId}`);
}

export async function moveLessonAction(
  courseId: string,
  moduleId: string,
  lessonId: string,
  direction: "up" | "down"
) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const lessons = await prisma.lesson.findMany({
    where: { moduleId },
    orderBy: { orderIndex: "asc" },
  });
  const index = lessons.findIndex((l) => l.id === lessonId);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= lessons.length) return;

  const a = lessons[index];
  const b = lessons[swapIndex];
  await prisma.$transaction([
    prisma.lesson.update({ where: { id: a.id }, data: { orderIndex: b.orderIndex } }),
    prisma.lesson.update({ where: { id: b.id }, data: { orderIndex: a.orderIndex } }),
  ]);

  revalidatePath(`/admin/cursos/${courseId}`);
}
