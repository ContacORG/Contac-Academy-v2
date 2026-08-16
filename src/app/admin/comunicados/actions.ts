"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type AnnouncementState = { error?: string; success?: string } | undefined;

export async function createAnnouncementAction(
  _prevState: AnnouncementState,
  formData: FormData
): Promise<AnnouncementState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() || null;
  const linkUrl = String(formData.get("linkUrl") ?? "").trim() || null;
  const expiresAtRaw = String(formData.get("expiresAt") ?? "");
  const expiresAt = expiresAtRaw ? new Date(expiresAtRaw) : null;

  if (!title || !body) return { error: "Preencha o título e o texto do comunicado." };

  await prisma.announcement.create({
    data: {
      title,
      body,
      category,
      linkUrl,
      expiresAt,
      publishedAt: new Date(),
      createdById: admin.user.id,
    },
  });

  revalidatePath("/admin/comunicados");
  revalidatePath("/comunicados");
  revalidatePath("/dashboard");
  return { success: "Comunicado publicado." };
}

export async function deleteAnnouncementAction(announcementId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.announcement.delete({ where: { id: announcementId } });
  revalidatePath("/admin/comunicados");
  revalidatePath("/comunicados");
  revalidatePath("/dashboard");
}
