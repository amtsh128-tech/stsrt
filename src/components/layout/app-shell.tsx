"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { DesktopSidebar, MobileSidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/i18n-provider";
import { PreferenceSync } from "@/components/providers/preference-sync";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("tf_sidebar_collapsed");
    if (stored === "1") setCollapsed(true);
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsed((previous) => {
      const next = !previous;
      window.localStorage.setItem("tf_sidebar_collapsed", next ? "1" : "0");
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((previous) => !previous);
        return;
      }
      const dialogOpen = Boolean(
        document.querySelector('[role="dialog"][data-state="open"], [role="menu"][data-state="open"]'),
      );
      if (isTyping || dialogOpen) return;
      if (event.key === "/") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        router.push("/tasks?compose=1");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return (
    <div className="aurora-shell min-h-dvh">
      <PreferenceSync />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[#635BFF] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {t("a11y.skip")}
      </a>

      <DesktopSidebar collapsed={collapsed} onToggleCollapse={toggleCollapse} />
      <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding] duration-300 ease-smooth",
          collapsed ? "lg:ps-[104px]" : "lg:ps-[288px]",
        )}
      >
        <Topbar onOpenNav={() => setMobileOpen(true)} onOpenCommand={() => setCommandOpen(true)} />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-20 pt-5 md:px-8 md:pt-7"
        >
          {children}
        </main>
        <footer className="mx-auto w-full max-w-[1440px] px-4 pb-6 text-[10.5px] text-muted/60 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
            <span>© {new Date().getFullYear()} TaskFlow Labs · Aurora</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4] shadow-[0_0_8px_rgba(101,230,180,0.9)]" />
              {t("topbar.status")}
            </span>
          </div>
        </footer>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
