"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Plus, Search } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { pageTitles } from "@/lib/nav";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { NotificationMenu } from "./notification-menu";
import { UserMenu } from "./user-menu";
import { Button } from "@/components/ui/button";

export function Topbar({
  onOpenNav,
  onOpenCommand,
}: {
  onOpenNav: () => void;
  onOpenCommand: () => void;
}) {
  const pathname = usePathname();
  const { t } = useI18n();
  const titleKey = pageTitles[pathname];
  const title = titleKey ? t(titleKey) : t("nav.dashboard");

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center gap-2 border-b border-white/[0.06] bg-[color-mix(in_srgb,hsl(var(--bg))_72%,transparent)] px-4 backdrop-blur-2xl md:gap-3 md:px-8">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label={t("a11y.openSidebar")}
        className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.045] text-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70 lg:hidden"
      >
        <Menu className="h-[18px] w-[18px]" />
      </button>

      <nav aria-label={t("topbar.breadcrumb")} className="hidden min-w-0 items-center gap-1.5 text-[12.5px] sm:flex">
        <Link
          href="/dashboard"
          className="rounded-md px-1 py-0.5 font-medium text-muted transition hover:text-fg"
        >
          {t("nav.main")}
        </Link>
        <ChevronRight className="h-3 w-3 text-muted/50 rtl:rotate-180" />
        <span className="truncate font-semibold text-fg">{title}</span>
      </nav>

      <div className="ms-auto flex items-center gap-1.5 md:gap-2">
        <button
          type="button"
          onClick={onOpenCommand}
          className="group hidden h-9 w-[248px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 text-start text-muted transition hover:border-[#8075FF]/35 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70 xl:flex"
          aria-label={t("topbar.command")}
        >
          <Search className="h-[15px] w-[15px] shrink-0" />
          <span className="flex-1 truncate text-[12px]">{t("topbar.search")}</span>
          <kbd className="rounded-md border border-white/12 bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-medium">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenCommand}
          aria-label={t("topbar.command")}
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.045] text-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70 xl:hidden"
        >
          <Search className="h-[17px] w-[17px]" />
        </button>

        <Button
          asChild
          size="sm"
          className="hidden h-9 gap-1.5 px-3 sm:inline-flex"
        >
          <Link href="/tasks?compose=1">
            <Plus className="h-3.5 w-3.5" />
            {t("topbar.quickCreate")}
          </Link>
        </Button>

        <div className="mx-0.5 hidden h-6 w-px bg-white/10 sm:block" />

        <NotificationMenu />
        <LanguageSwitcher />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
