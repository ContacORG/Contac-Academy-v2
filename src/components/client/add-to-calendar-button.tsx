"use client";

import { CalendarPlus } from "lucide-react";
import { buildGoogleCalendarUrl } from "@/lib/ics";

export function AddToCalendarButton({
  title,
  description,
  startsAt,
  location,
}: {
  id: string;
  title: string;
  description?: string | null;
  startsAt: string;
  location?: string | null;
}) {
  function handleClick() {
    const url = buildGoogleCalendarUrl({
      title,
      description,
      startsAt: new Date(startsAt),
      location,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-semibold text-foreground transition hover:bg-surface-alt"
    >
      <CalendarPlus className="h-4 w-4" /> Adicionar à agenda
    </button>
  );
}
