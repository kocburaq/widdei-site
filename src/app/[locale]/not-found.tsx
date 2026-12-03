import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="relative flex min-h-[80dvh] items-center overflow-hidden pt-[var(--header-h)]">
      <div
        aria-hidden
        className="tech-grid absolute inset-0 [mask-image:radial-gradient(ellipse,black,transparent_70%)]"
      />
      <div className="relative container-site">
        <p className="font-mono text-micro text-cyan uppercase">ERR 404 · NO SIGNAL</p>
        <h1 className="mt-6 text-display-lg">{t("title")}</h1>
        <p className="mt-6 max-w-lg text-lead text-titanium/80">{t("text")}</p>
        <ButtonLink href="/" className="mt-10">
          {t("back")}
        </ButtonLink>
      </div>
    </section>
  );
}
