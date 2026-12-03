"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

function SwitcherInner({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams();
  const query = Object.fromEntries(search.entries());

  return (
    <nav
      aria-label={t("language")}
      className={cn("flex items-center gap-1 font-mono text-xs", className)}
    >
      <Globe aria-hidden className="mr-1 size-3.5 text-muted" strokeWidth={1.5} />
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 ? (
            <span aria-hidden className="text-muted/60">
              /
            </span>
          ) : null}
          <Link
            href={{ pathname, query }}
            locale={l}
            hrefLang={l}
            lang={l}
            onClick={onNavigate}
            aria-current={l === locale ? "true" : undefined}
            className={cn(
              "px-1 py-1 tracking-[0.14em] uppercase transition-colors",
              l === locale ? "text-offwhite" : "text-muted hover:text-cyan",
            )}
          >
            {l}
          </Link>
        </span>
      ))}
    </nav>
  );
}

export function LocaleSwitcher(props: { className?: string; onNavigate?: () => void }) {
  return (
    <Suspense fallback={<span className={cn("h-6 w-16", props.className)} />}>
      <SwitcherInner {...props} />
    </Suspense>
  );
}
