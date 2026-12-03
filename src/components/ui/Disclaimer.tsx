import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Clear notice used wherever demo / representative / concept content is shown. */
export function Disclaimer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 text-xs leading-relaxed text-muted", className)}>
      <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-cyan" strokeWidth={1.75} />
      <span>{children}</span>
    </p>
  );
}
