"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type ActionState = { error?: string; success?: string } | undefined;

export async function updateClientInfo(
  clientId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const companyName = String(formData.get("companyName") ?? "").trim() || null;
  const tradeName = String(formData.get("tradeName") ?? "").trim() || null;
  const cnpj = String(formData.get("cnpj") ?? "").trim() || null;
  const taxRegime = String(formData.get("taxRegime") ?? "").trim() || null;
  if (!name || !email) return { error: "Preencha nome e e-mail." };

  const conflict = await prisma.user.findFirst({ where: { email, NOT: { id: clientId } } });
  if (conflict) return { error: "Já existe outro usuário cadastrado com esse e-mail." };

  await prisma.user.update({
    where: { id: clientId },
    data: { name, email, companyName, tradeName, cnpj, taxRegime },
  });
  revalidatePath(`/admin/clientes/${clientId}`);
  revalidatePath("/admin/clientes");
  revalidatePath("/dashboard");
  return { success: "Dados atualizados." };
}

export async function toggleClientStatus(clientId: string, currentStatus: "ACTIVE" | "BLOCKED") {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.user.update({
    where: { id: clientId },
    data: { status: currentStatus === "ACTIVE" ? "BLOCKED" : "ACTIVE" },
  });
  revalidatePath(`/admin/clientes/${clientId}`);
  revalidatePath("/admin/clientes");
}

export async function resetClientPassword(
  clientId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const newPassword = String(formData.get("newPassword") ?? "");
  if (newPassword.length < 8) return { error: "A senha deve ter pelo menos 8 caracteres." };

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: clientId }, data: { passwordHash } });
  return { success: "Senha redefinida com sucesso." };
}

export async function updateClientGroups(clientId: string, formData: FormData) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const groupIds = formData.getAll("groupIds").map(String);
  await prisma.userGroup.deleteMany({ where: { userId: clientId } });
  if (groupIds.length > 0) {
    await prisma.userGroup.createMany({
      data: groupIds.map((groupId) => ({ userId: clientId, groupId })),
    });
  }
  revalidatePath(`/admin/clientes/${clientId}`);
  revalidatePath("/admin/grupos");
}

export async function updateClientCourseAccess(clientId: string, formData: FormData) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const courseIds = formData.getAll("courseIds").map(String);
  await prisma.courseAccess.deleteMany({ where: { userId: clientId } });
  if (courseIds.length > 0) {
    await prisma.courseAccess.createMany({
      data: courseIds.map((courseId) => ({ courseId, userId: clientId })),
    });
  }
  revalidatePath(`/admin/clientes/${clientId}`);
  revalidatePath("/meus-cursos");
  revalidatePath("/dashboard");
}

export async function deleteClientAction(clientId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.user.delete({ where: { id: clientId } });
  revalidatePath("/admin/clientes");
  redirect("/admin/clientes");
}
