"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "./theme-provider";
import { I18nProvider } from "./i18n-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Locale } from "@/lib/types";

export function AppProviders({
  children,
  locale,
  theme = "dark",
}: {
  children: ReactNode;
  locale: Locale;
  theme?: "light" | "dark";
}) {
  return (
    <ThemeProvider defaultTheme={theme}>
      <I18nProvider initialLocale={locale}>
        <TooltipProvider delayDuration={250}>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: "taskflow-toast",
              style: {
                background: "var(--glass-bg-strong)",
                border: "1px solid var(--glass-border)",
                color: "hsl(var(--fg))",
                backdropFilter: "blur(22px)",
                borderRadius: "16px",
                boxShadow: "0 20px 50px -20px rgba(0,0,0,0.55)",
                fontSize: "13px",
              },
            }}
          />
        </TooltipProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
