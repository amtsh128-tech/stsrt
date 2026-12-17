"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  CreditCard,
  Database,
  Download,
  Globe2,
  Languages,
  LogOut,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useI18n } from "@/components/providers/i18n-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { apiRequest } from "@/lib/fetcher";
import { TIMEZONES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { LOCALE_META } from "@/lib/i18n";
import type { Locale, UserSettings } from "@/lib/types";

function SectionCard({
  id,
  icon: Icon,
  title,
  subtitle,
  tone,
  children,
  action,
}: {
  id?: string;
  icon: typeof Palette;
  title: string;
  subtitle: string;
  tone: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <Card id={id} className="scroll-mt-24 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-9 w-9 place-items-center rounded-xl border"
            style={{ background: `${tone}16`, borderColor: `${tone}30`, color: tone }}
          >
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-[13.5px] font-semibold text-fg">{title}</h2>
            <p className="text-[10.5px] text-muted">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </Card>
  );
}

export function SettingsView() {
  const { t, locale, setLocale } = useI18n();
  const { user, settings, updateSettings, signOut } = useAuth();
  const { refresh } = useWorkspace();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [plan, setPlan] = useState("Pro");

  useEffect(() => {
    setMounted(true);
    const stored = window.localStorage.getItem("tf_plan");
    if (stored) setPlan(stored);
  }, []);

  const patch = (values: Partial<UserSettings>) => {
    void updateSettings(values);
  };

  const changeTheme = (next: "light" | "dark" | "system") => {
    setTheme(next);
    patch({ theme: next });
  };

  const changeLocale = (next: Locale) => {
    if (next === locale) return;
    setLocale(next);
    patch({ locale: next });
    toast.success(t("toast.languageChanged"));
  };

  const resetWorkspace = async () => {
    setResetting(true);
    try {
      await apiRequest("/api/workspace/reset", { method: "POST" });
      await refresh();
      router.refresh();
      toast.success(t("settings.resetDone"));
      setResetOpen(false);
    } catch {
      toast.error(t("common.error"));
    } finally {
      setResetting(false);
    }
  };

  const signOutOthers = async () => {
    try {
      await apiRequest("/api/me/sessions", { method: "DELETE" });
      toast.success(t("settings.signedOutOthers"));
    } catch {
      toast.error(t("common.error"));
    }
  };

  const themeOptions = [
    { value: "light" as const, label: t("settings.light"), icon: Sun, preview: "bg-[#F4F5FA]" },
    { value: "dark" as const, label: t("settings.dark"), icon: Moon, preview: "bg-[#101225]" },
    { value: "system" as const, label: t("settings.system"), icon: Monitor, preview: "bg-[linear-gradient(120deg,#F4F5FA_50%,#101225_50%)]" },
  ];

  const switches = [
    { key: "emailNotifications" as const, label: t("notifications.email"), body: t("notifications.emailSub"), tone: "#8075FF" },
    { key: "pushNotifications" as const, label: t("notifications.push"), body: t("notifications.pushSub"), tone: "#35D6E8" },
    { key: "taskReminders" as const, label: t("notifications.reminders"), body: t("notifications.remindersSub"), tone: "#F5B85C" },
    { key: "weeklyDigest" as const, label: t("notifications.digest"), body: t("notifications.digestSub"), tone: "#65E6B4" },
  ];

  return (
    <div className="space-y-4 pb-8">
      <PageHeader eyebrow={t("topbar.account")} title={t("settings.title")} subtitle={t("settings.subtitle")} />

      <div className="grid gap-3 xl:grid-cols-2">
        <SectionCard
          id="appearance"
          icon={Palette}
          title={t("settings.appearance")}
          subtitle={t("settings.appearanceSub")}
          tone="#8075FF"
        >
          <div className="grid grid-cols-3 gap-2">
            {themeOptions.map((option) => {
              const active = mounted && (theme ?? "dark") === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => changeTheme(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "group overflow-hidden rounded-2xl border p-1.5 text-start transition",
                    active
                      ? "border-[#8075FF]/55 bg-[#8075FF]/10"
                      : "border-white/10 bg-white/[0.025] hover:border-white/20",
                  )}
                >
                  <span className={cn("block h-14 w-full rounded-xl border border-white/10", option.preview)}>
                    <span className="m-2 block h-2 w-8 rounded-full bg-white/30" />
                    <span className="mx-2 block h-2 w-12 rounded-full bg-white/15" />
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5 px-1 pb-0.5 text-[10.5px] font-medium text-fg">
                    <option.icon className="h-3 w-3" />
                    {option.label}
                    {active && <Check className="ms-auto h-3 w-3 text-[#8FE7CF]" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3 border-t border-white/[0.07] pt-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-medium text-fg">{t("settings.compact")}</p>
                <p className="text-[10px] text-muted">{t("settings.compactSub")}</p>
              </div>
              <Switch
                checked={settings.compactMode}
                onCheckedChange={(checked) => patch({ compactMode: checked })}
                aria-label={t("settings.compact")}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-medium text-fg">{t("settings.reduceMotion")}</p>
                <p className="text-[10px] text-muted">{t("settings.reduceMotionSub")}</p>
              </div>
              <Switch
                checked={settings.reduceMotion}
                onCheckedChange={(checked) => patch({ reduceMotion: checked })}
                aria-label={t("settings.reduceMotion")}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          id="language"
          icon={Languages}
          title={t("settings.language")}
          subtitle={t("settings.languageSub")}
          tone="#65E6B4"
        >
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(LOCALE_META) as Locale[]).map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => changeLocale(code)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-2.5 rounded-2xl border p-3 text-start transition",
                    active
                      ? "border-[#65E6B4]/50 bg-[#65E6B4]/10"
                      : "border-white/10 bg-white/[0.025] hover:border-white/20",
                  )}
                >
                  <span
                    className="grid h-8 w-9 shrink-0 place-items-center rounded-lg border border-white/12 bg-white/[0.05] text-[10px] font-bold text-muted"
                    dir={LOCALE_META[code].dir}
                  >
                    {LOCALE_META[code].flag}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-fg">{LOCALE_META[code].nativeLabel}</span>
                    <span className="block text-[9.5px] uppercase tracking-wider text-muted">
                      {LOCALE_META[code].dir}
                    </span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-[#8AEDC7]" />}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10.5px] text-muted">
              <Globe2 className="h-3 w-3" />
              {t("settings.direction")}
            </span>
            <span className="text-[10.5px] font-medium text-fg">
              {locale === "fa" ? t("settings.rtl") : t("settings.ltr")}
            </span>
          </div>

          <div className="mt-3 space-y-1.5">
            <p className="text-[11px] font-medium text-fg">{t("settings.timezone")}</p>
            <Select value={settings.timezone} onValueChange={(value) => patch({ timezone: value })}>
              <SelectTrigger className="h-9 text-[11.5px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {TIMEZONES.map((zone) => (
                  <SelectItem key={zone} value={zone}>
                    {zone.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[9.5px] text-muted">{t("settings.timezoneSub")}</p>
          </div>
        </SectionCard>

        <SectionCard
          id="notifications"
          icon={Bell}
          title={t("settings.notifications")}
          subtitle={t("settings.notificationsSub")}
          tone="#F5B85C"
        >
          <div className="space-y-3">
            {switches.map((item) => (
              <div key={item.key} className="flex items-start justify-between gap-3">
                <div className="flex gap-2.5">
                  <span
                    className="mt-0.5 h-1.5 w-1.5 rounded-full"
                    style={{ background: item.tone, marginTop: 7 }}
                  />
                  <div>
                    <p className="text-[11.5px] font-medium text-fg">{item.label}</p>
                    <p className="text-[10px] text-muted">{item.body}</p>
                  </div>
                </div>
                <Switch
                  checked={settings[item.key]}
                  onCheckedChange={(checked) => patch({ [item.key]: checked })}
                  aria-label={item.label}
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          id="account"
          icon={UserRound}
          title={t("settings.account")}
          subtitle={t("settings.accountSub")}
          tone="#35D6E8"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#8075FF]/15 text-[13px] font-bold text-[#C9C3FF]">
              {user.name.slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-fg">{user.name}</p>
              <p className="truncate text-[10px] text-muted">{user.email}</p>
            </div>
            <Button asChild size="sm" variant="secondary">
              <Link href="/profile">{t("common.edit")}</Link>
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/profile#security">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t("profile.security")}
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              <LogOut className="h-3.5 w-3.5" />
              {t("nav.signOut")}
            </Button>
          </div>

          <div className="mt-3 border-t border-white/[0.07] pt-3" id="security">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-medium text-fg">{t("settings.sessions")}</p>
                <p className="text-[10px] text-muted">{t("settings.sessionsSub")}</p>
              </div>
              <span className="flex items-center gap-1 rounded-full border border-[#65E6B4]/25 bg-[#65E6B4]/10 px-2 py-0.5 text-[9px] font-semibold text-[#8AEDC7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4]" />
                {t("common.active")}
              </span>
            </div>
            <Button variant="secondary" size="sm" className="mt-2" onClick={() => void signOutOthers()}>
              <LogOut className="h-3.5 w-3.5" />
              {t("settings.signOutAllBtn")}
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          id="workspace"
          icon={CreditCard}
          title={t("settings.workspace")}
          subtitle={t("settings.workspaceSub")}
          tone="#A78BFA"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#8075FF]/30 bg-[linear-gradient(140deg,rgba(128,117,255,0.2),rgba(53,214,232,0.08))] p-4">
            <div className="pointer-events-none absolute -end-8 -top-10 h-24 w-24 rounded-full bg-[#8075FF]/35 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {t("settings.currentPlan")}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[18px] font-bold text-fg">
                  {plan}
                  <Sparkles className="h-3.5 w-3.5 text-[#F5B85C]" />
                </p>
                <p className="mt-0.5 text-[10px] text-muted">{t("settings.trialDays", { used: 7, total: 14 })}</p>
              </div>
              <span className="rounded-full border border-[#8075FF]/40 bg-[#8075FF]/20 px-2 py-0.5 text-[9px] font-semibold text-[#D3CFFF]">
                {t("landing.monthly")}
              </span>
            </div>
            <div className="relative mt-3">
              <Progress value={50} gradient="linear-gradient(90deg,#8075FF,#35D6E8)" />
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="relative mt-3 border-white/15 bg-white/10"
              onClick={() => toast.info(t("settings.billingSoon"))}
            >
              {t("settings.manageBilling")}
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          id="data"
          icon={Database}
          title={t("settings.data")}
          subtitle={t("settings.dataSub")}
          tone="#FF7296"
        >
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div>
                <p className="text-[11.5px] font-medium text-fg">{t("settings.exportData")}</p>
                <p className="text-[10px] text-muted">{t("settings.exportDataSub")}</p>
              </div>
              <Button asChild size="sm" variant="secondary">
                <a href="/api/workspace/export" download>
                  <Download className="h-3.5 w-3.5" />
                  {t("settings.exportBtn")}
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FF7296]/20 bg-[#FF7296]/[0.05] p-3">
              <div>
                <p className="text-[11.5px] font-medium text-fg">{t("settings.resetDemo")}</p>
                <p className="text-[10px] text-muted">{t("settings.resetDemoSub")}</p>
              </div>
              <Button size="sm" variant="destructive" onClick={() => setResetOpen(true)}>
                <RotateCcw className="h-3.5 w-3.5" />
                {t("settings.resetBtn")}
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div>
                <p className="text-[11.5px] font-medium text-fg">{t("settings.deleteAccount")}</p>
                <p className="text-[10px] text-muted">{t("profile.deleteAccountBody")}</p>
              </div>
              <Button asChild size="sm" variant="ghost" className="text-[#FF9BB1] hover:bg-[#FF7296]/10">
                <Link href="/profile">{t("common.open")}</Link>
              </Button>
            </div>
          </div>
        </SectionCard>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title={t("settings.resetConfirm")}
        description={t("settings.resetConfirmBody")}
        confirmLabel={t("settings.resetBtn")}
        loading={resetting}
        onConfirm={resetWorkspace}
      />
    </div>
  );
}
