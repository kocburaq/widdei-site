import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/ui/Wordmark";
import { routes, siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export async function Footer({ platformLoginUrl }: { platformLoginUrl?: string }) {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t("products"),
      links: [
        { href: routes.drone, label: nav("droneSystems") },
        { href: routes.isg360, label: nav("isg360") },
      ],
    },
    {
      title: t("explore"),
      links: [
        { href: routes.technology, label: nav("technology") },
        { href: routes.industries, label: nav("industries") },
        { href: routes.rnd, label: nav("rndLong") },
      ],
    },
    {
      title: t("company"),
      links: [
        { href: routes.about, label: nav("about") },
        { href: routes.contact, label: nav("contact") },
      ],
    },
  ];

  return (
    <footer className="hairline relative border-t bg-obsidian">
      <div className="container-site grid gap-14 py-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <Wordmark className="text-lg" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-titanium/75">{t("tagline")}</p>
          <p className="mt-8 font-display text-2xl text-offwhite">{siteConfig.slogan}</p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-mono text-micro text-muted uppercase">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-titanium transition-colors hover:text-cyan"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
                {col.title === t("company") && platformLoginUrl ? (
                  <li>
                    <a
                      href={platformLoginUrl}
                      rel="noopener"
                      className="text-sm text-titanium hover:text-cyan"
                    >
                      {nav("platformLogin")}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="hairline border-t">
        <div className="container-site flex flex-col gap-4 py-8 text-xs text-muted md:flex-row md:items-start md:justify-between">
          <p>
            © {year} WIDDEI. {t("rights")}
          </p>
          <div className="max-w-xl space-y-1 md:text-right">
            <p>{t("status")}</p>
            <p>{t("conceptNote")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
