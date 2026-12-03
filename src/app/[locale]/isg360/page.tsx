import {
  Bell,
  Camera,
  ClipboardList,
  Droplets,
  HardHat,
  LayoutDashboard,
  Plane,
  ShieldAlert,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PlatformPreview } from "@/components/demonstrations/PlatformPreview";
import { VisionDemo } from "@/components/demonstrations/VisionDemo";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { Section } from "@/components/sections/Section";
import { buttonClasses, ButtonLink } from "@/components/ui/Button";
import { FeatureGrid } from "@/components/ui/FeatureGrid";
import { PageHero } from "@/components/ui/PageHero";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

const icons = [
  HardHat,
  ShieldAlert,
  Droplets,
  Camera,
  Zap,
  ClipboardList,
  LayoutDashboard,
  Bell,
  Plane,
];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/isg360">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "isg360");
}

export default async function Isg360Page({ params }: PageProps<"/[locale]/isg360">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages.isg360");
  const common = await getTranslations("common");
  const nav = await getTranslations("nav");
  const features = t.raw("features") as Array<{ title: string; text: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")}>
        <ButtonLink
          href={{ pathname: routes.contact, query: { intent: "demo", product: "isg360" } }}
          size="lg"
        >
          {nav("requestDemo")}
        </ButtonLink>
        <a href="#demo" className={buttonClasses("secondary", "lg")}>
          {common("interactiveDemo")}
        </a>
      </PageHero>

      <Section id="features" index="01" label={t("featuresTitle")} title={t("featuresTitle")}>
        <FeatureGrid
          items={features.map((f, i) => {
            const Icon = icons[i] ?? HardHat;
            return {
              ...f,
              icon: <Icon aria-hidden className="size-6" strokeWidth={1.25} />,
              meta:
                i === 0 ? (
                  <StatusBadge status="inDevelopment" label={common("inDevelopment")} />
                ) : undefined,
            };
          })}
        />
      </Section>

      <Section
        id="demo"
        index="02"
        label={common("interactiveDemo")}
        title={t("demoTitle")}
        bordered
      >
        <VisionDemo />
      </Section>

      <Section
        id="panel"
        index="03"
        label={common("representativeData")}
        title={t("platformTitle")}
      >
        <PlatformPreview />
      </Section>

      <FinalCTASection />
    </>
  );
}
