export function formatDuration(seconds: number): string | null {
  if (!seconds || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) return `${h}h${m ? `${m.toString().padStart(2, "0")}min` : ""}`;
  if (m > 0) return `${m}min${s ? ` ${s}s` : ""}`;
  return `${s}s`;
}

export function formatTotalDuration(totalSeconds: number): string | null {
  return formatDuration(totalSeconds);
}
