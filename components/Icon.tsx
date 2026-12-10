export function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <div
      className={`${size === "lg" ? "w-10 h-10" : "w-9 h-9"} rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0`}
    >
      <Icon name="menu_book" className="text-title-md" />
    </div>
  );
}
