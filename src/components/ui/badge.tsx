const VARIANTS = {
  success: "bg-success-soft text-success",
  critical: "bg-critical-soft text-critical",
  accent: "bg-accent-soft text-accent-strong",
  primary: "bg-primary-soft text-primary-strong",
  neutral: "bg-surface-alt text-muted",
};

export function Badge({
  children,
  variant = "neutral",
}: {
  children: React.ReactNode;
  variant?: keyof typeof VARIANTS;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANTS[variant]}`}
    >
      {children}
    </span>
  );
}
