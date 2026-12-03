import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { IndustriesGrid } from "@/components/sections/IndustriesGrid";
import { PageHero } from "@/components/ui/PageHero";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/industries">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "industries");
}

export default async function IndustriesPage({ params }: PageProps<"/[locale]/industries">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages.industries");
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <section aria-label={t("eyebrow")} className="py-[var(--spacing-section)]">
        <div className="container-site">
          <IndustriesGrid note={t("note")} />
        </div>
      </section>
      <FinalCTASection />
    </>
  );
}
