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

export function formatCNPJ(value: string | null | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 14) return value;
  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );
}
