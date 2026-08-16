"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type SupportSettingsState = { success?: string } | undefined;

export async function updateSupportSettings(
  _prevState: SupportSettingsState,
  formData: FormData
): Promise<SupportSettingsState> {
  const whatsappNumber = String(formData.get("whatsappNumber") ?? "").trim() || null;
  const phoneNumber = String(formData.get("phoneNumber") ?? "").trim() || null;
  const email = String(formData.get("email") ?? "").trim() || null;
  const businessHours = String(formData.get("businessHours") ?? "").trim() || null;
  const message = String(formData.get("message") ?? "").trim() || null;

  await prisma.supportSettings.upsert({
    where: { id: 1 },
    update: { whatsappNumber, phoneNumber, email, businessHours, message },
    create: { id: 1, whatsappNumber, phoneNumber, email, businessHours, message },
  });

  revalidatePath("/admin/configuracoes");
  revalidatePath("/dashboard");
  revalidatePath("/meus-cursos");
  revalidatePath("/materiais");
  revalidatePath("/comunicados");
  revalidatePath("/perfil");

  return { success: "Configurações de suporte salvas com sucesso." };
}
