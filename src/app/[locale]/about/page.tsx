import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/animations/Reveal";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { Section } from "@/components/sections/Section";
import { FeatureGrid } from "@/components/ui/FeatureGrid";
import { PageHero } from "@/components/ui/PageHero";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "about");
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages.about");
  const approach = t.raw("approach") as Array<{ title: string; text: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <section
        aria-label={`${t("missionTitle")} / ${t("visionTitle")}`}
        className="py-[var(--spacing-section)]"
      >
        <Reveal className="container-site grid gap-px border border-line bg-line md:grid-cols-2">
          {[
            { k: t("missionTitle"), v: t("mission") },
            { k: t("visionTitle"), v: t("vision") },
          ].map((b, i) => (
            <article key={b.k} data-reveal className="bg-obsidian p-8 md:p-14">
              <p className="font-mono text-micro text-cyan uppercase">
                {String(i + 1).padStart(2, "0")} — {b.k}
              </p>
              <p className="mt-8 font-display text-2xl leading-snug text-offwhite md:text-3xl">
                {b.v}
              </p>
            </article>
          ))}
        </Reveal>
      </section>
      <Section
        id="approach"
        index="03"
        label={t("approachTitle")}
        title={t("approachTitle")}
        bordered
      >
        <FeatureGrid items={approach} columns={4} />
        <p className="mt-16 font-display text-display-md text-titanium/30">{siteConfig.slogan}</p>
      </Section>
      <FinalCTASection />
    </>
  );
}
