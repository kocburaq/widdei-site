import { cn } from "@/lib/cn";

export type Status = "inDevelopment" | "planned" | "research" | "concept";

const tone: Record<Status, string> = {
  inDevelopment: "text-cyan border-cyan/40 [&>i]:bg-cyan",
  planned: "text-titanium border-titanium/30 [&>i]:bg-titanium",
  research: "text-signal-amber border-signal-amber/40 [&>i]:bg-signal-amber",
  concept: "text-titanium border-titanium/30 [&>i]:bg-titanium/70",
};

/** Small mono chip that labels the development stage of a capability. */
export function StatusBadge({
  status,
  label,
  className,
}: {
  status: Status;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] uppercase",
        tone[status],
        className,
      )}
    >
      <i aria-hidden className="size-1.5" />
      {label}
    </span>
  );
}
