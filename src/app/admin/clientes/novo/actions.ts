"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type CreateClientState = { error?: string } | undefined;

export async function createClientAction(
  _prevState: CreateClientState,
  formData: FormData
): Promise<CreateClientState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const companyName = String(formData.get("companyName") ?? "").trim() || null;
  const tradeName = String(formData.get("tradeName") ?? "").trim() || null;
  const cnpj = String(formData.get("cnpj") ?? "").trim() || null;
  const taxRegime = String(formData.get("taxRegime") ?? "").trim() || null;

  if (!name || !email || password.length < 8) {
    return { error: "Preencha nome, e-mail e uma senha com pelo menos 8 caracteres." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "Já existe um usuário cadastrado com esse e-mail." };

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: "CLIENT", companyName, tradeName, cnpj, taxRegime },
  });

  revalidatePath("/admin/clientes");
  redirect(`/admin/clientes/${user.id}`);
}
