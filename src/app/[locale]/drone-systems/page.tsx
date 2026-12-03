import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DroneShowcase } from "@/components/sections/DroneShowcase";
import { EngineeringSection } from "@/components/sections/EngineeringSection";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { Roadmap, type RoadmapItem } from "@/components/sections/Roadmap";
import { Section } from "@/components/sections/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FeatureGrid } from "@/components/ui/FeatureGrid";
import { PageHero } from "@/components/ui/PageHero";
import { StatusBadge, type Status } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/drone-systems">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "drone");
}

export default async function DroneSystemsPage({ params }: PageProps<"/[locale]/drone-systems">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages.drone");
  const common = await getTranslations("common");
  const nav = await getTranslations("nav");
  const statusLabels: Record<Status, string> = {
    inDevelopment: common("inDevelopment"),
    planned: common("planned"),
    research: common("research"),
    concept: common("concept"),
  };
  const capabilities = t.raw("capabilities") as Array<{
    title: string;
    text: string;
    status: Status;
  }>;
  const roadmap = t.raw("roadmap") as RoadmapItem[];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        subtitle={t("subtitle")}
        aside={<DroneShowcase />}
      >
        <ButtonLink
          href={{ pathname: routes.contact, query: { intent: "demo", product: "drone" } }}
          size="lg"
        >
          {nav("requestDemo")}
        </ButtonLink>
        <ButtonLink href={routes.technology} variant="secondary" size="lg">
          {nav("technology")}
        </ButtonLink>
      </PageHero>

      <Section
        id="capabilities"
        index="01"
        label={t("capabilitiesTitle")}
        title={t("capabilitiesTitle")}
      >
        <FeatureGrid
          items={capabilities.map((c) => ({
            title: c.title,
            text: c.text,
            meta: <StatusBadge status={c.status} label={statusLabels[c.status]} />,
          }))}
        />
      </Section>

      <EngineeringSection
        index="02"
        label={t("engineeringTitle")}
        title={t("engineeringTitle")}
        intro={t("engineeringText")}
      />

      <Section id="roadmap" index="03" label={t("roadmapTitle")} title={t("roadmapTitle")} bordered>
        <Roadmap items={roadmap} statusLabels={statusLabels} />
      </Section>

      <FinalCTASection />
    </>
  );
}
