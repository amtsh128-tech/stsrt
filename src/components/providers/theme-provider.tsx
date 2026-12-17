"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";

function ThemeCookieSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (!resolvedTheme) return;
    document.cookie = `tf_theme=${resolvedTheme};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
  }, [resolvedTheme]);
  return null;
}

export function ThemeProvider({
  children,
  defaultTheme = "dark",
}: {
  children: ReactNode;
  defaultTheme?: "light" | "dark";
}) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem
      storageKey="taskflow-theme"
      disableTransitionOnChange={false}
    >
      <ThemeCookieSync />
      {children}
    </NextThemesProvider>
  );
}
