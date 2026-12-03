import {
  ArrowUpRight,
  Building2,
  Droplet,
  FlaskConical,
  Factory,
  Flame,
  Package,
  Shirt,
  Zap,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/animations/Reveal";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { routes } from "@/config/site";
import { Link } from "@/i18n/navigation";

export const INDUSTRY_KEYS = [
  "manufacturing",
  "chemical",
  "energy",
  "textile",
  "warehousing",
  "metal",
  "water",
] as const;

const icons = {
  manufacturing: Factory,
  chemical: FlaskConical,
  energy: Zap,
  textile: Shirt,
  warehousing: Package,
  metal: Flame,
  water: Droplet,
} as const;

/** Target sectors in a hairline spec grid. Explicitly not customer references. */
export async function IndustriesGrid({
  note,
  showUses = true,
}: {
  note: string;
  showUses?: boolean;
}) {
  const t = await getTranslations("industries");
  const nav = await getTranslations("nav");

  return (
    <div>
      <Reveal
        as="ul"
        className="hairline grid border-t border-l sm:grid-cols-2 lg:grid-cols-4"
        stagger={0.05}
      >
        {INDUSTRY_KEYS.map((key, i) => {
          const Icon = icons[key];
          const uses = t.raw(`items.${key}.uses`) as string[];
          return (
            <li
              key={key}
              data-reveal
              className="group hairline relative flex flex-col border-r border-b p-7 transition-colors duration-500 hover:bg-graphite-2"
            >
              <span
                aria-hidden
                className="absolute top-0 left-0 h-px w-0 bg-cyan transition-[width] duration-500 group-hover:w-full"
              />
              <div className="flex items-center justify-between">
                <Icon
                  aria-hidden
                  className="size-6 text-titanium/70 transition-colors group-hover:text-cyan"
                  strokeWidth={1.25}
                />
                <span className="font-mono text-micro text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-10 text-2xl">{t(`items.${key}.name`)}</h3>
              <p className="mt-3 text-sm leading-relaxed text-titanium/75">
                {t(`items.${key}.text`)}
              </p>
              {showUses ? (
                <div className="mt-auto pt-6">
                  <p className="font-mono text-[0.5625rem] tracking-[0.16em] text-muted uppercase">
                    {t("useCasesLabel")}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {uses.map((u) => (
                      <li
                        key={u}
                        className="border border-line px-2 py-1 text-[0.6875rem] text-titanium/80"
                      >
                        {u}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </li>
          );
        })}
        <li data-reveal className="hairline border-r border-b">
          <Link
            href={routes.contact}
            className="group flex h-full min-h-56 flex-col justify-between p-7 transition-colors hover:bg-cyan hover:text-obsidian"
          >
            <Building2
              aria-hidden
              className="size-6 text-cyan group-hover:text-obsidian"
              strokeWidth={1.25}
            />
            <span className="flex items-end justify-between font-display text-2xl text-offwhite group-hover:text-obsidian">
              {nav("contact")}
              <ArrowUpRight aria-hidden className="size-6" strokeWidth={1.25} />
            </span>
          </Link>
        </li>
      </Reveal>
      <Disclaimer className="mt-6">{note}</Disclaimer>
    </div>
  );
}
