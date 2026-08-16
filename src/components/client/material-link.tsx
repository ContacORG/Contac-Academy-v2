"use client";

export function MaterialLink({
  materialId,
  href,
  className,
  children,
}: {
  materialId: string;
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        navigator.sendBeacon(
          "/api/track-download",
          new Blob([JSON.stringify({ materialId })], { type: "application/json" })
        );
      }}
    >
      {children}
    </a>
  );
}
