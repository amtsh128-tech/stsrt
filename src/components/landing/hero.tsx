"use client";

import Link from "next/link";
import { ArrowRight, Play, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/components/providers/i18n-provider";
import { useStartDemo } from "@/hooks/use-start-demo";
import { formatNumber } from "@/lib/utils";
import { ProductPreview } from "./product-preview";

const people = [
  { id: "1", name: "Maya Chen", avatarColor: "#FF7296" },
  { id: "2", name: "Daniel Okafor", avatarColor: "#35D6E8" },
  { id: "3", name: "Sara Hosseini", avatarColor: "#65E6B4" },
  { id: "4", name: "Leo Martins", avatarColor: "#F5B85C" },
];

export function Hero() {
  const { t, locale } = useI18n();
  const { start, loading } = useStartDemo();

  return (
    <section className="relative overflow-hidden pb-10 pt-32 sm:pt-36 lg:pt-40">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="orb start-[6%] top-[6%] h-[420px] w-[420px] animate-drift bg-[#635BFF]/35" />
        <div className="orb end-[2%] top-[16%] h-[380px] w-[380px] animate-drift bg-[#35D6E8]/20 [animation-delay:-6s]" />
        <div className="orb bottom-[10%] start-[30%] h-[360px] w-[360px] animate-drift bg-[#65E6B4]/12 [animation-delay:-12s]" />
        <div className="absolute inset-0 grid-lines opacity-[0.18]" />
      </div>

      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="mx-auto max-w-[860px] text-center">
          <a
            href="#product"
            className="group inline-flex items-center gap-2 rounded-full border border-[#8075FF]/30 bg-[#8075FF]/10 px-3 py-1.5 text-[11px] font-medium text-[#D3CFFF] backdrop-blur-xl transition hover:border-[#8075FF]/50 hover:bg-[#8075FF]/16"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#65E6B4] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#65E6B4]" />
            </span>
            {t("landing.heroBadge")}
            <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </a>

          <h1 className="mt-7 text-[44px] font-bold leading-[1.03] tracking-[-0.045em] sm:text-[62px] lg:text-[76px]">
            <span className="block text-fg">{t("landing.heroTitle1")}</span>
            <span className="mt-1 block text-gradient">{t("landing.heroTitle2")}</span>
          </h1>

          <p className="mx-auto mt-6 max-w-[600px] text-[14px] leading-relaxed text-muted sm:text-[15.5px]">
            {t("landing.heroSub")}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="group h-12 w-full px-6 sm:w-auto">
              <Link href="/register">
                {t("landing.heroCta")}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="h-12 w-full px-6 sm:w-auto"
              loading={loading}
              onClick={() => void start()}
            >
              {!loading && <Play className="h-3.5 w-3.5" />}
              {t("landing.heroCtaAlt")}
            </Button>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted/80">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8AEDC7]" />
            {t("landing.heroNote")}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
            <div className="flex items-center gap-2.5">
              <div className="flex">
                {people.map((person, index) => (
                  <span
                    key={person.id}
                    className="rounded-full ring-2 ring-[hsl(var(--bg))]"
                    style={{ marginInlineStart: index === 0 ? 0 : -9 }}
                  >
                    <Avatar name={person.name} color={person.avatarColor} size={28} />
                  </span>
                ))}
              </div>
              <div className="text-start">
                <div className="flex items-center gap-0.5 text-[#F5B85C]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <p className="text-[10.5px] text-muted">{t("landing.reviews")}</p>
              </div>
            </div>
            <span className="hidden h-8 w-px bg-white/10 sm:block" />
            <p className="text-[11px] text-muted">
              <span className="font-semibold text-fg">{t("landing.teams")}</span> ·{" "}
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[#F5B85C]" /> {t("landing.tasksCompleted")}
              </span>
            </p>
          </div>
        </div>

        <div id="product" className="relative mt-14 scroll-mt-24 sm:mt-16">
          <ProductPreview />

          <div className="absolute -start-3 top-16 hidden w-[168px] animate-float rounded-2xl glass p-3 shadow-float lg:block xl:-start-10">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
              {t("dashboard.completionRate")}
            </p>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="tabular text-[22px] font-bold leading-none text-fg">92%</span>
              <span className="text-[9.5px] font-semibold text-[#8AEDC7]">+14%</span>
            </p>
            <div className="mt-2 flex h-8 items-end gap-1">
              {[38, 52, 44, 62, 70, 66, 84, 92].map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-sm bg-[linear-gradient(180deg,#65E6B4,rgba(101,230,180,0.2))]"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>

          <div className="absolute -end-2 bottom-16 hidden w-[196px] animate-float rounded-2xl glass p-3 shadow-float [animation-delay:-4s] lg:block xl:-end-8">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#65E6B4]/15 text-[#8AEDC7]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold text-fg">{t("dashboard.streak")}</p>
                <p className="text-[9px] text-muted">{formatNumber(18, locale)} {t("dashboard.streakUnit")}</p>
              </div>
            </div>
            <div className="mt-2 flex gap-1">
              {Array.from({ length: 14 }).map((_, index) => (
                <span
                  key={index}
                  className="h-3 flex-1 rounded-sm"
                  style={{
                    background:
                      index > 11
                        ? "rgba(255,255,255,0.08)"
                        : `rgba(101,230,180,${0.25 + index * 0.05})`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20">
          <p className="text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-muted/60">
            {t("landing.trusted")}
          </p>
          <div className="mask-fade-x mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-70">
            {["Northwind", "Lumen", "Radix", "Arc Studio", "Helio", "Kaya"].map((brand) => (
              <span
                key={brand}
                className="text-[15px] font-bold tracking-[-0.02em] text-fg/60 transition hover:text-fg/90"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
