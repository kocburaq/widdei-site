import { getTranslations } from "next-intl/server";
import { EcosystemScene } from "@/components/demonstrations/EcosystemScene";
import { PlatformPreview } from "@/components/demonstrations/PlatformPreview";
import { VisionDemo } from "@/components/demonstrations/VisionDemo";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { IndustriesGrid } from "./IndustriesGrid";

/** Scene 04 — computer vision intelligence. */
export async function VisionSection() {
  const t = await getTranslations("home.vision");
  return (
    <section
      id="vision"
      aria-labelledby="vision-title"
      className="relative py-[var(--spacing-section)]"
    >
      <div className="container-site">
        <SectionHeader
          index={t("index")}
          label={t("label")}
          title={t("title")}
          intro={t("intro")}
          titleId="vision-title"
        />
        <div className="mt-14">
          <VisionDemo />
        </div>
      </div>
    </section>
  );
}

/** Scene 05 — ISG360 platform preview. */
export async function PlatformSection() {
  const t = await getTranslations("home.platform");
  return (
    <section
      id="platform"
      aria-labelledby="platform-title"
      className="relative py-[var(--spacing-section)]"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-1/3 -z-10 mx-auto h-[30rem] max-w-5xl rounded-full bg-cyan/[0.05] blur-[140px]"
      />
      <div className="container-site">
        <SectionHeader
          index={t("index")}
          label={t("label")}
          title={t("title")}
          intro={t("intro")}
          titleId="platform-title"
        />
        <div className="mt-14">
          <PlatformPreview />
        </div>
      </div>
    </section>
  );
}

/** Scene 07 — WIDDEI ecosystem. */
export async function EcosystemSection() {
  const t = await getTranslations("home.ecosystem");
  return (
    <section
      id="ecosystem"
      aria-labelledby="ecosystem-title"
      className="hairline relative border-t py-[var(--spacing-section)]"
    >
      <div className="container-site">
        <SectionHeader
          index={t("index")}
          label={t("label")}
          title={t("title")}
          intro={t("intro")}
          titleId="ecosystem-title"
          align="center"
        />
        <div className="mt-16">
          <EcosystemScene />
        </div>
      </div>
    </section>
  );
}

/** Scene 08 — target industries. */
export async function IndustriesSection() {
  const t = await getTranslations("home.industries");
  return (
    <section
      id="industries"
      aria-labelledby="industries-title"
      className="relative py-[var(--spacing-section)]"
    >
      <div className="container-site">
        <SectionHeader
          index={t("index")}
          label={t("label")}
          title={t("title")}
          intro={t("intro")}
          titleId="industries-title"
        />
        <div className="mt-14">
          <IndustriesGrid note={t("note")} showUses={false} />
        </div>
      </div>
    </section>
  );
}
