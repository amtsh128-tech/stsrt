"use client";

import {
  ArrowRight,
  CalendarDays,
  Columns3,
  Gauge,
  Languages,
  ListChecks,
  NotebookPen,
  Sparkles,
  TrendingUp,
  Check,
} from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { CompletionTrend } from "@/components/charts/trend-chart";
import { formatNumber } from "@/lib/utils";

const stats = [
  { value: 1_840_000, suffix: "+", key: "landing.statTasks" },
  { value: 42_000, suffix: "+", key: "landing.statTeams" },
  { value: 99.98, suffix: "%", key: "landing.statUptime" },
  { value: 4.9, suffix: "/5", key: "landing.statRating" },
] as const;

const trendData = [
  { label: "W1", completed: 18, created: 24 },
  { label: "W2", completed: 26, created: 22 },
  { label: "W3", completed: 31, created: 27 },
  { label: "W4", completed: 29, created: 25 },
  { label: "W5", completed: 38, created: 33 },
  { label: "W6", completed: 44, created: 36 },
  { label: "W7", completed: 48, created: 40 },
  { label: "W8", completed: 56, created: 45 },
];

export function StatsStrip() {
  const { t, locale } = useI18n();
  return (
    <section className="mx-auto w-full max-w-[1240px] px-4 pb-6 sm:px-6">
      <div className="grid grid-cols-2 gap-3 rounded-4xl glass p-4 sm:p-5 md:grid-cols-4 md:gap-4">
        {stats.map((stat) => (
          <div key={stat.key} className="px-2 py-2 text-center md:px-4 md:text-start">
            <p className="tabular text-[24px] font-bold tracking-[-0.03em] text-fg sm:text-[28px]">
              {formatNumber(stat.value, locale, {
                maximumFractionDigits: stat.value % 1 === 0 ? 0 : 2,
              })}
              <span className="bg-brand-gradient bg-clip-text text-transparent">{stat.suffix}</span>
            </p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              {t(stat.key)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Features() {
  const { t } = useI18n();

  const features = [
    {
      icon: ListChecks,
      title: t("landing.feature1Title"),
      body: t("landing.feature1Body"),
      tone: "#8075FF",
      visual: (
        <div className="mt-4 space-y-1.5">
          {[
            { label: "Design tokens v2", done: false, color: "#8075FF" },
            { label: "Performance narrative", done: false, color: "#FF7296" },
            { label: "QA mobile drawer", done: true, color: "#65E6B4" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5"
            >
              <span
                className="grid h-3.5 w-3.5 place-items-center rounded-[4px] border"
                style={
                  item.done
                    ? { background: item.color, borderColor: item.color }
                    : { borderColor: "rgba(255,255,255,0.22)" }
                }
              >
                {item.done && <Check className="h-2.5 w-2.5 text-[#0E2A22]" strokeWidth={4} />}
              </span>
              <span className={item.done ? "text-[10px] text-muted line-through" : "text-[10px] text-fg/85"}>
                {item.label}
              </span>
              <span
                className="ms-auto rounded-full px-1.5 py-0.5 text-[7.5px] font-semibold"
                style={{ background: `${item.color}22`, color: item.color }}
              >
                {item.done ? "Done" : "High"}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      icon: Columns3,
      title: t("landing.feature2Title"),
      body: t("landing.feature2Body"),
      tone: "#35D6E8",
      visual: (
        <div className="mt-4 grid grid-cols-3 gap-1.5">
          {[
            { name: "To do", count: 3, tint: "rgba(139,144,168,0.2)" },
            { name: "Doing", count: 2, tint: "rgba(53,214,232,0.18)" },
            { name: "Done", count: 4, tint: "rgba(101,230,180,0.18)" },
          ].map((column) => (
            <div key={column.name} className="rounded-lg border border-white/[0.06] p-1.5" style={{ background: column.tint }}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-muted">{column.name}</p>
              <div className="mt-1 space-y-1">
                {Array.from({ length: Math.min(column.count, 2) }).map((_, index) => (
                  <div key={index} className="rounded-md border border-white/[0.07] bg-white/[0.06] p-1">
                    <div className="h-1 w-3/4 rounded bg-white/25" />
                    <div className="mt-1 h-1 w-1/2 rounded bg-white/15" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      icon: Gauge,
      title: t("landing.feature3Title"),
      body: t("landing.feature3Body"),
      tone: "#F5B85C",
      visual: (
        <div className="mt-4 flex items-end gap-1">
          {[32, 45, 38, 56, 62, 52, 74, 68, 86, 92].map((height, index) => (
            <div
              key={index}
              className="flex-1 rounded-t-[3px]"
              style={{
                height: height * 0.62,
                background: `linear-gradient(180deg, rgba(245,184,92,${0.85 - index * 0.03}), rgba(245,184,92,0.12))`,
              }}
            />
          ))}
        </div>
      ),
    },
    {
      icon: CalendarDays,
      title: t("landing.feature4Title"),
      body: t("landing.feature4Body"),
      tone: "#2FC8DC",
      visual: (
        <div className="mt-4 grid grid-cols-7 gap-1">
          {Array.from({ length: 21 }).map((_, index) => (
            <div
              key={index}
              className="aspect-square rounded-[3px]"
              style={{
                background:
                  index === 9 || index === 16
                    ? "rgba(53,214,232,0.65)"
                    : index === 12
                      ? "rgba(128,117,255,0.55)"
                      : "rgba(255,255,255,0.06)",
              }}
            />
          ))}
        </div>
      ),
    },
    {
      icon: NotebookPen,
      title: t("landing.feature5Title"),
      body: t("landing.feature5Body"),
      tone: "#A78BFA",
      visual: (
        <div className="mt-4 space-y-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] p-2.5">
          <div className="h-1.5 w-2/3 rounded bg-[#A78BFA]/50" />
          <div className="h-1 w-full rounded bg-white/12" />
          <div className="h-1 w-5/6 rounded bg-white/12" />
          <div className="h-1 w-3/5 rounded bg-white/12" />
        </div>
      ),
    },
    {
      icon: Languages,
      title: t("landing.feature6Title"),
      body: t("landing.feature6Body"),
      tone: "#65E6B4",
      visual: (
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-medium text-fg/80">
            English · LTR
          </span>
          <ArrowRight className="h-3 w-3 text-muted rtl:rotate-180" />
          <span dir="rtl" className="rounded-lg border border-[#65E6B4]/25 bg-[#65E6B4]/10 px-2.5 py-1 text-[10px] font-medium text-[#8AEDC7]">
            فارسی · RTL
          </span>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="mx-auto max-w-[640px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A78BFA]">
            <Sparkles className="h-3 w-3" />
            {t("landing.featuresEyebrow")}
          </span>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[42px]">
            {t("landing.featuresTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-[540px] text-[13.5px] leading-relaxed text-muted">
            {t("landing.featuresSub")}
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group relative overflow-hidden rounded-3xl glass p-5 transition-all duration-500 hover:-translate-y-1 hover:border-white/20"
            >
              <div
                className="pointer-events-none absolute -end-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: `${feature.tone}55` }}
              />
              <div className="relative">
                <span
                  className="grid h-10 w-10 place-items-center rounded-xl border"
                  style={{
                    background: `${feature.tone}18`,
                    borderColor: `${feature.tone}35`,
                    color: feature.tone,
                  }}
                >
                  <feature.icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-fg">{feature.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{feature.body}</p>
                {feature.visual}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Benefits() {
  const { t } = useI18n();
  const benefits = [
    { value: "6h", icon: TrendingUp, title: t("landing.benefit1Title"), body: t("landing.benefit1Body"), tone: "#8075FF" },
    { value: "38%", icon: Gauge, title: t("landing.benefit2Title"), body: t("landing.benefit2Body"), tone: "#35D6E8" },
    { value: "1", icon: Sparkles, title: t("landing.benefit3Title"), body: t("landing.benefit3Body"), tone: "#65E6B4" },
  ];

  return (
    <section className="relative py-16">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#35D6E8]">
              {t("landing.benefitsEyebrow")}
            </span>
            <h2 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
              {t("landing.benefitsTitle")}
            </h2>
            <p className="mt-3 max-w-[420px] text-[13.5px] leading-relaxed text-muted">
              {t("landing.benefitsSub")}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="rounded-3xl glass p-4 transition hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-lg"
                    style={{ background: `${benefit.tone}1A`, color: benefit.tone }}
                  >
                    <benefit.icon className="h-4 w-4" />
                  </span>
                  <span className="tabular text-[28px] font-bold tracking-[-0.04em]" style={{ color: benefit.tone }}>
                    {benefit.value}
                  </span>
                </div>
                <h3 className="mt-3 text-[13px] font-semibold text-fg">{benefit.title}</h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{benefit.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AnalyticsShowcase() {
  const { t } = useI18n();
  const bullets = [
    t("landing.analyticsBullet1"),
    t("landing.analyticsBullet2"),
    t("landing.analyticsBullet3"),
  ];

  return (
    <section className="relative py-20">
      <div className="pointer-events-none absolute inset-x-0 top-1/4 -z-10 mx-auto h-72 max-w-3xl rounded-full bg-[#35D6E8]/10 blur-[120px]" />
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
              {t("landing.analyticsEyebrow")}
            </span>
            <h2 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
              {t("landing.analyticsTitle")}
            </h2>
            <p className="mt-3 max-w-[460px] text-[13.5px] leading-relaxed text-muted">
              {t("landing.analyticsSub")}
            </p>
            <ul className="mt-6 space-y-2.5">
              {bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-[12.5px] text-fg/85">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#35D6E8]/14 text-[#7FE7F2]">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          <div className="order-1 lg:order-2">
            <div className="card-sheen relative overflow-hidden rounded-4xl glass p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {t("analytics.completedVsCreated")}
                  </p>
                  <p className="mt-1 text-[26px] font-bold tracking-tight text-fg">
                    56 <span className="text-[12px] font-medium text-[#8AEDC7]">+18%</span>
                  </p>
                </div>
                <span className="flex items-center gap-1 rounded-full border border-[#65E6B4]/25 bg-[#65E6B4]/10 px-2 py-1 text-[9.5px] font-semibold text-[#8AEDC7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4]" />
                  {t("dashboard.onTrack")}
                </span>
              </div>
              <div className="mt-3">
                <CompletionTrend data={trendData} height={196} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3">
                {[
                  { label: t("analytics.completionRate"), value: "92%" },
                  { label: t("analytics.focusScore"), value: "86" },
                  { label: t("analytics.avgTime"), value: "2.4d" },
                ].map((metric) => (
                  <div key={metric.label}>
                    <p className="text-[9px] uppercase tracking-wider text-muted">{metric.label}</p>
                    <p className="tabular mt-0.5 text-[15px] font-bold text-fg">{metric.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
