import type { ReactNode } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";

/** Standard page section with an engineering header. */
export function Section({
  id,
  index,
  label,
  title,
  intro,
  children,
  className,
  bordered = false,
}: {
  id: string;
  index?: string;
  label: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
  bordered?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        "relative py-[var(--spacing-section)]",
        bordered && "hairline border-t",
        className,
      )}
    >
      <div className="container-site">
        <SectionHeader
          index={index}
          label={label}
          title={title}
          intro={intro}
          titleId={`${id}-title`}
        />
        <div className="mt-14">{children}</div>
      </div>
    </section>
  );
}
