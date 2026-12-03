import { SplitHeading } from "@/components/animations/SplitHeading";
import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  index?: string;
  label: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
  titleId?: string;
  as?: "h1" | "h2";
}

/** Engineering-style section header: index + label rule, large display title, lead text. */
export function SectionHeader({
  index,
  label,
  title,
  intro,
  align = "left",
  className,
  titleId,
  as = "h2",
}: SectionHeaderProps) {
  return (
    <header className={cn("max-w-4xl", align === "center" && "mx-auto text-center", className)}>
      <p
        className={cn(
          "flex items-center gap-3 font-mono text-micro text-cyan uppercase",
          align === "center" && "justify-center",
        )}
      >
        {index ? <span className="text-titanium/70">{index}</span> : null}
        <span aria-hidden className="h-px w-10 bg-cyan/60" />
        <span>{label}</span>
      </p>
      <SplitHeading
        as={as}
        id={titleId}
        text={title}
        className="mt-6 text-display-md text-offwhite"
      />
      {intro ? (
        <p className="mx-[inherit] mt-6 max-w-2xl text-lead text-titanium/85">{intro}</p>
      ) : null}
    </header>
  );
}
