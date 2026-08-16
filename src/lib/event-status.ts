const LIVE_WINDOW_HOURS = 2;

export type EventStatus = "em-breve" | "hoje" | "ao-vivo" | "gravacao" | "encerrado";

export function getEventStatus(
  startsAt: Date,
  recordingUrl: string | null | undefined,
  now: Date = new Date()
): { status: EventStatus; label: string; variant: "success" | "critical" | "accent" | "primary" | "neutral" } {
  const startMs = startsAt.getTime();
  const nowMs = now.getTime();
  const liveEndsMs = startMs + LIVE_WINDOW_HOURS * 60 * 60 * 1000;

  if (nowMs >= startMs && nowMs <= liveEndsMs) {
    return { status: "ao-vivo", label: "Ao vivo", variant: "critical" };
  }

  if (nowMs > liveEndsMs) {
    if (recordingUrl) {
      return { status: "gravacao", label: "Gravação disponível", variant: "success" };
    }
    return { status: "encerrado", label: "Encerrado", variant: "neutral" };
  }

  const sameDay =
    startsAt.getFullYear() === now.getFullYear() &&
    startsAt.getMonth() === now.getMonth() &&
    startsAt.getDate() === now.getDate();

  if (sameDay) {
    return { status: "hoje", label: "Hoje", variant: "accent" };
  }

  return { status: "em-breve", label: "Em breve", variant: "primary" };
}
