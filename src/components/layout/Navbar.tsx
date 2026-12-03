"use client";

import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";
import { routes } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { LocaleSwitcher } from "./LocaleSwitcher";

interface NavbarProps {
  /** Only provided when a real ISG360 login URL is configured. */
  platformLoginUrl?: string;
}

export function Navbar({ platformLoginUrl }: NavbarProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const productsRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const menuId = useId();
  const mobileId = useId();

  const products = [
    { href: routes.drone, label: t("droneSystems"), desc: t("droneSystemsDesc"), tag: "01" },
    { href: routes.isg360, label: t("isg360"), desc: t("isg360Desc"), tag: "02" },
  ];
  const links = [
    { href: routes.technology, label: t("technology") },
    { href: routes.industries, label: t("industries") },
    { href: routes.rnd, label: t("rnd") },
    { href: routes.about, label: t("about") },
    { href: routes.contact, label: t("contact") },
  ];

  // Solid background after scrolling; hide on scroll down, reveal on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 480 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change (state-from-props pattern, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setProductsOpen(false);
    setMobileOpen(false);
  }

  // Escape + outside click for the dropdown.
  useEffect(() => {
    if (!productsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProductsOpen(false);
        productsRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!productsRef.current?.contains(e.target as Node)) setProductsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [productsOpen]);

  // Lock scroll + Escape for the mobile menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  // Hover opens the menu; a click shortly after a hover-open must not close it again.
  const hoverOpenedAt = useRef(0);
  const openProducts = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (!productsOpen) hoverOpenedAt.current = Date.now();
    setProductsOpen(true);
  };
  const toggleProducts = () => {
    if (Date.now() - hoverOpenedAt.current < 600) setProductsOpen(true);
    else setProductsOpen((open) => !open);
  };
  const scheduleClose = useCallback(() => {
    closeTimer.current = window.setTimeout(() => setProductsOpen(false), 160);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const productActive = products.some((p) => isActive(p.href));
  const fade = reduced ? { duration: 0 } : { duration: 0.22, ease: [0.2, 0.7, 0.1, 1] as const };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-industrial)]",
          scrolled || mobileOpen
            ? "border-b border-line/80 bg-obsidian/85 backdrop-blur-md"
            : "border-b border-transparent bg-transparent",
          hidden && !mobileOpen && !productsOpen ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="container-site flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className="relative z-10 -m-2 p-2" aria-label="WIDDEI — Home">
            <Wordmark />
          </Link>

          <nav aria-label={t("mainNavigation")} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              <li>
                <div
                  ref={productsRef}
                  className="relative"
                  onMouseEnter={openProducts}
                  onMouseLeave={scheduleClose}
                >
                  <button
                    type="button"
                    aria-expanded={productsOpen}
                    aria-controls={menuId}
                    onClick={toggleProducts}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-2 text-sm transition-colors",
                      productActive || productsOpen
                        ? "text-offwhite"
                        : "text-titanium/80 hover:text-offwhite",
                    )}
                  >
                    {t("products")}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "size-3.5 transition-transform duration-300",
                        productsOpen && "rotate-180",
                      )}
                      strokeWidth={1.75}
                    />
                  </button>
                  <AnimatePresence>
                    {productsOpen ? (
                      <motion.div
                        id={menuId}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={fade}
                        className="absolute top-full left-1/2 mt-3 w-[26rem] -translate-x-1/2 border border-line bg-obsidian-2/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-md"
                      >
                        <ul>
                          {products.map((p) => (
                            <li key={p.href}>
                              <Link
                                href={p.href}
                                className="group flex items-start gap-4 p-4 transition-colors hover:bg-graphite focus-visible:bg-graphite"
                              >
                                <span className="mt-0.5 font-mono text-micro text-cyan">
                                  {p.tag}
                                </span>
                                <span className="flex-1">
                                  <span className="flex items-center justify-between font-display text-base text-offwhite">
                                    {p.label}
                                    <ArrowUpRight
                                      aria-hidden
                                      className="size-4 text-muted transition-colors group-hover:text-cyan"
                                      strokeWidth={1.5}
                                    />
                                  </span>
                                  <span className="mt-1 block text-sm text-muted">{p.desc}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </li>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={cn(
                      "relative px-3 py-2 text-sm transition-colors",
                      isActive(l.href) ? "text-offwhite" : "text-titanium/80 hover:text-offwhite",
                    )}
                  >
                    {l.label}
                    {isActive(l.href) ? (
                      <span aria-hidden className="absolute inset-x-3 -bottom-0.5 h-px bg-cyan" />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <LocaleSwitcher />
            {platformLoginUrl ? (
              <a
                href={platformLoginUrl}
                className="text-sm text-titanium/80 transition-colors hover:text-cyan"
                rel="noopener"
              >
                {t("platformLogin")}
              </a>
            ) : null}
            <Link
              href={{ pathname: routes.contact, query: { intent: "demo" } }}
              className={buttonClasses("primary", "md", "h-10")}
            >
              {t("requestDemo")}
            </Link>
          </div>

          <button
            type="button"
            className="relative z-10 -mr-2 p-2 text-offwhite lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls={mobileId}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? (
              <X className="size-6" strokeWidth={1.5} />
            ) : (
              <Menu className="size-6" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </header>
      {/* Rendered outside <header>: its transform/backdrop-filter would otherwise become
          the containing block of this fixed overlay. */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id={mobileId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-40 overflow-y-auto border-t border-line bg-obsidian lg:hidden"
          >
            <nav
              aria-label={t("mainNavigation")}
              className="container-site flex min-h-full flex-col py-8"
            >
              <p className="font-mono text-micro text-muted uppercase">{t("products")}</p>
              <ul className="hairline mt-3 border-t">
                {products.map((p) => (
                  <li key={p.href} className="hairline border-b">
                    <Link
                      href={p.href}
                      className="flex items-baseline gap-4 py-4"
                      onClick={() => setMobileOpen(false)}
                    >
                      <span className="font-mono text-micro text-cyan">{p.tag}</span>
                      <span>
                        <span className="block font-display text-2xl text-offwhite">{p.label}</span>
                        <span className="mt-1 block text-sm text-muted">{p.desc}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-8">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      className={cn(
                        "block py-2.5 font-display text-3xl",
                        isActive(l.href) ? "text-cyan" : "text-offwhite",
                      )}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-6 pt-10">
                <Link
                  href={{ pathname: routes.contact, query: { intent: "demo" } }}
                  onClick={() => setMobileOpen(false)}
                  className={buttonClasses("primary", "lg", "w-full")}
                >
                  {t("requestDemo")}
                </Link>
                <div className="flex items-center justify-between">
                  <LocaleSwitcher onNavigate={() => setMobileOpen(false)} />
                  {platformLoginUrl ? (
                    <a href={platformLoginUrl} className="text-sm text-titanium" rel="noopener">
                      {t("platformLogin")}
                    </a>
                  ) : null}
                </div>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
