const SIZES = {
  sm: "h-12",
  md: "h-10",
  lg: "h-12",
};

export function Logo({
  size = "sm",
  onDark = false,
  className = "",
}: {
  size?: keyof typeof SIZES;
  onDark?: boolean;
  className?: string;
}) {
  const img = (
    <img
      src="/brand/logo-academy.png"
      alt="Contac Academy"
      className={`w-auto ${SIZES[size]}`}
    />
  );

  if (onDark) {
    return (
      <div className={`inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-soft ${className}`}>
        {img}
      </div>
    );
  }

  return <div className={className}>{img}</div>;
}
