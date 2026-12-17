"use client";

import { CheckCircle2, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Avatar } from "@/components/ui/avatar";

export function AuthShowcase() {
  const { t } = useI18n();

  return (
    <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-center lg:px-12 xl:px-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="orb start-[10%] top-[8%] h-72 w-72 animate-drift bg-[#635BFF]/40" />
        <div className="orb bottom-[4%] end-[6%] h-80 w-80 animate-drift bg-[#35D6E8]/25 [animation-delay:-8s]" />
        <div className="absolute inset-0 grid-lines opacity-[0.16]" />
      </div>

      <div className="relative z-10 max-w-[520px]">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8075FF]/30 bg-[#8075FF]/12 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#C9C3FF]">
          <Sparkles className="h-3 w-3" />
          TaskFlow Aurora
        </span>
        <h2 className="mt-5 text-[34px] font-bold leading-[1.15] tracking-[-0.035em] text-fg xl:text-[40px]">
          {t("auth.brandHeadline")}
        </h2>
        <p className="mt-4 max-w-[440px] text-[13.5px] leading-relaxed text-muted">
          {t("auth.brandSub")}
        </p>

        <ul className="mt-7 space-y-2.5">
          {[t("auth.feature1"), t("auth.feature2"), t("auth.feature3")].map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-[12.5px] text-fg/85">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#65E6B4]/15 text-[#8AEDC7]">
                <CheckCircle2 className="h-3 w-3" />
              </span>
              {feature}
            </li>
          ))}
        </ul>

        {/* Floating product proof */}
        <div className="relative mt-10">
          <div className="panel card-sheen rounded-3xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {t("analytics.throughput")}
                </p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="tabular text-[30px] font-bold leading-none text-fg">184</span>
                  <span className="flex items-center gap-0.5 text-[11px] font-semibold text-[#8AEDC7]">
                    <TrendingUp className="h-3 w-3" />
                    +18%
                  </span>
                </p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#8075FF]/25 bg-[#8075FF]/12 text-[#C9C3FF]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4 flex h-20 items-end gap-1.5">
              {[38, 52, 44, 63, 58, 72, 66, 84, 76, 92, 88, 100].map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t-[4px] bg-[linear-gradient(180deg,#8075FF,rgba(128,117,255,0.18))]"
                  style={{ height: `${height}%`, opacity: 0.45 + index * 0.045 }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3">
              <span className="text-[10.5px] text-muted">{t("analytics.last12Weeks")}</span>
              <span className="text-[10.5px] font-medium text-[#8AEDC7]">{t("dashboard.onTrack")}</span>
            </div>
          </div>

          <div className="absolute -bottom-8 -start-4 w-[280px] rounded-2xl glass-strong p-4 shadow-float">
            <div className="flex items-center gap-1 text-[#F5B85C]">
              {Array.from({ length: 5 }).map((_, index) => (
                <span key={index} aria-hidden>
                  ★
                </span>
              ))}
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-fg/90">{t("auth.quote")}</p>
            <div className="mt-3 flex items-center gap-2">
              <Avatar name={t("auth.quoteAuthor")} color="#FF7296" size={26} />
              <div>
                <p className="text-[10.5px] font-semibold text-fg">{t("auth.quoteAuthor")}</p>
                <p className="text-[9.5px] text-muted">{t("auth.quoteRole")}</p>
              </div>
            </div>
          </div>

          <div className="absolute -end-3 -top-6 flex items-center gap-2 rounded-xl glass px-3 py-2">
            <ShieldCheck className="h-4 w-4 text-[#8AEDC7]" />
            <span className="text-[10.5px] font-medium text-fg/90">SOC 2 · GDPR</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
