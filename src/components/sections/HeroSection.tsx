"use client";

import { ArrowDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useRef } from "react";
import { Magnetic } from "@/components/animations/Magnetic";
import { useScrollProgress } from "@/components/three/ScrollAnimationController";
import { LazyDroneScene } from "@/components/three/LazyScenes";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Scene 01 — full-screen cinematic opening. Content is interactive immediately. */
export function HeroSection() {
  const t = useTranslations("home.hero");
  const common = useTranslations("common");
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const progress = useScrollProgress(ref, {
    start: "top top",
    end: "bottom top",
    disabled: reduced,
  });
  const specs = t.raw("specs") as Array<{ label: string; value: string }>;
  const words = t("title").split(" ");

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden lg:h-[100svh] lg:min-h-[680px]"
    >
      {/* backdrop: technical grid + vignette + horizon */}
      <div
        aria-hidden
        className="tech-grid absolute inset-0 -z-20 [mask-image:radial-gradient(ellipse_70%_60%_at_60%_45%,black,transparent)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-[62%] -z-20 h-px bg-gradient-to-r from-transparent via-titanium/20 to-transparent"
      />
      <div
        aria-hidden
        className="absolute top-1/4 right-[8%] -z-20 h-[36rem] w-[36rem] rounded-full bg-cyan/[0.06] blur-[140px]"
      />

      <div className="relative order-2 h-[46svh] min-h-[300px] lg:absolute lg:inset-0 lg:-z-10 lg:h-auto">
        <LazyDroneScene
          scroll={progress}
          label={common("conceptModel")}
          fallbackMessage={common("webglFallback")}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-b from-transparent to-obsidian"
      />

      <div className="order-1 container-site flex flex-col justify-start pt-[calc(var(--header-h)+3rem)] lg:flex-1 lg:justify-center lg:pt-[var(--header-h)]">
        <div className="max-w-[50rem] lg:max-w-[min(50rem,56%)]">
          <p className="flex animate-fade-up items-center gap-3 font-mono text-micro text-cyan uppercase">
            <span aria-hidden className="h-px w-10 bg-cyan/60" />
            {t("eyebrow")}
          </p>
          <h1 id="hero-title" className="mt-7 text-display-xl text-offwhite">
            {words.map((w, i) => (
              <Fragment key={`${w}-${i}`}>
                <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
                  <span
                    className="text-gradient-metal inline-block animate-rise"
                    style={{ animationDelay: `${0.1 + i * 0.07}s` }}
                  >
                    {w}
                  </span>
                </span>
                {i < words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </h1>
          <p
            className="mt-8 max-w-xl animate-fade-up text-lead text-titanium/85"
            style={{ animationDelay: "0.45s" }}
          >
            {t("subtitle")}
          </p>
          <div
            className="mt-10 flex animate-fade-up flex-wrap gap-4"
            style={{ animationDelay: "0.6s" }}
          >
            <Magnetic>
              <ButtonLink href={routes.technology} size="lg">
                {t("ctaPrimary")}
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink
                href={{ pathname: routes.contact, query: { intent: "demo" } }}
                variant="secondary"
                size="lg"
              >
                {t("ctaSecondary")}
              </ButtonLink>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* spec strip */}
      <div
        className="order-3 container-site animate-fade-up pb-8"
        style={{ animationDelay: "0.8s" }}
      >
        <div className="hairline flex items-end justify-between gap-6 border-t pt-5">
          <dl className="grid flex-1 grid-cols-3 gap-4 md:max-w-2xl">
            {specs.map((s) => (
              <div key={s.label}>
                <dt className="font-mono text-[0.625rem] tracking-[0.16em] text-muted uppercase">
                  {s.label}
                </dt>
                <dd className="mt-1.5 text-xs text-titanium sm:text-sm">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="hidden items-center gap-3 font-mono text-[0.625rem] tracking-[0.16em] text-muted uppercase md:flex">
            <span>{common("conceptModel")}</span>
            <span aria-hidden className="h-6 w-px bg-line" />
            <span className="flex items-center gap-2 text-titanium">
              {common("scroll")}
              <ArrowDown
                aria-hidden
                className="size-3.5 animate-bounce text-cyan"
                strokeWidth={1.5}
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
