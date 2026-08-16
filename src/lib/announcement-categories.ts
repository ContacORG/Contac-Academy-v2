export const ANNOUNCEMENT_CATEGORIES = [
  "Importante",
  "Evento",
  "Tributário",
  "Prazo",
  "Novidade",
] as const;

export function announcementBadgeVariant(
  category: string | null | undefined
): "success" | "critical" | "accent" | "primary" | "neutral" {
  switch (category) {
    case "Importante":
      return "critical";
    case "Evento":
      return "accent";
    case "Tributário":
      return "primary";
    case "Prazo":
      return "critical";
    case "Novidade":
      return "success";
    default:
      return "neutral";
  }
}
