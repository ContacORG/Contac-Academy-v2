function toICSDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function buildICS({
  uid,
  title,
  description,
  startsAt,
  durationMinutes = 60,
  location,
}: {
  uid: string;
  title: string;
  description?: string | null;
  startsAt: Date;
  durationMinutes?: number;
  location?: string | null;
}): string {
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60 * 1000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Contac Academy//PT-BR",
    "BEGIN:VEVENT",
    `UID:${uid}@contac-academy`,
    `DTSTAMP:${toICSDate(new Date())}`,
    `DTSTART:${toICSDate(startsAt)}`,
    `DTEND:${toICSDate(endsAt)}`,
    `SUMMARY:${escapeICS(title)}`,
    description ? `DESCRIPTION:${escapeICS(description)}` : null,
    location ? `LOCATION:${escapeICS(location)}` : null,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);

  return lines.join("\r\n");
}

export function buildGoogleCalendarUrl({
  title,
  description,
  startsAt,
  durationMinutes = 60,
  location,
}: {
  title: string;
  description?: string | null;
  startsAt: Date;
  durationMinutes?: number;
  location?: string | null;
}): string {
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${toICSDate(startsAt)}/${toICSDate(endsAt)}`,
  });
  if (description) params.set("details", description);
  if (location) params.set("location", location);

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
