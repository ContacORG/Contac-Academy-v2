"use server";

import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type MaterialState = { error?: string; success?: string } | undefined;

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function createMaterialAction(
  _prevState: MaterialState,
  formData: FormData
): Promise<MaterialState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "").trim() || null;
  const courseId = String(formData.get("courseId") ?? "") || null;
  const lessonId = String(formData.get("lessonId") ?? "") || null;
  const file = formData.get("file") as File | null;

  if (!title) return { error: "Informe um título para o material." };
  if (!file || file.size === 0) return { error: "Selecione um arquivo para enviar." };

  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.name) || "";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, safeName), buffer);

  await prisma.material.create({
    data: {
      title,
      description,
      category,
      courseId: courseId || null,
      lessonId: lessonId || null,
      fileUrl: `/uploads/${safeName}`,
      fileType: (ext.replace(".", "") || "arquivo").toLowerCase(),
    },
  });

  revalidatePath("/admin/materiais");
  revalidatePath("/materiais");
  return { success: "Material enviado." };
}

export async function deleteMaterialAction(materialId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.material.delete({ where: { id: materialId } });
  revalidatePath("/admin/materiais");
  revalidatePath("/materiais");
}

export async function toggleMaterialArchivedAction(materialId: string, archived: boolean) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.material.update({ where: { id: materialId }, data: { archived: !archived } });
  revalidatePath("/admin/materiais");
  revalidatePath("/materiais");
  revalidatePath("/dashboard");
}
