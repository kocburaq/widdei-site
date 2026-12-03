import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/ui/JsonLd";
import { getServerEnv } from "@/config/env";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site-url";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";
import "@/styles/globals.css";

const display = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const sans = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080B10",
  colorScheme: "dark",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: t("defaultTitle"), template: "%s | WIDDEI" },
    description: t("defaultDescription"),
    applicationName: "WIDDEI",
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "meta" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const { platformLoginUrl } = getServerEnv();

  return (
    <html lang={locale} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="fixed top-3 left-3 z-[100] -translate-y-20 bg-cyan px-4 py-2 font-medium text-obsidian focus:translate-y-0"
        >
          {nav("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <Navbar platformLoginUrl={platformLoginUrl} />
          <main id="main">{children}</main>
          <Footer platformLoginUrl={platformLoginUrl} />
        </NextIntlClientProvider>
        <JsonLd data={organizationJsonLd(t("defaultDescription"))} />
        <JsonLd data={websiteJsonLd(locale)} />
      </body>
    </html>
  );
}
