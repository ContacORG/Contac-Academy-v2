"use server";

import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export type ForgotState = { submitted: boolean; resetUrl?: string } | undefined;

export async function requestPasswordReset(
  _prevState: ForgotState,
  formData: FormData
): Promise<ForgotState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { submitted: false };

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.status === "BLOCKED") {
    return { submitted: true };
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  await prisma.passwordReset.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 30),
    },
  });

  return { submitted: true, resetUrl: `/redefinir-senha/${rawToken}` };
}
