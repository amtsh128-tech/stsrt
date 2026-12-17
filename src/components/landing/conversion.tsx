"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Mail, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/field";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const { t } = useI18n();
  const items = [
    {
      quote: t("landing.testimonial1"),
      author: t("landing.testimonial1Author"),
      role: t("landing.testimonial1Role"),
      color: "#FF7296",
    },
    {
      quote: t("landing.testimonial2"),
      author: t("landing.testimonial2Author"),
      role: t("landing.testimonial2Role"),
      color: "#35D6E8",
    },
    {
      quote: t("landing.testimonial3"),
      author: t("landing.testimonial3Author"),
      role: t("landing.testimonial3Role"),
      color: "#65E6B4",
    },
  ];

  return (
    <section id="testimonials" className="relative scroll-mt-24 py-20">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="mx-auto max-w-[620px] text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5B85C]">
            {t("landing.testimonialsEyebrow")}
          </span>
          <h2 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
            {t("landing.testimonialsTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-[480px] text-[13.5px] leading-relaxed text-muted">
            {t("landing.testimonialsSub")}
          </p>
        </div>

        <div className="mt-11 grid gap-4 md:grid-cols-3">
          {items.map((item, index) => (
            <figure
              key={item.author}
              className={cn(
                "relative overflow-hidden rounded-3xl glass p-5 transition duration-500 hover:-translate-y-1",
                index === 1 && "md:-mt-4",
              )}
            >
              <div className="flex items-center gap-0.5 text-[#F5B85C]">
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <Star key={starIndex} className="h-3 w-3 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 text-[13px] leading-relaxed text-fg/90">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5 border-t border-white/[0.07] pt-3.5">
                <Avatar name={item.author} color={item.color} size={32} />
                <div>
                  <p className="text-[11.5px] font-semibold text-fg">{item.author}</p>
                  <p className="text-[10px] text-muted">{item.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  const { t } = useI18n();
  const [yearly, setYearly] = useState(true);

  const plans = [
    {
      name: t("landing.free"),
      price: { monthly: 0, yearly: 0 },
      description: t("landing.freeDesc"),
      features: [t("landing.freeF1"), t("landing.freeF2"), t("landing.freeF3"), t("landing.freeF4")],
      cta: t("landing.ctaFree"),
      href: "/register",
      highlight: false,
    },
    {
      name: t("landing.pro"),
      price: { monthly: 12, yearly: 9.6 },
      description: t("landing.proDesc"),
      features: [
        t("landing.proF1"),
        t("landing.proF2"),
        t("landing.proF3"),
        t("landing.proF4"),
        t("landing.proF5"),
      ],
      cta: t("landing.ctaPro"),
      href: "/register",
      highlight: true,
    },
    {
      name: t("landing.team"),
      price: { monthly: 24, yearly: 19.2 },
      description: t("landing.teamDesc"),
      features: [
        t("landing.teamF1"),
        t("landing.teamF2"),
        t("landing.teamF3"),
        t("landing.teamF4"),
        t("landing.teamF5"),
      ],
      cta: t("landing.ctaTeam"),
      href: "/register",
      highlight: false,
    },
  ];

  return (
    <section id="pricing" className="relative scroll-mt-24 py-20">
      <div className="pointer-events-none absolute inset-x-0 top-10 -z-10 mx-auto h-64 max-w-2xl rounded-full bg-[#635BFF]/12 blur-[110px]" />
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="mx-auto max-w-[620px] text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
            {t("landing.pricingEyebrow")}
          </span>
          <h2 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
            {t("landing.pricingTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-[480px] text-[13.5px] leading-relaxed text-muted">
            {t("landing.pricingSub")}
          </p>

          <div className="mt-7 inline-flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.045] p-1 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn(
                "rounded-xl px-4 py-1.5 text-[12px] font-medium transition",
                !yearly ? "bg-[#8075FF]/20 text-fg shadow-sm" : "text-muted hover:text-fg",
              )}
              aria-pressed={!yearly}
            >
              {t("landing.monthly")}
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-[12px] font-medium transition",
                yearly ? "bg-[#8075FF]/20 text-fg shadow-sm" : "text-muted hover:text-fg",
              )}
              aria-pressed={yearly}
            >
              {t("landing.yearly")}
              <span className="rounded-full bg-[#65E6B4]/16 px-1.5 py-0.5 text-[9px] font-bold text-[#8AEDC7]">
                {t("landing.savePercent")}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "relative flex flex-col overflow-hidden rounded-4xl p-6 transition duration-500",
                plan.highlight
                  ? "border border-[#8075FF]/45 bg-[linear-gradient(160deg,rgba(128,117,255,0.2),rgba(53,214,232,0.08))] shadow-[0_30px_80px_-40px_rgba(99,91,255,0.9)] lg:-mt-3 lg:mb-3"
                  : "glass",
              )}
            >
              {plan.highlight && (
                <>
                  <div className="pointer-events-none absolute -end-10 -top-12 h-40 w-40 rounded-full bg-[#635BFF]/40 blur-3xl" />
                  <span className="absolute end-5 top-5 flex items-center gap-1 rounded-full border border-[#8075FF]/40 bg-[#8075FF]/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#D3CFFF]">
                    <Sparkles className="h-2.5 w-2.5" />
                    {t("landing.mostPopular")}
                  </span>
                </>
              )}
              <h3 className="text-[15px] font-semibold text-fg">{plan.name}</h3>
              <p className="mt-1 min-h-[34px] text-[11.5px] leading-relaxed text-muted">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="tabular text-[40px] font-bold leading-none tracking-[-0.04em] text-fg">
                  {plan.price[yearly ? "yearly" : "monthly"] === 0
                    ? t("landing.freePrice")
                    : `$${plan.price[yearly ? "yearly" : "monthly"]}`}
                </span>
                {plan.price.monthly > 0 && (
                  <span className="text-[11px] text-muted">
                    {t("landing.perMonth")} · {t("landing.perUser")}
                  </span>
                )}
              </div>

              <ul className="mt-5 flex-1 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[12px] text-fg/80">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#65E6B4]/14 text-[#8AEDC7]">
                      <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                asChild
                variant={plan.highlight ? "primary" : "secondary"}
                className="mt-6 w-full"
                size="lg"
              >
                <Link href={plan.href}>
                  {plan.cta}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const items = [1, 2, 3, 4, 5, 6].map((index) => ({
    question: t(`landing.faq${index}q` as never),
    answer: t(`landing.faq${index}a` as never),
  }));

  return (
    <section id="faq" className="relative scroll-mt-24 py-20">
      <div className="mx-auto w-full max-w-[900px] px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-[30px] font-bold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
            {t("landing.faqTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-[460px] text-[13.5px] leading-relaxed text-muted">
            {t("landing.faqSub")}
          </p>
        </div>

        <div className="mt-9 space-y-2.5">
          {items.map((item, index) => {
            const open = openIndex === index;
            return (
              <div
                key={item.question}
                className={cn(
                  "overflow-hidden rounded-2xl border transition-all duration-300",
                  open
                    ? "border-[#8075FF]/30 bg-white/[0.055]"
                    : "border-white/[0.08] bg-white/[0.025] hover:border-white/15",
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : index)}
                  aria-expanded={open}
                  aria-controls={`faq-panel-${index}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start"
                >
                  <span className="text-[13.5px] font-medium text-fg">{item.question}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted transition-transform duration-300",
                      open && "rotate-180 text-[#C9C3FF]",
                    )}
                  />
                </button>
                <div
                  id={`faq-panel-${index}`}
                  hidden={!open}
                  className="px-5 pb-4 text-[12.5px] leading-relaxed text-muted"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t } = useI18n();
  return (
    <section className="relative py-16">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-5xl border border-[#8075FF]/30 bg-[linear-gradient(130deg,rgba(99,91,255,0.35),rgba(53,214,232,0.18)_60%,rgba(101,230,180,0.14))] px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <div className="absolute start-1/4 top-0 h-64 w-64 rounded-full bg-[#8075FF]/50 blur-[100px]" />
            <div className="absolute bottom-0 end-1/4 h-64 w-64 rounded-full bg-[#35D6E8]/40 blur-[100px]" />
          </div>
          <div className="absolute inset-0 grid-lines opacity-20" />
          <div className="relative">
            <h2 className="mx-auto max-w-[520px] text-[28px] font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-[40px]">
              {t("landing.ctaTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-[440px] text-[13px] leading-relaxed text-white/70">
              {t("landing.ctaSub")}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <Button asChild size="lg" className="h-12 w-full bg-white px-6 text-[#17182B] shadow-xl hover:bg-white/90 sm:w-auto">
                <Link href="/register">
                  {t("landing.ctaButton")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="h-12 w-full border-white/25 bg-white/10 px-6 text-white hover:bg-white/20 sm:w-auto">
                <Link href="/login">{t("landing.signIn")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error(t("auth.errEmail"));
      return;
    }
    setSubscribed(true);
    toast.success(t("landing.footerSubscribed"));
    setEmail("");
  };

  const columns = [
    {
      title: t("landing.footerProduct"),
      links: [
        { label: t("landing.navFeatures"), href: "#features" },
        { label: t("landing.navPricing"), href: "#pricing" },
        { label: t("nav.board"), href: "/login" },
        { label: t("nav.analytics"), href: "/login" },
      ],
    },
    {
      title: t("landing.footerCompany"),
      links: [
        { label: t("landing.footerAbout"), href: "#" },
        { label: t("landing.footerCareers"), href: "#" },
        { label: t("landing.footerBlog"), href: "#" },
        { label: t("landing.footerContact"), href: "#" },
      ],
    },
    {
      title: t("landing.footerResources"),
      links: [
        { label: t("landing.footerDocs"), href: "#" },
        { label: t("landing.footerChangelog"), href: "#" },
        { label: t("landing.footerStatus"), href: "#" },
        { label: t("landing.navFaq"), href: "#faq" },
      ],
    },
    {
      title: t("landing.footerLegal"),
      links: [
        { label: t("landing.footerPrivacy"), href: "#" },
        { label: t("landing.footerTerms"), href: "#" },
        { label: t("landing.footerSecurity"), href: "#" },
      ],
    },
  ];

  return (
    <footer className="relative border-t border-white/[0.07] pb-8 pt-14">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-[280px] text-[12px] leading-relaxed text-muted">
              {t("landing.footerTagline")}
            </p>

            <div className="mt-5 max-w-[320px]">
              <p className="text-[11.5px] font-semibold text-fg">{t("landing.footerNewsletter")}</p>
              <p className="mt-0.5 text-[10.5px] text-muted">{t("landing.footerNewsletterSub")}</p>
              <form onSubmit={subscribe} className="mt-2.5 flex gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/60" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("landing.emailPlaceholder")}
                    aria-label={t("auth.email")}
                    className="h-9 ps-8 text-[11.5px]"
                    disabled={subscribed}
                  />
                </div>
                <Button type="submit" size="sm" className="h-9 px-3 text-[11.5px]" disabled={subscribed}>
                  {subscribed ? <Check className="h-3.5 w-3.5" /> : t("landing.footerSubscribe")}
                </Button>
              </form>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/70">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[11.5px] text-muted transition hover:text-fg"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-5 sm:flex-row">
          <p className="text-[10.5px] text-muted/60">
            {t("landing.footerRights", { year: new Date().getFullYear() })}
          </p>
          <div className="flex items-center gap-3 text-[10.5px] text-muted/60">
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4]" />
              {t("landing.footerStatus")}
            </span>
            <span>·</span>
            <span>SOC 2 · GDPR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
