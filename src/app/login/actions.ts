"use server";

import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AuthError } from "next-auth";

export type LoginState = { error?: string } | undefined;

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = String(formData.get("callbackUrl") ?? "") || "/";

  if (!email || !password) {
    return { error: "Informe e-mail e senha." };
  }

  const existing = await prisma.user.findUnique({ where: { email }, select: { status: true } });
  if (existing?.status === "PENDING") {
    return {
      error: "Seu cadastro ainda está aguardando aprovação da equipe Contac. Avisaremos por e-mail quando o acesso for liberado.",
    };
  }
  if (existing?.status === "BLOCKED") {
    return { error: "Seu acesso está bloqueado. Fale com a equipe Contac." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-mail ou senha inválidos." };
    }
    throw error;
  }
}
