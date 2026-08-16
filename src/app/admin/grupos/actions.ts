"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type GroupState = { error?: string; success?: string } | undefined;

export async function createGroupAction(
  _prevState: GroupState,
  formData: FormData
): Promise<GroupState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!name) return { error: "Informe um nome para o grupo." };

  const existing = await prisma.clientGroup.findUnique({ where: { name } });
  if (existing) return { error: "Já existe um grupo com esse nome." };

  await prisma.clientGroup.create({ data: { name, description } });
  revalidatePath("/admin/grupos");
  return { success: "Grupo criado." };
}

export async function updateGroupAction(
  groupId: string,
  _prevState: GroupState,
  formData: FormData
): Promise<GroupState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!name) return { error: "Informe um nome para o grupo." };

  await prisma.clientGroup.update({ where: { id: groupId }, data: { name, description } });
  revalidatePath(`/admin/grupos/${groupId}`);
  revalidatePath("/admin/grupos");
  return { success: "Grupo atualizado." };
}

export async function deleteGroupAction(groupId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.clientGroup.delete({ where: { id: groupId } });
  revalidatePath("/admin/grupos");
  redirect("/admin/grupos");
}
