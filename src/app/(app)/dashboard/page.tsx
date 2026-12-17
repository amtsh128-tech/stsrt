"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ListTodo, Loader2, TimerReset, TriangleAlert } from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useI18n } from "@/components/providers/i18n-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ActivityChart } from "@/components/charts/activity-chart";
import {
  ActivityFeed,
  Deadlines,
  FocusList,
  GoalCard,
  OverdueBanner,
  StatCard,
  StatusBreakdown,
  TeamOverview,
} from "@/components/dashboard/widgets";
import {
  dailySeries,
  focusScore,
  taskCounts,
} from "@/lib/metrics";
import { formatDate, formatNumber } from "@/lib/utils";

function streakOf(completedAtList: (string | null)[]) {
  const days = new Set(
    completedAtList.filter((value): value is string => Boolean(value)).map((value) => value.slice(0, 10)),
  );
  let streak = 0;
  const cursor = new Date();
  for (let index = 0; index < 365; index += 1) {
    const key = cursor.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (index === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export default function DashboardPage() {
  const { tasks, activities, team, isLoading } = useWorkspace();
  const { user } = useAuth();
  const { t, locale } = useI18n();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const counts = useMemo(() => taskCounts(tasks), [tasks]);
  const series = useMemo(() => dailySeries(tasks, locale, 7), [tasks, locale]);
  const score = useMemo(() => focusScore(tasks, counts.overdue), [tasks, counts.overdue]);
  const streak = useMemo(() => streakOf(tasks.map((task) => task.completedAt)), [tasks]);

  const hour = mounted ? new Date().getHours() : 9;
  const greeting =
    hour < 12
      ? t("dashboard.greetingMorning")
      : hour < 18
        ? t("dashboard.greetingAfternoon")
        : t("dashboard.greetingEvening");

  const firstName = user.name.split(" ")[0];
  const greetingSub =
    counts.active > 0
      ? t("dashboard.greetingSub", { count: counts.active, due: counts.dueToday })
      : t("dashboard.greetingSubEmpty");

  const sparkCompleted = series.map((point) => Math.min(100, point.completed * 22 + 14));
  const sparkTotal = series.map((point) => Math.min(100, point.created * 18 + 20));
  const lastWeekSeries = useMemo(() => dailySeries(tasks, locale, 14).slice(0, 7), [tasks, locale]);
  const completedThisWeek = series.reduce((sum, point) => sum + point.completed, 0);
  const completedLastWeek = lastWeekSeries.reduce((sum, point) => sum + point.completed, 0);
  const weekDelta = completedLastWeek
    ? Math.round(((completedThisWeek - completedLastWeek) / completedLastWeek) * 100)
    : completedThisWeek > 0
      ? 100
      : 0;

  const weeklyGoal = 24;
  const goalProgress = Math.min(100, Math.round((completedThisWeek / weeklyGoal) * 100));

  if (isLoading && tasks.length === 0) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex flex-col items-center gap-3 text-muted">
          <Loader2 className="h-6 w-6 animate-spin text-[#8075FF]" />
          <p className="text-[12px]">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted">
              {formatDate(new Date(), locale, { weekday: "long", day: "numeric", month: "long" })}
            </span>
            {counts.overdue === 0 ? (
              <span className="flex items-center gap-1 rounded-full border border-[#65E6B4]/25 bg-[#65E6B4]/10 px-2.5 py-1 text-[10px] font-medium text-[#8AEDC7]">
                <CheckCircle2 className="h-2.5 w-2.5" />
                {t("dashboard.allClear")}
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full border border-[#FF7296]/25 bg-[#FF7296]/10 px-2.5 py-1 text-[10px] font-medium text-[#FF9BB1]">
                <TriangleAlert className="h-2.5 w-2.5" />
                {t("dashboard.needsAttention")}
              </span>
            )}
          </div>
          <h1 className="mt-2.5 text-[26px] font-bold leading-tight tracking-[-0.035em] text-fg sm:text-[32px]">
            {greeting}{locale === "fa" ? "، " : ", "}
            <span className="text-gradient">{firstName}</span>
          </h1>
          <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-muted">{greetingSub}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="secondary" size="md">
            <Link href="/analytics">
              <TimerReset className="h-4 w-4" />
              {t("nav.analytics")}
            </Link>
          </Button>
          <Button asChild size="md">
            <Link href="/tasks?compose=1">
              <ListTodo className="h-4 w-4" />
              {t("tasks.new")}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        </div>
      </div>

      <OverdueBanner tasks={tasks} />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label={t("dashboard.totalTasks")}
          value={formatNumber(counts.total, locale)}
          delta={{ value: t("dashboard.thisWeek"), positive: true }}
          tone="#8075FF"
          icon={ListTodo}
          spark={sparkTotal}
          href="/tasks"
        />
        <StatCard
          label={t("dashboard.completed")}
          value={formatNumber(counts.completed, locale)}
          delta={{ value: `${weekDelta >= 0 ? "+" : ""}${formatNumber(weekDelta, locale)}% ${t("dashboard.vsLastWeek")}`, positive: weekDelta >= 0 }}
          tone="#65E6B4"
          icon={CheckCircle2}
          spark={sparkCompleted}
          href="/tasks?status=COMPLETED"
        />
        <StatCard
          label={t("dashboard.inProgress")}
          value={formatNumber(counts.inProgress + counts.review, locale)}
          delta={{ value: t("dashboard.statusBreakdownSub"), positive: true }}
          tone="#35D6E8"
          icon={Loader2}
          spark={sparkCompleted.map((value) => Math.max(12, value - 14))}
          href="/board"
        />
        <StatCard
          label={t("dashboard.overdue")}
          value={formatNumber(counts.overdue, locale)}
          delta={{ value: counts.overdue === 0 ? t("dashboard.onTrack") : t("dashboard.needsAttention"), positive: counts.overdue === 0 }}
          tone="#FF7296"
          icon={TriangleAlert}
          spark={sparkTotal.map((value) => Math.max(10, 100 - value))}
          href="/tasks?filter=overdue"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-3 xl:grid-cols-12">
        <Card className="xl:col-span-8 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-semibold text-fg">{t("dashboard.weeklyActivity")}</h2>
              <p className="mt-0.5 text-[11px] text-muted">{t("dashboard.weeklyActivitySub")}</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8075FF]" />
                {t("dashboard.created")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4]" />
                {t("dashboard.finished")}
              </span>
            </div>
          </div>
          <div className="mt-4">
            <ActivityChart
              data={series}
              height={228}
              labels={{ created: t("dashboard.created"), completed: t("dashboard.finished") }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.07] pt-3">
            <div>
              <p className="text-[9.5px] uppercase tracking-wider text-muted">{t("dashboard.completed")}</p>
              <p className="tabular text-[16px] font-bold text-fg">
                {formatNumber(completedThisWeek, locale)}
                <span className="ms-1.5 text-[10px] font-medium text-[#8AEDC7]">
                  {weekDelta >= 0 ? "+" : ""}
                  {formatNumber(weekDelta, locale)}%
                </span>
              </p>
            </div>
            <div>
              <p className="text-[9.5px] uppercase tracking-wider text-muted">{t("dashboard.goal")}</p>
              <p className="tabular text-[16px] font-bold text-fg">
                {formatNumber(goalProgress, locale)}%
              </p>
            </div>
            <div className="ms-auto">
              <Button asChild variant="ghost" size="sm" className="h-7 text-[11px]">
                <Link href="/analytics">
                  {t("common.learnMore")}
                  <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                </Link>
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid gap-3 xl:col-span-4">
          <GoalCard completed={completedThisWeek} total={weeklyGoal} streak={streak} score={score} />
          <StatusBreakdown tasks={tasks} />
        </div>
      </div>

      {/* Lists */}
      <div className="grid gap-3 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <FocusList />
        </div>
        <div className="xl:col-span-4">
          <Deadlines />
        </div>
        <div className="xl:col-span-3">
          <TeamOverview team={team} tasks={tasks} />
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ActivityFeed activities={activities} />
        </div>
        <Card className="flex flex-col justify-between xl:col-span-4 p-5">
          <div>
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#8075FF]/25 bg-[#8075FF]/12 text-[#C9C3FF]">
              <TimerReset className="h-4 w-4" />
            </span>
            <h2 className="mt-3 text-[14px] font-semibold text-fg">{t("dashboard.productivity")}</h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              {weekDelta >= 0 ? t("dashboard.momentum") : t("dashboard.behind")}
            </p>
          </div>
          <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
            <div className="flex items-center justify-between text-[10.5px] text-muted">
              <span>{t("dashboard.focusScore")}</span>
              <span className="tabular font-semibold text-fg">{formatNumber(score, locale)}/100</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#8075FF,#35D6E8,#65E6B4)] transition-[width] duration-700"
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
