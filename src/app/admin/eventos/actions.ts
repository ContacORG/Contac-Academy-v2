"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type EventState = { error?: string; success?: string } | undefined;

export async function createEventAction(
  _prevState: EventState,
  formData: FormData
): Promise<EventState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const startsAtRaw = String(formData.get("startsAt") ?? "");
  const isOnline = formData.get("isOnline") === "on";
  const location = String(formData.get("location") ?? "").trim() || null;
  const meetingUrl = String(formData.get("meetingUrl") ?? "").trim() || null;
  const courseId = String(formData.get("courseId") ?? "").trim() || null;

  if (!title || !startsAtRaw) return { error: "Preencha o título e a data do evento." };

  const startsAt = new Date(startsAtRaw);
  if (Number.isNaN(startsAt.getTime())) return { error: "Data inválida." };

  await prisma.event.create({
    data: {
      title,
      description,
      startsAt,
      isOnline,
      location,
      meetingUrl,
      courseId,
      createdById: admin.user.id,
    },
  });

  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  revalidatePath("/dashboard");
  return { success: "Evento criado." };
}

export async function updateEventRecording(
  eventId: string,
  _prevState: EventState,
  formData: FormData
): Promise<EventState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const recordingUrl = String(formData.get("recordingUrl") ?? "").trim() || null;

  await prisma.event.update({ where: { id: eventId }, data: { recordingUrl } });

  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  return { success: "Gravação atualizada." };
}

export async function deleteEventAction(eventId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.event.delete({ where: { id: eventId } });
  revalidatePath("/admin/eventos");
  revalidatePath("/eventos");
  revalidatePath("/dashboard");
}
