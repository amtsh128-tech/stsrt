"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AtSign,
  Bell,
  BellRing,
  CalendarClock,
  Check,
  CheckCheck,
  CheckCircle2,
  Info,
  MessageSquare,
  Settings2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { cn, formatNumber, formatRelativeTime, isSameDay } from "@/lib/utils";
import type { NotificationType } from "@/lib/types";

const ICONS: Record<NotificationType, typeof Bell> = {
  task_assigned: BellRing,
  task_due: CalendarClock,
  task_completed: CheckCircle2,
  comment: MessageSquare,
  mention: AtSign,
  system: Info,
};

const TONES: Record<NotificationType, { color: string; bg: string; border: string }> = {
  task_assigned: { color: "#C9C3FF", bg: "rgba(128,117,255,0.14)", border: "rgba(128,117,255,0.3)" },
  task_due: { color: "#F9CE8E", bg: "rgba(245,184,92,0.14)", border: "rgba(245,185,92,0.3)" },
  task_completed: { color: "#8AEDC7", bg: "rgba(101,230,180,0.14)", border: "rgba(101,230,180,0.3)" },
  comment: { color: "#7FE7F2", bg: "rgba(53,214,232,0.14)", border: "rgba(53,214,232,0.3)" },
  mention: { color: "#FF9BB1", bg: "rgba(255,114,150,0.14)", border: "rgba(255,114,150,0.3)" },
  system: { color: "#A4A7BD", bg: "rgba(255,255,255,0.05)", border: "rgba(255,255,255,0.1)" },
};

export function NotificationsView() {
  const { t, locale } = useI18n();
  const { notifications, markAllRead, markRead, dismissNotification } = useWorkspace();
  const { settings, updateSettings } = useAuth();
  const [tab, setTab] = useState<"all" | "unread">("all");

  const unread = notifications.filter((item) => !item.read);
  const visible = tab === "unread" ? unread : notifications;

  const groups = useMemo(() => {
    const today = visible.filter((item) => isSameDay(new Date(item.createdAt), new Date()));
    const earlier = visible.filter((item) => !isSameDay(new Date(item.createdAt), new Date()));
    return [
      { label: t("notifications.today"), items: today },
      { label: t("notifications.earlier"), items: earlier },
    ].filter((group) => group.items.length > 0);
  }, [visible, t]);

  const typeLabel = (type: NotificationType) =>
    t(
      {
        task_assigned: "notifications.typeAssigned",
        task_due: "notifications.typeDue",
        task_completed: "notifications.typeCompleted",
        comment: "notifications.typeComment",
        mention: "notifications.typeMention",
        system: "notifications.typeSystem",
      }[type] as never,
    );

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("notifications.title")}
        subtitle={t("notifications.subtitle")}
        actions={
          <Button
            variant="secondary"
            size="md"
            onClick={() => void markAllRead()}
            disabled={unread.length === 0}
          >
            <CheckCheck className="h-4 w-4" />
            {t("notifications.markAllRead")}
          </Button>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[1fr_312px]">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Tabs value={tab} onValueChange={(value) => setTab(value as "all" | "unread")}>
              <TabsList>
                <TabsTrigger value="all">
                  {t("notifications.all")}
                  <span className="tabular ms-1 rounded-full bg-white/10 px-1.5 text-[9.5px]">
                    {formatNumber(notifications.length, locale)}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="unread">
                  {t("notifications.unread")}
                  <span className="tabular ms-1 rounded-full bg-[#FF7296]/20 px-1.5 text-[9.5px] text-[#FF9BB1]">
                    {formatNumber(unread.length, locale)}
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {visible.length === 0 ? (
            <Card className="flex flex-col items-center gap-2 px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#65E6B4]/25 bg-[#65E6B4]/10 text-[#8AEDC7]">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <p className="text-[14px] font-semibold text-fg">{t("notifications.empty")}</p>
              <p className="max-w-sm text-[11.5px] text-muted">{t("notifications.emptyBody")}</p>
            </Card>
          ) : (
            groups.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted/70">
                  {group.label}
                </p>
                <Card className="divide-y divide-white/[0.055] p-0">
                  {group.items.map((item) => {
                    const Icon = ICONS[item.type] ?? Bell;
                    const tone = TONES[item.type];
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "group relative flex items-start gap-3 px-4 py-3.5 transition",
                          !item.read && "bg-[#8075FF]/[0.045]",
                        )}
                      >
                        <span
                          className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
                          style={{ background: tone.bg, borderColor: tone.border, color: tone.color }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-[12.5px] font-semibold text-fg">{item.title}</p>
                            <span
                              className="rounded-full border px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-wider"
                              style={{ background: tone.bg, borderColor: tone.border, color: tone.color }}
                            >
                              {typeLabel(item.type)}
                            </span>
                            {!item.read && <span className="h-1.5 w-1.5 rounded-full bg-[#8075FF]" />}
                          </div>
                          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{item.body}</p>
                          <div className="mt-1.5 flex items-center gap-2.5">
                            <span className="text-[9.5px] text-muted/70">
                              {formatRelativeTime(item.createdAt, locale)}
                            </span>
                            {item.href && (
                              <Link
                                href={item.href}
                                onClick={() => void markRead(item.id)}
                                className="text-[10px] font-medium text-[#C9C3FF] hover:text-white"
                              >
                                {t("notifications.openTask")}
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                          {!item.read && (
                            <button
                              type="button"
                              onClick={() => void markRead(item.id)}
                              aria-label={t("notifications.markRead")}
                              title={t("notifications.markRead")}
                              className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-[#65E6B4]/12 hover:text-[#8AEDC7]"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              void dismissNotification(item.id);
                              toast.success(t("notifications.cleared"));
                            }}
                            aria-label={t("notifications.dismiss")}
                            title={t("notifications.dismiss")}
                            className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-[#FF7296]/12 hover:text-[#FF9BB1]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </Card>
              </div>
            ))
          )}
        </div>

        <Card className="h-fit p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-fg">{t("notifications.preferences")}</h2>
            <Settings2 className="h-3.5 w-3.5 text-muted" />
          </div>
          <div className="mt-3 space-y-3.5">
            {[
              {
                key: "emailNotifications" as const,
                label: t("notifications.email"),
                body: t("notifications.emailSub"),
              },
              {
                key: "pushNotifications" as const,
                label: t("notifications.push"),
                body: t("notifications.pushSub"),
              },
              {
                key: "taskReminders" as const,
                label: t("notifications.reminders"),
                body: t("notifications.remindersSub"),
              },
              {
                key: "weeklyDigest" as const,
                label: t("notifications.digest"),
                body: t("notifications.digestSub"),
              },
            ].map((preference) => (
              <div key={preference.key} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-fg">{preference.label}</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{preference.body}</p>
                </div>
                <Switch
                  checked={settings[preference.key]}
                  onCheckedChange={(checked) => void updateSettings({ [preference.key]: checked })}
                  aria-label={preference.label}
                />
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5">
            <p className="text-[10px] leading-relaxed text-muted">
              {t("notifications.count", { count: formatNumber(unread.length, locale) })} ·{" "}
              <Link href="/settings" className="font-medium text-[#C9C3FF] hover:text-white">
                {t("nav.settings")}
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
