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
  const pinned = formData.get("pinned") === "on";
  const publishAtRaw = String(formData.get("publishAt") ?? "");
  const publishedAt = publishAtRaw ? new Date(publishAtRaw) : new Date();

  const audience = String(formData.get("audience") ?? "todos");
  const groupId = audience === "grupo" ? String(formData.get("groupId") ?? "") || null : null;
  const targetUserId = audience === "cliente" ? String(formData.get("targetUserId") ?? "") || null : null;

  if (!title || !body) return { error: "Preencha o título e o texto do comunicado." };
  if (audience === "grupo" && !groupId) return { error: "Selecione um grupo." };
  if (audience === "cliente" && !targetUserId) return { error: "Selecione um cliente." };

  await prisma.announcement.create({
    data: {
      title,
      body,
      category,
      linkUrl,
      expiresAt,
      pinned,
      groupId,
      targetUserId,
      publishedAt,
      createdById: admin.user.id,
    },
  });

  revalidatePath("/admin/comunicados");
  revalidatePath("/comunicados");
  revalidatePath("/dashboard");
  return { success: publishedAt > new Date() ? "Comunicado agendado." : "Comunicado publicado." };
}

export async function deleteAnnouncementAction(announcementId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.announcement.delete({ where: { id: announcementId } });
  revalidatePath("/admin/comunicados");
  revalidatePath("/comunicados");
  revalidatePath("/dashboard");
}

export async function togglePinAction(announcementId: string, pinned: boolean) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.announcement.update({ where: { id: announcementId }, data: { pinned: !pinned } });
  revalidatePath("/admin/comunicados");
  revalidatePath("/comunicados");
  revalidatePath("/dashboard");
}
