import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { Roadmap } from "@/components/sections/Roadmap";
import { Section } from "@/components/sections/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FeatureGrid } from "@/components/ui/FeatureGrid";
import { PageHero } from "@/components/ui/PageHero";
import { routes } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/research-development">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "rnd");
}

export default async function ResearchPage({
  params,
}: PageProps<"/[locale]/research-development">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages.rnd");
  const areas = t.raw("areas") as Array<{ title: string; text: string }>;
  const process = t.raw("process") as Array<{ step: string; title: string; text: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <Section id="areas" index="01" label={t("areasTitle")} title={t("areasTitle")}>
        <FeatureGrid items={areas} />
      </Section>
      <Section id="process" index="02" label={t("processTitle")} title={t("processTitle")} bordered>
        <Roadmap items={process.map((p) => ({ phase: p.step, title: p.title, text: p.text }))} />
      </Section>
      <section
        aria-labelledby="pilot-title"
        className="hairline border-t py-[var(--spacing-section)]"
      >
        <div className="container-site">
          <div className="frame-corners grid gap-10 border border-line bg-obsidian-2 p-8 md:grid-cols-12 md:p-14">
            <div className="md:col-span-8">
              <p className="font-mono text-micro text-cyan uppercase">03 — {t("pilotTitle")}</p>
              <h2 id="pilot-title" className="mt-5 text-display-md">
                {t("pilotTitle")}
              </h2>
              <p className="mt-6 max-w-2xl text-lead text-titanium/80">{t("pilotText")}</p>
            </div>
            <div className="flex items-end md:col-span-4 md:justify-end">
              <ButtonLink href={{ pathname: routes.contact, query: { intent: "pilot" } }} size="lg">
                {t("pilotCta")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
      <FinalCTASection />
    </>
  );
}
