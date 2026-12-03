import { cn } from "@/lib/cn";

/**
 * Temporary typographic wordmark. Replace this component (or render an SVG from
 * /public/brand) once the final WIDDEI logo is approved — it is used everywhere.
 */
export function Wordmark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-display font-medium text-offwhite select-none",
        className,
      )}
    >
      <span aria-hidden className="relative inline-block h-[0.9em] w-[0.38em]">
        <span className="absolute inset-y-0 left-0 w-[2px] bg-cyan" />
        <span className="absolute top-0 left-0 h-[2px] w-full bg-cyan" />
        <span className="absolute bottom-0 left-0 h-[2px] w-full bg-titanium/60" />
      </span>
      <span className={cn("tracking-[0.32em]", compact ? "text-sm" : "text-base")}>WIDDEI</span>
    </span>
  );
}
