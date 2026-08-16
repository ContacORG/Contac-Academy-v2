import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { getCourseTheme } from "@/lib/course-themes";

export function CourseCard({
  id,
  title,
  description,
  category,
  coverImageUrl,
  percent,
  completed,
  total,
}: {
  id: string;
  title: string;
  description: string | null;
  category?: string | null;
  coverImageUrl?: string | null;
  percent: number;
  completed: number;
  total: number;
}) {
  const theme = getCourseTheme(category);

  return (
    <Link
      href={`/cursos/${id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-primary/25 hover:shadow-card-hover"
    >
      <div
        className="bg-grid-light relative flex h-32 flex-col justify-between overflow-hidden p-4"
        style={{ background: theme.gradient }}
      >
        {coverImageUrl && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImageUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div aria-hidden className="absolute inset-0 bg-black/25" />
          </>
        )}
        <div
          aria-hidden
          className="absolute -bottom-10 -right-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex items-center justify-between">
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            {theme.label}
          </span>
          <PlayCircle className="h-5 w-5 text-white/70 transition-transform duration-200 group-hover:scale-110 group-hover:text-white" />
        </div>
        <p className="relative font-[family-name:var(--font-display)] text-lg font-bold uppercase leading-tight tracking-tight text-white text-balance">
          {title}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        {description && (
          <p className="line-clamp-2 text-sm text-muted">{description}</p>
        )}
        <div className="mt-auto flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-faint">
            <span>
              {completed}/{total} aulas concluídas
            </span>
            <span className="font-semibold text-accent-strong">{percent}%</span>
          </div>
          <ProgressBar percent={percent} />
        </div>
      </div>
    </Link>
  );
}
