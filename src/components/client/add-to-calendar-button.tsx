"use client";

import { CalendarPlus } from "lucide-react";
import { buildICS } from "@/lib/ics";
import { slugify } from "@/lib/slugify";

export function AddToCalendarButton({
  id,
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
    const ics = buildICS({
      uid: id,
      title,
      description,
      startsAt: new Date(startsAt),
      location,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(title)}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
