export type CourseTheme = {
  label: string;
  gradient: string;
};

const PALETTE = [
  "linear-gradient(135deg, #154485, #081D38)",
  "linear-gradient(135deg, #D9A105, #8A5F1D)",
  "linear-gradient(135deg, #2F7D5E, #0D3B2C)",
  "linear-gradient(135deg, #6B4FA0, #382357)",
  "linear-gradient(135deg, #0E7C86, #0A3A40)",
  "linear-gradient(135deg, #4A5A6B, #1F2A35)",
  "linear-gradient(135deg, #B2456B, #5C1F32)",
  "linear-gradient(135deg, #3E6B3E, #1B2E1B)",
];

const DEFAULT_THEME: CourseTheme = {
  label: "Geral",
  gradient: PALETTE[0],
};

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getCourseTheme(category: string | null | undefined): CourseTheme {
  if (!category) return DEFAULT_THEME;
  const gradient = PALETTE[hashString(category) % PALETTE.length];
  return { label: category, gradient };
}
