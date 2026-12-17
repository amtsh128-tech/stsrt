"use client";

import Link from "next/link";
import {
  Bell,
  BellRing,
  CheckCheck,
  CalendarClock,
  MessageSquare,
  AtSign,
  CheckCircle2,
  Info,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { NotificationType } from "@/lib/types";
import { Button } from "@/components/ui/button";

const iconMap: Record<NotificationType, typeof Bell> = {
  task_assigned: BellRing,
  task_due: CalendarClock,
  task_completed: CheckCircle2,
  comment: MessageSquare,
  mention: AtSign,
  system: Info,
};

const toneMap: Record<NotificationType, string> = {
  task_assigned: "text-[#C9C3FF] bg-[#8075FF]/15 border-[#8075FF]/25",
  task_due: "text-[#F9CE8E] bg-[#F5B85C]/15 border-[#F5B85C]/25",
  task_completed: "text-[#8AEDC7] bg-[#65E6B4]/15 border-[#65E6B4]/25",
  comment: "text-[#7FE7F2] bg-[#35D6E8]/15 border-[#35D6E8]/25",
  mention: "text-[#FF9BB1] bg-[#FF7296]/15 border-[#FF7296]/25",
  system: "text-muted bg-white/[0.06] border-white/12",
};

export function NotificationMenu() {
  const { t, locale } = useI18n();
  const { notifications, markAllRead, markRead } = useWorkspace();
  const unread = notifications.filter((item) => !item.read);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("topbar.notifications")}
          className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.045] text-muted transition hover:border-[#8075FF]/35 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70"
        >
          <Bell className="h-[17px] w-[17px]" />
          {unread.length > 0 && (
            <>
              <span className="absolute end-2 top-2 h-2 w-2 rounded-full bg-[#FF7296] ring-2 ring-[hsl(var(--bg))]" />
              <span className="absolute end-2 top-2 h-2 w-2 animate-pulse-ring rounded-full bg-[#FF7296]" />
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(360px,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <p className="text-[13px] font-semibold text-fg">{t("topbar.notifications")}</p>
            <p className="text-[11px] text-muted">
              {unread.length > 0
                ? t("notifications.count", { count: unread.length })
                : t("topbar.notificationsEmpty")}
            </p>
          </div>
          {unread.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => void markAllRead()} className="h-7 px-2 text-[11px]">
              <CheckCheck className="h-3.5 w-3.5" />
              {t("topbar.markAllRead")}
            </Button>
          )}
        </div>
        <div className="max-h-[340px] overflow-y-auto scroll-area">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#65E6B4]/12 text-[#8AEDC7]">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <p className="text-[12.5px] font-medium text-fg">{t("notifications.empty")}</p>
              <p className="max-w-[220px] text-[11px] text-muted">{t("notifications.emptyBody")}</p>
            </div>
          ) : (
            notifications.slice(0, 6).map((item) => {
              const Icon = iconMap[item.type] ?? Bell;
              return (
                <Link
                  key={item.id}
                  href={item.href ?? "/notifications"}
                  onClick={() => void markRead(item.id)}
                  className={cn(
                    "group flex gap-3 border-b border-white/[0.05] px-4 py-3 transition hover:bg-white/[0.045]",
                    !item.read && "bg-[#8075FF]/[0.055]",
                  )}
                >
                  <span className={cn("mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border", toneMap[item.type])}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[12px] font-semibold text-fg">{item.title}</span>
                      {!item.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8075FF]" />}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-muted">
                      {item.body}
                    </span>
                    <span className="mt-1 block text-[10px] text-muted/70">
                      {formatRelativeTime(item.createdAt, locale)}
                    </span>
                  </span>
                </Link>
              );
            })
          )}
        </div>
        <Link
          href="/notifications"
          className="flex items-center justify-center gap-1 border-t border-white/10 px-4 py-2.5 text-[11.5px] font-medium text-[#C9C3FF] transition hover:bg-white/[0.04]"
        >
          {t("topbar.viewAll")}
        </Link>
      </PopoverContent>
    </Popover>
  );
}
