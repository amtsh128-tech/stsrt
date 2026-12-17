"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useI18n } from "@/components/providers/i18n-provider";
import { useStartDemo } from "@/hooks/use-start-demo";
import { cn } from "@/lib/utils";

export function LandingNav() {
  const { t } = useI18n();
  const { start, loading } = useStartDemo();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#features", label: t("landing.navFeatures") },
    { href: "#product", label: t("landing.navProduct") },
    { href: "#pricing", label: t("landing.navPricing") },
    { href: "#testimonials", label: t("landing.navTestimonials") },
    { href: "#faq", label: t("landing.navFaq") },
  ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled ? "py-2" : "py-4",
      )}
    >
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl px-3 py-2 transition-all duration-300 sm:px-4",
            scrolled ? "glass shadow-lg" : "border border-transparent",
          )}
        >
          <Logo />
          <nav aria-label={t("nav.menu")} className="ms-6 hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-muted transition hover:bg-white/[0.06] hover:text-fg"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <LanguageSwitcher compact />
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-xl px-3 py-2 text-[12.5px] font-medium text-muted transition hover:text-fg sm:block"
            >
              {t("landing.signIn")}
            </Link>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/register">
                {t("landing.heroCta")}
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </Button>
            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-label={menuOpen ? t("common.close") : t("nav.menu")}
              aria-expanded={menuOpen}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.045] text-muted transition hover:text-fg lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mt-2 animate-scale-in overflow-hidden rounded-2xl glass-strong p-3 shadow-float lg:hidden">
            <nav className="flex flex-col">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-[13px] font-medium text-fg/85 transition hover:bg-white/[0.06]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              <Button asChild variant="secondary" size="sm">
                <Link href="/login">{t("landing.signIn")}</Link>
              </Button>
              <Button size="sm" loading={loading} onClick={() => void start()}>
                {t("landing.heroCtaAlt")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
