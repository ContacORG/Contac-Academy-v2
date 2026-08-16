import { prisma } from "@/lib/prisma";

export async function getSupportSettings() {
  const settings = await prisma.supportSettings.findUnique({ where: { id: 1 } });
  if (settings) return settings;

  return prisma.supportSettings.create({
    data: { id: 1 },
  });
}

export function whatsappLink(number: string | null | undefined, message: string | null | undefined) {
  if (!number) return null;
  const digits = number.replace(/\D/g, "");
  const text = encodeURIComponent(message || "Olá! Preciso de ajuda.");
  return `https://wa.me/${digits}?text=${text}`;
}
