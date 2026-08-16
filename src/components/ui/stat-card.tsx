import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <div className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-soft transition-transform duration-200 group-hover:scale-105"
        style={{ background: "linear-gradient(135deg, var(--primary-mid), var(--primary-strong))" }}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums tracking-tight text-foreground">
          {value}
        </p>
        <p className="truncate text-xs text-muted">{label}</p>
      </div>
    </div>
  );
}
