import { AlertTriangle, Clock, EyeOff, ShieldAlert, Wrench } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FactoryHorizon } from "./FactoryHorizon";

const icons = [AlertTriangle, Wrench, ShieldAlert, EyeOff, Clock];

/** Scene 02 — the industrial challenge. */
export async function ChallengeSection() {
  const t = await getTranslations("home.challenge");
  const items = t.raw("items") as Array<{ title: string; text: string }>;

  return (
    <section
      id="challenge"
      aria-labelledby="challenge-title"
      className="relative pt-[var(--spacing-section)]"
    >
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            <SectionHeader
              index={t("index")}
              label={t("label")}
              title={t("title")}
              intro={t("intro")}
              titleId="challenge-title"
            />
          </div>
        </div>
        <Reveal as="ol" className="hairline border-t lg:col-span-7 lg:col-start-6">
          {items.map((item, i) => {
            const Icon = icons[i] ?? AlertTriangle;
            return (
              <li
                key={item.title}
                data-reveal
                className="group hairline grid grid-cols-[3rem_1fr] gap-x-6 border-b py-8 md:grid-cols-[4rem_1fr_auto] md:py-10"
              >
                <span className="font-mono text-sm text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-2xl text-offwhite transition-colors group-hover:text-cyan md:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-titanium/80">{item.text}</p>
                </div>
                <Icon
                  aria-hidden
                  className="hidden size-6 text-titanium/40 transition-colors group-hover:text-cyan md:block"
                  strokeWidth={1.25}
                />
              </li>
            );
          })}
        </Reveal>
      </div>
      <div className="mt-24">
        <FactoryHorizon />
      </div>
    </section>
  );
}
