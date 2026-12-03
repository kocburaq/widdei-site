import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ContactForm } from "@/components/demonstrations/ContactForm";
import { PageHero } from "@/components/ui/PageHero";
import { getServerEnv } from "@/config/env";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale as Locale, "contact");
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  // Rendered per request so the integration notice reflects the runtime configuration.
  await connection();
  const t = await getTranslations("pages.contact");
  const env = getServerEnv();
  const topics = t.raw("topics") as string[];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <section aria-label={t("eyebrow")} className="py-[var(--spacing-section)]">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <h2 className="font-mono text-micro text-muted uppercase">{t("topicsTitle")}</h2>
            <ul className="hairline mt-5 border-t">
              {topics.map((topic, i) => (
                <li key={topic} className="hairline flex items-baseline gap-4 border-b py-4">
                  <span className="font-mono text-xs text-cyan">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-offwhite">{topic}</span>
                </li>
              ))}
            </ul>
            {env.contactPublicEmail ? (
              <a
                href={`mailto:${env.contactPublicEmail}`}
                className="mt-10 inline-flex items-center gap-3 text-titanium transition-colors hover:text-cyan"
              >
                <Mail aria-hidden className="size-4 text-cyan" strokeWidth={1.5} />
                <span className="font-mono text-xs tracking-wider text-muted uppercase">
                  {t("emailLabel")}
                </span>
                {env.contactPublicEmail}
              </a>
            ) : null}
          </aside>
          <div className="lg:col-span-7 lg:col-start-6">
            <Suspense>
              <ContactForm deliveryConfigured={env.contactDelivery !== "none"} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
