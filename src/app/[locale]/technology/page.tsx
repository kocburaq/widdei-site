import { Boxes, Cpu, Eye, Navigation, Network, Radar } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EcosystemScene } from "@/components/demonstrations/EcosystemScene";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { Section } from "@/components/sections/Section";
import { FeatureGrid } from "@/components/ui/FeatureGrid";
import { PageHero } from "@/components/ui/PageHero";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

const icons = [Eye, Cpu, Navigation, Radar, Boxes, Network];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/technology">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "technology");
}

export default async function TechnologyPage({ params }: PageProps<"/[locale]/technology">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages.technology");
  const pillars = t.raw("pillars") as Array<{ title: string; text: string }>;
  const principles = t.raw("principles") as Array<{ title: string; text: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <Section id="pillars" index="01" label={t("pillarsTitle")} title={t("pillarsTitle")}>
        <FeatureGrid
          items={pillars.map((p, i) => {
            const Icon = icons[i] ?? Eye;
            return { ...p, icon: <Icon aria-hidden className="size-6" strokeWidth={1.25} /> };
          })}
        />
      </Section>
      <Section
        id="architecture"
        index="02"
        label={t("ecosystemTitle")}
        title={t("ecosystemTitle")}
        bordered
      >
        <EcosystemScene />
      </Section>
      <Section id="principles" index="03" label={t("principlesTitle")} title={t("principlesTitle")}>
        <FeatureGrid items={principles} columns={4} />
      </Section>
      <FinalCTASection />
    </>
  );
}
