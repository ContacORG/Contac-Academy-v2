"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export type SignupState = { error?: string; success?: boolean } | undefined;

export async function signupAction(
  _prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const companyName = String(formData.get("companyName") ?? "").trim();
  const cnpj = String(formData.get("cnpj") ?? "").trim() || null;
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!name || !email || !companyName) {
    return { error: "Preencha nome, e-mail e empresa." };
  }
  if (password.length < 8) {
    return { error: "A senha deve ter pelo menos 8 caracteres." };
  }
  if (password !== confirmPassword) {
    return { error: "As senhas não coincidem." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Já existe um cadastro com esse e-mail. Se já é cliente, use a tela de login." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "CLIENT",
      status: "PENDING",
      companyName,
      cnpj,
    },
  });

  return { success: true };
}
