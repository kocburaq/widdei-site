import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ChallengeSection } from "@/components/sections/ChallengeSection";
import { EngineeringSection } from "@/components/sections/EngineeringSection";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { HeroSection } from "@/components/sections/HeroSection";
import {
  EcosystemSection,
  IndustriesSection,
  PlatformSection,
  VisionSection,
} from "@/components/sections/HomeSections";
import { InspectionSection } from "@/components/sections/InspectionSection";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "home");
}

/** Home — scroll-driven story: Scenes 01–09. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <HeroSection />
      <ChallengeSection />
      <InspectionSection />
      <VisionSection />
      <PlatformSection />
      <EngineeringSection />
      <EcosystemSection />
      <IndustriesSection />
      <FinalCTASection />
    </>
  );
}
