"use client";

import { Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useI18n } from "@/components/providers/i18n-provider";
import { LOCALE_META } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();

  const change = (next: Locale) => {
    if (next === locale) return;
    setLocale(next);
    toast.success(t("toast.languageChanged"));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("topbar.language")}
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.045] px-2.5 text-muted transition hover:border-[#8075FF]/35 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70",
            compact && "w-9 justify-center px-0",
          )}
        >
          <Languages className="h-[17px] w-[17px]" />
          {!compact && (
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              {LOCALE_META[locale].flag}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[11rem]">
        <DropdownMenuLabel>{t("topbar.language")}</DropdownMenuLabel>
        {(Object.keys(LOCALE_META) as Locale[]).map((code) => (
          <DropdownMenuItem
            key={code}
            onClick={() => change(code)}
            className={cn(locale === code && "bg-[#8075FF]/12 text-fg")}
          >
            <span className="grid h-6 w-7 place-items-center rounded-md border border-white/12 bg-white/[0.06] text-[9px] font-bold tracking-wider text-muted">
              {LOCALE_META[code].flag}
            </span>
            <span className="flex-1">{LOCALE_META[code].nativeLabel}</span>
            <span className="text-[10px] uppercase text-muted/70">
              {LOCALE_META[code].dir}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
