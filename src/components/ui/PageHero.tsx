import type { ReactNode } from "react";
import { SplitHeading } from "@/components/animations/SplitHeading";
import { cn } from "@/lib/cn";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
}

/** Hero used by inner pages: big typography over the technical grid, optional visual aside. */
export function PageHero({ eyebrow, title, subtitle, children, aside, className }: PageHeroProps) {
  return (
    <section
      className={cn(
        "hairline relative isolate overflow-hidden border-b pt-[calc(var(--header-h)+5rem)] pb-20 md:pb-28",
        className,
      )}
    >
      <div
        aria-hidden
        className="tech-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_75%)]"
      />
      <div
        aria-hidden
        className="absolute -top-40 right-[-10%] -z-10 h-[38rem] w-[38rem] rounded-full bg-cyan/[0.07] blur-[120px]"
      />
      <div className="container-site grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className={cn(aside ? "lg:col-span-6" : "lg:col-span-10")}>
          <p className="flex items-center gap-3 font-mono text-micro text-cyan uppercase">
            <span aria-hidden className="h-px w-10 bg-cyan/60" />
            {eyebrow}
          </p>
          <SplitHeading
            as="h1"
            trigger="mount"
            text={title}
            className="mt-6 text-display-lg text-offwhite"
          />
          <p className="mt-8 max-w-2xl text-lead text-titanium/85">{subtitle}</p>
          {children ? <div className="mt-10 flex flex-wrap gap-4">{children}</div> : null}
        </div>
        {aside ? <div className="min-w-0 lg:col-span-6">{aside}</div> : null}
      </div>
    </section>
  );
}
