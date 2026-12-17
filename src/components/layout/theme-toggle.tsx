"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/i18n-provider";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  const isDark = resolvedTheme !== "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={t("a11y.toggleTheme")}
      title={isDark ? t("topbar.light") : t("topbar.dark")}
      className={cn(
        "relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.045] text-muted transition-all duration-300 hover:border-[#8075FF]/35 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70",
        className,
      )}
    >
      <Sun
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-500 ease-smooth",
          mounted && isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100 text-[#F5B85C]",
        )}
      />
      <Moon
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-500 ease-smooth",
          mounted && isDark ? "rotate-0 scale-100 opacity-100 text-[#C9C3FF]" : "-rotate-90 scale-50 opacity-0",
        )}
      />
    </button>
  );
}
