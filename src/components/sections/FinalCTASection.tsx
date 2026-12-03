import { getTranslations } from "next-intl/server";
import { Magnetic } from "@/components/animations/Magnetic";
import { SplitHeading } from "@/components/animations/SplitHeading";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/site";

/** Scene 09 — minimalist closing statement with the three conversion paths. */
export async function FinalCTASection() {
  const t = await getTranslations("home.cta");
  return (
    <section
      aria-labelledby="cta-title"
      className="hairline relative isolate overflow-hidden border-t py-[calc(var(--spacing-section)*1.2)]"
    >
      <div
        aria-hidden
        className="tech-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
      />
      <svg
        aria-hidden
        viewBox="0 0 800 800"
        className="absolute top-1/2 left-1/2 -z-10 w-[min(120vw,1100px)] -translate-x-1/2 -translate-y-1/2 text-cyan"
      >
        {[120, 200, 280, 360].map((r, i) => (
          <circle
            key={r}
            cx="400"
            cy="400"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.14 - i * 0.025}
            strokeDasharray={i % 2 ? "2 8" : undefined}
          />
        ))}
        <line x1="400" y1="20" x2="400" y2="780" stroke="currentColor" strokeOpacity="0.06" />
        <line x1="20" y1="400" x2="780" y2="400" stroke="currentColor" strokeOpacity="0.06" />
      </svg>
      <div className="container-site text-center">
        <SplitHeading
          as="h2"
          id="cta-title"
          text={t("title")}
          className="mx-auto max-w-5xl text-display-lg text-offwhite"
        />
        <p className="mx-auto mt-8 max-w-2xl text-lead text-titanium/80">{t("text")}</p>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <Magnetic>
            <ButtonLink href={{ pathname: routes.contact, query: { intent: "demo" } }} size="lg">
              {t("demo")}
            </ButtonLink>
          </Magnetic>
          <Magnetic>
            <ButtonLink
              href={{ pathname: routes.contact, query: { intent: "pilot" } }}
              variant="secondary"
              size="lg"
            >
              {t("pilot")}
            </ButtonLink>
          </Magnetic>
          <ButtonLink href={routes.contact} variant="ghost" size="lg">
            {t("contact")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
