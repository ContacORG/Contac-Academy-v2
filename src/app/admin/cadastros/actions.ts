"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export async function approveRegistrationAction(userId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.user.update({ where: { id: userId }, data: { status: "ACTIVE" } });
  revalidatePath("/admin/cadastros");
  revalidatePath("/admin/clientes");
  revalidatePath("/admin");
  redirect(`/admin/clientes/${userId}`);
}

export async function rejectRegistrationAction(userId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin/cadastros");
  revalidatePath("/admin/clientes");
  revalidatePath("/admin");
}
