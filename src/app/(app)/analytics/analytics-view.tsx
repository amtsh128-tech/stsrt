"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Clock,
  Gauge,
  Lightbulb,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActivityChart } from "@/components/charts/activity-chart";
import { PriorityBars } from "@/components/charts/trend-chart";
import { StatusDonut } from "@/components/charts/status-donut";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import {
  completionStats,
  dailySeries,
  focusScore,
  heatmapData,
  peakWeekday,
  priorityDistribution,
  statusDistribution,
  taskCounts,
} from "@/lib/metrics";
import { PRIORITY_META, STATUS_META } from "@/lib/types";
import { cn, formatDate, formatNumber, formatPercent } from "@/lib/utils";
import { priorityLabelKey, statusLabelKey } from "@/lib/metrics";

type Range = 7 | 30 | 90;

export function AnalyticsView() {
  const { t, locale } = useI18n();
  const { tasks, categories, isLoading } = useWorkspace();
  const [range, setRange] = useState<Range>(30);

  const counts = useMemo(() => taskCounts(tasks), [tasks]);
  const stats = useMemo(() => completionStats(tasks), [tasks]);
  const score = useMemo(() => focusScore(tasks, counts.overdue), [tasks, counts.overdue]);
  const series = useMemo(() => dailySeries(tasks, locale, range), [tasks, locale, range]);
  const prevSeries = useMemo(() => dailySeries(tasks, locale, range * 2).slice(0, range), [tasks, locale, range]);
  const statuses = useMemo(() => statusDistribution(tasks), [tasks]);
  const priorities = useMemo(() => priorityDistribution(tasks), [tasks]);
  const peak = useMemo(() => peakWeekday(tasks, locale), [tasks, locale]);
  const heatmap = useMemo(() => heatmapData(tasks, 12), [tasks]);

  const completed = series.reduce((sum, point) => sum + point.completed, 0);
  const created = series.reduce((sum, point) => sum + point.created, 0);
  const prevCompleted = prevSeries.reduce((sum, point) => sum + point.completed, 0);
  const delta = prevCompleted ? Math.round(((completed - prevCompleted) / prevCompleted) * 100) : completed > 0 ? 100 : 0;

  const bottlenecks = tasks.filter((task) => {
    if (task.status !== "REVIEW" || !task.updatedAt) return false;
    return (Date.now() - new Date(task.updatedAt).getTime()) / 86400000 > 3;
  }).length;

  const projectPerformance = useMemo(
    () =>
      categories
        .map((category) => {
          const projectTasks = tasks.filter((task) => task.categoryId === category.id && !task.archived);
          const done = projectTasks.filter((task) => task.status === "COMPLETED").length;
          return {
            ...category,
            total: projectTasks.length,
            done,
            rate: projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0,
          };
        })
        .sort((a, b) => b.rate - a.rate),
    [categories, tasks],
  );

  const kpis = [
    {
      label: t("analytics.completionRate"),
      value: formatPercent(stats.completionRate, locale),
      hint: `${formatNumber(stats.completed, locale)} / ${formatNumber(stats.total, locale)}`,
      icon: Target,
      tone: "#65E6B4",
    },
    {
      label: t("analytics.avgTime"),
      value: `${formatNumber(stats.avgCycleDays, locale, { maximumFractionDigits: 1 })} ${t("reports.days")}`,
      hint: t("analytics.thisPeriod"),
      icon: Clock,
      tone: "#35D6E8",
    },
    {
      label: t("analytics.focusScore"),
      value: `${score}`,
      hint: t("analytics.points"),
      icon: Gauge,
      tone: "#8075FF",
    },
    {
      label: t("analytics.throughput"),
      value: formatNumber(completed, locale),
      hint: t("analytics.averagePerDay", {
        count: formatNumber(series.length ? completed / series.length : 0, locale, { maximumFractionDigits: 1 }),
      }),
      icon: TrendingUp,
      tone: "#F5B85C",
    },
  ];

  const insights = [
    {
      title: t("analytics.insightBest"),
      body: t("analytics.insightBestBody", { day: peak.label }),
      icon: Award,
      tone: "#F5B85C",
    },
    bottlenecks > 0
      ? {
          title: t("analytics.insightBottleneck"),
          body: t("analytics.insightBottleneckBody", { count: bottlenecks }),
          icon: TriangleAlert,
          tone: "#FF7296",
        }
      : {
          title: t("analytics.insightHealthy"),
          body: t("analytics.insightHealthyBody", {
            count: formatNumber(completed, locale),
            delta: `${delta >= 0 ? "+" : ""}${formatNumber(delta, locale)}%`,
          }),
          icon: TrendingUp,
          tone: "#65E6B4",
        },
    counts.overdue > 0
      ? {
          title: t("analytics.insightOverdue"),
          body: t("analytics.insightOverdueBody", {
            count: counts.overdue,
            points: Math.min(99, counts.overdue * 4),
          }),
          icon: Clock,
          tone: "#FF7296",
        }
      : {
          title: t("analytics.insightOnTime"),
          body: t("analytics.insightOnTimeBody", { rate: formatPercent(stats.onTimeRate, locale) }),
          icon: Sparkles,
          tone: "#35D6E8",
        },
  ];

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("analytics.title")}
        subtitle={t("analytics.subtitle")}
        actions={
          <>
            <Tabs value={String(range)} onValueChange={(value) => setRange(Number(value) as Range)}>
              <TabsList>
                <TabsTrigger value="7">{t("analytics.range7")}</TabsTrigger>
                <TabsTrigger value="30">{t("analytics.range30")}</TabsTrigger>
                <TabsTrigger value="90">{t("analytics.range90")}</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button asChild size="md">
              <Link href="/reports">
                <BarChart3 className="h-4 w-4" />
                {t("analytics.exportCta")}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{kpi.label}</p>
                <p className="tabular mt-2 text-[26px] font-bold leading-none tracking-[-0.03em] text-fg">
                  {kpi.value}
                </p>
                <p className="mt-1.5 text-[10px] text-muted/80">{kpi.hint}</p>
              </div>
              <span
                className="grid h-8 w-8 place-items-center rounded-lg border"
                style={{ background: `${kpi.tone}18`, borderColor: `${kpi.tone}30`, color: kpi.tone }}
              >
                <kpi.icon className="h-3.5 w-3.5" />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-12">
        <Card className="xl:col-span-8 p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-semibold text-fg">{t("analytics.completedVsCreated")}</h2>
              <p className="mt-0.5 text-[11px] text-muted">{t("analytics.completedVsCreatedSub")}</p>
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
          <div className="mt-3">
            <ActivityChart
              data={series}
              height={248}
              labels={{ created: t("dashboard.created"), completed: t("dashboard.finished") }}
            />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-3">
            <div>
              <p className="text-[9.5px] uppercase tracking-wider text-muted">{t("analytics.tasksCompleted")}</p>
              <p className="tabular mt-0.5 flex items-baseline gap-1.5 text-[18px] font-bold text-fg">
                {formatNumber(completed, locale)}
                <span className={cn("flex items-center text-[9.5px]", delta >= 0 ? "text-[#8AEDC7]" : "text-[#FF9BB1]")}>
                  {delta >= 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                  {formatNumber(Math.abs(delta), locale)}%
                </span>
              </p>
            </div>
            <div>
              <p className="text-[9.5px] uppercase tracking-wider text-muted">{t("analytics.tasksCreated")}</p>
              <p className="tabular mt-0.5 text-[18px] font-bold text-fg">{formatNumber(created, locale)}</p>
            </div>
            <div>
              <p className="text-[9.5px] uppercase tracking-wider text-muted">{t("dashboard.thisWeek")}</p>
              <p className="tabular mt-0.5 text-[18px] font-bold text-fg">
                {formatNumber(series.slice(-7).reduce((sum, point) => sum + point.completed, 0), locale)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-4 p-5">
          <h2 className="text-[14px] font-semibold text-fg">{t("analytics.statusDistribution")}</h2>
          <p className="mt-0.5 text-[11px] text-muted">{t("analytics.statusSub")}</p>
          <div className="mt-2 flex justify-center">
            <StatusDonut
              size={168}
              total={counts.total}
              centerLabel={t("tasks.title")}
              data={statuses.map((item) => ({
                name: t(statusLabelKey(item.status)),
                value: item.value,
                color: STATUS_META[item.status].dot,
              }))}
            />
          </div>
          <div className="mt-2 space-y-1.5">
            {statuses.map((item) => (
              <div key={item.status} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[item.status].dot }} />
                <span className="flex-1 text-[10.5px] text-muted">{t(statusLabelKey(item.status))}</span>
                <span className="tabular text-[10.5px] font-semibold text-fg">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-3 xl:grid-cols-12">
        <Card className="xl:col-span-7 p-5">
          <h2 className="text-[14px] font-semibold text-fg">{t("analytics.projectPerformance")}</h2>
          <p className="mt-0.5 text-[11px] text-muted">{t("analytics.projectSub")}</p>
          <div className="mt-4 space-y-3">
            {projectPerformance.length === 0 && (
              <p className="py-8 text-center text-[11px] text-muted">{t("analytics.notEnoughData")}</p>
            )}
            {projectPerformance.map((project) => (
              <div key={project.id}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-medium text-fg/90">
                    <span className="h-2 w-2 rounded-full" style={{ background: project.color }} />
                    {project.name}
                  </span>
                  <span className="tabular text-muted">
                    {project.done}/{project.total} · {project.rate}%
                  </span>
                </div>
                <div className="mt-1.5">
                  <Progress
                    value={project.rate}
                    gradient={`linear-gradient(90deg, ${project.color}, ${project.color}55)`}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-5 p-5">
          <h2 className="text-[14px] font-semibold text-fg">{t("analytics.priorityMix")}</h2>
          <p className="mt-0.5 text-[11px] text-muted">{t("analytics.prioritySub")}</p>
          <div className="mt-3 -ms-3">
            <PriorityBars
              height={200}
              data={priorities.map((item) => ({
                label: t(priorityLabelKey(item.priority)),
                value: item.value,
                color: PRIORITY_META[item.priority].color,
              }))}
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-3 xl:grid-cols-12">
        <Card className="xl:col-span-7 p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-fg">{t("analytics.heatmap")}</h2>
              <p className="mt-0.5 text-[11px] text-muted">{t("analytics.heatmapSub")}</p>
            </div>
            <div className="flex items-center gap-1 text-[9px] text-muted">
              {t("analytics.less")}
              {[0, 1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className="h-2.5 w-2.5 rounded-[2px]"
                  style={{
                    background:
                      level === 0 ? "rgba(255,255,255,0.06)" : `rgba(101,230,180,${0.2 + level * 0.2})`,
                  }}
                />
              ))}
              {t("analytics.more")}
            </div>
          </div>
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            {Array.from({ length: heatmap.weeks }, (_, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {heatmap.cells
                  .slice(weekIndex * 7, weekIndex * 7 + 7)
                  .map((cell) => (
                    <span
                      key={cell.iso}
                      title={`${formatDate(cell.date, locale, { month: "short", day: "numeric" })} · ${cell.count}`}
                      className={cn("h-3 w-3 rounded-[3px] sm:h-3.5 sm:w-3.5", cell.future && "opacity-25")}
                      style={{
                        background:
                          cell.level === 0
                            ? "rgba(255,255,255,0.055)"
                            : `rgba(101,230,180,${0.18 + cell.level * 0.19})`,
                        boxShadow: cell.level === 4 ? "0 0 10px rgba(101,230,180,0.4)" : undefined,
                      }}
                    />
                  ))}
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-5 p-5">
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-fg">
            <Lightbulb className="h-4 w-4 text-[#F5B85C]" />
            {t("analytics.insights")}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">{t("analytics.insightsSub")}</p>
          <div className="mt-3 space-y-2">
            {insights.map((insight) => (
              <div
                key={insight.title}
                className="flex gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5"
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border"
                  style={{ background: `${insight.tone}16`, borderColor: `${insight.tone}30`, color: insight.tone }}
                >
                  <insight.icon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[11.5px] font-semibold text-fg">{insight.title}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{insight.body}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {!isLoading && tasks.length < 3 && (
        <Card className="flex flex-col items-center gap-2 p-8 text-center">
          <Sparkles className="h-5 w-5 text-[#C9C3FF]" />
          <p className="text-[13px] font-semibold text-fg">{t("analytics.notEnoughData")}</p>
          <p className="text-[11.5px] text-muted">{t("analytics.notEnoughDataBody")}</p>
          <Button asChild size="sm" className="mt-2">
            <Link href="/tasks?compose=1">
              {t("tasks.new")}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        </Card>
      )}
    </div>
  );
}
