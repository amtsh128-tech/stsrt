"use client";

import { useMemo, useState } from "react";
import {
  CalendarRange,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Printer,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { PriorityPill, StatusPill } from "@/components/tasks/task-meta";
import { completionStats } from "@/lib/metrics";
import {
  addDays,
  cn,
  downloadFile,
  formatDate,
  formatNumber,
  formatPercent,
  toISODate,
} from "@/lib/utils";
import type { Task } from "@/lib/types";

type ReportType = "performance" | "tasks" | "productivity";
type Preset = "7" | "30" | "90" | "year" | "custom";

function csvEscape(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function ReportsView() {
  const { t, locale } = useI18n();
  const { tasks, categories } = useWorkspace();

  const today = new Date();
  const [preset, setPreset] = useState<Preset>("30");
  const [from, setFrom] = useState(toISODate(addDays(today, -29)));
  const [to, setTo] = useState(toISODate(today));
  const [type, setType] = useState<ReportType>("performance");
  const [generatedAt, setGeneratedAt] = useState<Date>(new Date());

  const applyPreset = (next: Preset) => {
    setPreset(next);
    const now = new Date();
    if (next === "7") {
      setFrom(toISODate(addDays(now, -6)));
      setTo(toISODate(now));
    } else if (next === "30") {
      setFrom(toISODate(addDays(now, -29)));
      setTo(toISODate(now));
    } else if (next === "90") {
      setFrom(toISODate(addDays(now, -89)));
      setTo(toISODate(now));
    } else if (next === "year") {
      setFrom(toISODate(new Date(now.getFullYear(), 0, 1)));
      setTo(toISODate(now));
    }
    setGeneratedAt(new Date());
  };

  const invalid = !from || !to || new Date(from) > new Date(to);

  const filtered = useMemo(() => {
    if (invalid) return [] as Task[];
    const start = new Date(`${from}T00:00:00`).getTime();
    const end = new Date(`${to}T23:59:59`).getTime();
    const inRange = (value: string | null) => {
      if (!value) return false;
      const time = new Date(value).getTime();
      return time >= start && time <= end;
    };
    return tasks.filter(
      (task) => inRange(task.createdAt) || inRange(task.completedAt) || inRange(task.dueDate),
    );
  }, [tasks, from, to, invalid]);

  const stats = useMemo(() => completionStats(filtered), [filtered]);

  const weekly = useMemo(() => {
    if (invalid) return [];
    const start = new Date(`${from}T00:00:00`);
    const end = new Date(`${to}T23:59:59`);
    const buckets: Array<{ label: string; from: Date; to: Date; created: number; completed: number }> = [];
    let cursor = new Date(start);
    while (cursor <= end) {
      const bucketEnd = addDays(cursor, 6);
      const boundedEnd = bucketEnd > end ? end : bucketEnd;
      buckets.push({
        label: `${formatDate(cursor, locale, { month: "short", day: "numeric" })} – ${formatDate(boundedEnd, locale, { month: "short", day: "numeric" })}`,
        from: new Date(cursor),
        to: new Date(boundedEnd),
        created: filtered.filter((task) => {
          const time = new Date(task.createdAt).getTime();
          return time >= cursor.getTime() && time <= boundedEnd.getTime() + 86399000;
        }).length,
        completed: filtered.filter((task) => {
          if (!task.completedAt) return false;
          const time = new Date(task.completedAt).getTime();
          return time >= cursor.getTime() && time <= boundedEnd.getTime() + 86399000;
        }).length,
      });
      cursor = addDays(cursor, 7);
    }
    return buckets;
  }, [filtered, from, to, locale, invalid]);

  const generate = () => {
    if (invalid) {
      toast.error(t("reports.invalidRange"));
      return;
    }
    setGeneratedAt(new Date());
    toast.success(t("reports.generated"));
  };

  const exportCsv = () => {
    if (invalid) {
      toast.error(t("reports.invalidRange"));
      return;
    }
    const header = [
      t("reports.tableTask"),
      t("reports.tableProject"),
      t("reports.tableStatus"),
      t("reports.tablePriority"),
      t("reports.tableDue"),
      t("reports.tableCompleted"),
      "Tags",
      "Subtasks",
    ];
    const rows = filtered.map((task) => [
      task.title,
      categories.find((category) => category.id === task.categoryId)?.name ?? "",
      task.status,
      task.priority,
      task.dueDate ? toISODate(new Date(task.dueDate)) : "",
      task.completedAt ? toISODate(new Date(task.completedAt)) : "",
      task.tags.join(" "),
      `${task.subtasks.filter((item) => item.completed).length}/${task.subtasks.length}`,
    ]);
    const summary = [
      [],
      [t("reports.summary")],
      [t("reports.period"), `${from} → ${to}`],
      [t("reports.tasksInRange"), filtered.length],
      [t("reports.completedInRange"), stats.completed],
      [t("reports.completionRate"), `${Math.round(stats.completionRate * 100)}%`],
      [t("reports.avgDuration"), `${stats.avgCycleDays.toFixed(1)} ${t("reports.days")}`],
      [t("reports.generatedOn", { date: generatedAt.toLocaleString() })],
    ];
    const csv = [header, ...rows, ...summary].map((row) => row.map(csvEscape).join(",")).join("\n");
    downloadFile(`taskflow-report-${from}-to-${to}.csv`, csv, "text/csv");
    toast.success(t("reports.exported"));
  };

  const exportPdf = () => {
    if (invalid) {
      toast.error(t("reports.invalidRange"));
      return;
    }
    toast.info(t("reports.pdfHint"));
    window.setTimeout(() => window.print(), 350);
  };

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("reports.title")}
        subtitle={t("reports.subtitle")}
        className="print:hidden"
        actions={
          <>
            <Button variant="secondary" size="md" onClick={exportCsv}>
              <FileSpreadsheet className="h-4 w-4" />
              {t("reports.exportCsv")}
            </Button>
            <Button size="md" onClick={exportPdf}>
              <Printer className="h-4 w-4" />
              {t("reports.exportPdf")}
            </Button>
          </>
        }
      />

      <Card className="p-4 print:hidden">
        <div className="grid gap-3 md:grid-cols-[1.1fr_1fr_1fr_1fr_auto] md:items-end">
          <div className="space-y-1.5">
            <Label>{t("reports.reportType")}</Label>
            <Select value={type} onValueChange={(value) => setType(value as ReportType)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="performance">{t("reports.typePerformance")}</SelectItem>
                <SelectItem value="tasks">{t("reports.typeTasks")}</SelectItem>
                <SelectItem value="productivity">{t("reports.typeProductivity")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>{t("reports.preset")}</Label>
            <Select value={preset} onValueChange={(value) => applyPreset(value as Preset)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">{t("reports.last7")}</SelectItem>
                <SelectItem value="30">{t("reports.last30")}</SelectItem>
                <SelectItem value="90">{t("reports.last90")}</SelectItem>
                <SelectItem value="year">{t("reports.thisYear")}</SelectItem>
                <SelectItem value="custom">{t("reports.custom")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="report-from">{t("reports.from")}</Label>
            <Input
              id="report-from"
              type="date"
              value={from}
              max={to}
              onChange={(event) => {
                setFrom(event.target.value);
                setPreset("custom");
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="report-to">{t("reports.to")}</Label>
            <Input
              id="report-to"
              type="date"
              value={to}
              min={from}
              onChange={(event) => {
                setTo(event.target.value);
                setPreset("custom");
              }}
            />
          </div>

          <Button size="md" className="h-10" onClick={generate} disabled={invalid}>
            <Filter className="h-4 w-4" />
            {t("reports.generate")}
          </Button>
        </div>

        {invalid && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#FF9BB1]">
            <TriangleAlert className="h-3.5 w-3.5" />
            {t("reports.invalidRange")}
          </p>
        )}
      </Card>

      <div className="print-area space-y-4">
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[linear-gradient(140deg,#8B7BFF,#2FC8DC)] text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <p className="text-[13px] font-bold tracking-tight text-fg">
                  TaskFlow · {t(`reports.type${type === "performance" ? "Performance" : type === "tasks" ? "Tasks" : "Productivity"}` as never)}
                </p>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                {t("reports.period")}: {from} → {to} · {t("reports.generatedOn", { date: generatedAt.toLocaleString() })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-muted">{t("reports.summary")}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { label: t("reports.tasksInRange"), value: formatNumber(filtered.length, locale) },
              { label: t("reports.completedInRange"), value: formatNumber(stats.completed, locale) },
              { label: t("reports.completionRate"), value: formatPercent(stats.completionRate, locale) },
              {
                label: t("reports.avgDuration"),
                value: `${formatNumber(stats.avgCycleDays, locale, { maximumFractionDigits: 1 })} ${t("reports.days")}`,
              },
            ].map((metric) => (
              <div key={metric.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
                <p className="text-[9.5px] uppercase tracking-wider text-muted">{metric.label}</p>
                <p className="tabular mt-1 text-[20px] font-bold leading-none text-fg">{metric.value}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
            <div>
              <h2 className="text-[13px] font-semibold text-fg">{t("reports.weeklyBreakdown")}</h2>
              <p className="mt-0.5 text-[10.5px] text-muted">{t("reports.previewSub")}</p>
            </div>
            <CalendarRange className="h-4 w-4 text-muted" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-start">
              <thead>
                <tr className="border-b border-white/[0.06] text-[9.5px] uppercase tracking-wider text-muted">
                  <th className="px-4 py-2 text-start font-semibold">{t("reports.week")}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t("reports.created")}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t("reports.completed")}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t("reports.rate")}</th>
                </tr>
              </thead>
              <tbody>
                {weekly.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[11px] text-muted">
                      {t("reports.empty")}
                    </td>
                  </tr>
                ) : (
                  weekly.map((week) => {
                    const rate = week.created ? Math.round((week.completed / week.created) * 100) : 0;
                    return (
                      <tr key={week.label} className="border-b border-white/[0.04] text-[11.5px]">
                        <td className="px-4 py-2 text-fg/85">{week.label}</td>
                        <td className="tabular px-4 py-2 text-muted">{week.created}</td>
                        <td className="tabular px-4 py-2 text-muted">{week.completed}</td>
                        <td className="px-4 py-2">
                          <span className="flex items-center gap-2">
                            <span className="h-1 w-16 overflow-hidden rounded-full bg-white/10">
                              <span
                                className="block h-full rounded-full bg-[linear-gradient(90deg,#8075FF,#65E6B4)]"
                                style={{ width: `${Math.min(100, rate)}%` }}
                              />
                            </span>
                            <span className="tabular text-[10.5px] text-muted">{rate}%</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
            <h2 className="text-[13px] font-semibold text-fg">{t("reports.typeTasks")}</h2>
            <span className="tabular text-[10.5px] text-muted">
              {formatNumber(filtered.length, locale)} {t("reports.total")}
            </span>
          </div>
          <div className="max-h-[420px] overflow-auto">
            <table className="w-full min-w-[720px]">
              <thead className="sticky top-0 bg-[hsl(var(--surface))]">
                <tr className="border-b border-white/[0.06] text-[9.5px] uppercase tracking-wider text-muted">
                  <th className="px-4 py-2 text-start font-semibold">{t("reports.tableTask")}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t("reports.tableProject")}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t("reports.tableStatus")}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t("reports.tablePriority")}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t("reports.tableDue")}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t("reports.tableCompleted")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center">
                      <p className="text-[12px] font-medium text-fg">{t("reports.empty")}</p>
                      <p className="mt-1 text-[10.5px] text-muted">{t("reports.emptyBody")}</p>
                    </td>
                  </tr>
                ) : (
                  filtered.slice(0, 60).map((task) => (
                    <tr
                      key={task.id}
                      className={cn(
                        "border-b border-white/[0.04] text-[11.5px] transition hover:bg-white/[0.03]",
                        task.archived && "opacity-60",
                      )}
                    >
                      <td className="max-w-[260px] truncate px-4 py-2 font-medium text-fg/90">{task.title}</td>
                      <td className="px-3 py-2 text-muted">
                        {categories.find((category) => category.id === task.categoryId)?.name ?? "—"}
                      </td>
                      <td className="px-3 py-2">
                        <StatusPill status={task.status} />
                      </td>
                      <td className="px-3 py-2">
                        <PriorityPill priority={task.priority} />
                      </td>
                      <td className="tabular px-3 py-2 text-muted">
                        {task.dueDate ? formatDate(task.dueDate, locale, { month: "short", day: "numeric" }) : "—"}
                      </td>
                      <td className="tabular px-4 py-2 text-muted">
                        {task.completedAt
                          ? formatDate(task.completedAt, locale, { month: "short", day: "numeric" })
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <FileText className="h-3.5 w-3.5" />
            {t("reports.export")}: CSV · PDF
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" />
              {t("reports.exportCsv")}
            </Button>
            <Button size="sm" onClick={exportPdf}>
              <Printer className="h-3.5 w-3.5" />
              {t("reports.exportPdf")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
