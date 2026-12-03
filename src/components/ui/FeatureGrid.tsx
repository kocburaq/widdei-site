import type { ReactNode } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/cn";

export interface FeatureItem {
  title: string;
  text: string;
  meta?: ReactNode;
  icon?: ReactNode;
}

/**
 * Hairline grid of features — shared border lines instead of floating rounded cards,
 * reading like a technical specification sheet.
 */
export function FeatureGrid({
  items,
  columns = 3,
  numbered = true,
  className,
}: {
  items: FeatureItem[];
  columns?: 2 | 3 | 4;
  numbered?: boolean;
  className?: string;
}) {
  const cols = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-2 lg:grid-cols-3",
    4: "md:grid-cols-2 lg:grid-cols-4",
  }[columns];
  return (
    <Reveal
      as="ul"
      className={cn("hairline grid border-t border-l", cols, className)}
      stagger={0.05}
    >
      {items.map((item, i) => (
        <li
          key={item.title}
          data-reveal
          className="group hairline relative border-r border-b p-7 transition-colors duration-500 hover:bg-graphite-2 md:p-9"
        >
          <span
            aria-hidden
            className="absolute top-0 left-0 h-px w-0 bg-cyan transition-[width] duration-500 ease-[var(--ease-industrial)] group-hover:w-full"
          />
          <div className="flex items-start justify-between gap-4">
            {numbered ? (
              <span className="font-mono text-micro text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
            ) : (
              <span>{item.icon}</span>
            )}
            {item.meta}
          </div>
          {numbered && item.icon ? <div className="mt-6 text-cyan">{item.icon}</div> : null}
          <h3 className="mt-6 text-xl text-offwhite md:text-2xl">{item.title}</h3>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-titanium/80">{item.text}</p>
        </li>
      ))}
    </Reveal>
  );
}
