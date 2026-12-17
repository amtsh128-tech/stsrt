"use client";

import {
  BarChart3,
  CalendarDays,
  Check,
  Columns3,
  LayoutDashboard,
  ListTodo,
  MoreHorizontal,
  NotebookPen,
  Plus,
  Search,
} from "lucide-react";
import { ActivityChart } from "@/components/charts/activity-chart";
import { StatusDonut } from "@/components/charts/status-donut";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

const activity = [
  { label: "Mon", created: 6, completed: 4 },
  { label: "Tue", created: 9, completed: 7 },
  { label: "Wed", created: 5, completed: 8 },
  { label: "Thu", created: 11, completed: 9 },
  { label: "Fri", created: 8, completed: 12 },
  { label: "Sat", created: 3, completed: 5 },
  { label: "Sun", created: 4, completed: 6 },
];

const tasks = [
  { title: "Ship aurora design tokens v2", tag: "Design System", tone: "#A78BFA", done: false },
  { title: "Finalise Q1 performance narrative", tag: "Aurora Launch", tone: "#FF7296", done: false },
  { title: "QA mobile navigation drawer", tag: "Mobile App", tone: "#35D6E8", done: true },
  { title: "Polish kanban drag preview", tag: "Design System", tone: "#A78BFA", done: true },
];

export function ProductPreview({ className }: { className?: string }) {
  const { t } = useI18n();

  return (
    <div className={cn("relative", className)}>
      <div className="pointer-events-none absolute -inset-x-10 -bottom-10 -top-6 -z-10 rounded-[44px] bg-[radial-gradient(60%_60%_at_50%_40%,rgba(99,91,255,0.35),transparent_72%)] blur-2xl" />
      <div className="overflow-hidden rounded-[26px] border border-white/12 glass-strong shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
        {/* window chrome */}
        <div className="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.03] px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF7296]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F5B85C]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#65E6B4]/80" />
          </div>
          <div className="mx-auto flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.04] px-3 py-1 text-[9.5px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4]" />
            app.taskflow.io/dashboard
          </div>
          <div className="hidden gap-1 sm:flex">
            <span className="h-1 w-4 rounded-full bg-white/10" />
            <span className="h-1 w-4 rounded-full bg-white/10" />
          </div>
        </div>

        <div className="flex">
          {/* mini sidebar */}
          <aside className="hidden w-[166px] shrink-0 flex-col gap-1 border-e border-white/[0.06] bg-white/[0.02] p-3 sm:flex">
            <div className="mb-3 flex items-center gap-2 px-1">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-[linear-gradient(140deg,#8B7BFF,#2FC8DC)]">
                <span className="h-2 w-2 rounded-[2px] bg-white" />
              </span>
              <span className="text-[11px] font-bold tracking-tight text-fg">
                Task<span className="text-[#A78BFA]">Flow</span>
              </span>
            </div>
            <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.04] px-2 py-1.5">
              <span className="grid h-5 w-5 place-items-center rounded-md bg-[#8075FF] text-[8px] font-bold text-white">
                A
              </span>
              <span className="flex-1 text-[9px] font-medium text-fg">Aria&apos;s Studio</span>
              <span className="text-[8px] text-muted">▾</span>
            </div>
            {[
              { icon: LayoutDashboard, label: t("nav.dashboard"), active: true },
              { icon: ListTodo, label: t("nav.tasks") },
              { icon: CalendarDays, label: t("nav.calendar") },
              { icon: Columns3, label: t("nav.board") },
              { icon: BarChart3, label: t("nav.analytics") },
              { icon: NotebookPen, label: t("nav.notes") },
            ].map((item) => (
              <div
                key={item.label}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] font-medium",
                  item.active
                    ? "bg-[linear-gradient(100deg,rgba(99,91,255,0.95),rgba(53,214,232,0.4))] text-white shadow-[0_8px_18px_-10px_rgba(99,91,255,0.9)]"
                    : "text-muted",
                )}
              >
                <item.icon className="h-3 w-3" />
                {item.label}
              </div>
            ))}
            <div className="mt-auto rounded-lg border border-[#8075FF]/25 bg-[#8075FF]/10 p-2">
              <p className="text-[8.5px] font-semibold text-[#C9C3FF]">{t("nav.upgrade")}</p>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-1/2 rounded-full bg-[linear-gradient(90deg,#8075FF,#35D6E8)]" />
              </div>
            </div>
          </aside>

          {/* main */}
          <div className="min-w-0 flex-1 p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <div>
                <p className="text-[13px] font-bold tracking-tight text-fg">{t("dashboard.greetingMorning")}, Aria</p>
                <p className="text-[9.5px] text-muted">{t("dashboard.welcome")}</p>
              </div>
              <div className="ms-auto flex items-center gap-1.5">
                <span className="hidden h-6 w-32 items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.04] px-2 text-[8.5px] text-muted md:flex">
                  <Search className="h-2.5 w-2.5" />
                  {t("common.search")}…
                  <span className="ms-auto rounded border border-white/10 px-1 text-[7.5px]">⌘K</span>
                </span>
                <span className="grid h-6 w-6 place-items-center rounded-md bg-[linear-gradient(120deg,#635BFF,#7C6BFF)] text-white">
                  <Plus className="h-3 w-3" />
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {[
                { label: t("dashboard.totalTasks"), value: "38", tone: "#8075FF" },
                { label: t("dashboard.completed"), value: "24", tone: "#65E6B4" },
                { label: t("dashboard.inProgress"), value: "9", tone: "#35D6E8" },
                { label: t("dashboard.overdue"), value: "3", tone: "#FF7296" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-white/[0.07] bg-white/[0.035] p-2"
                >
                  <p className="truncate text-[7.5px] font-medium uppercase tracking-wider text-muted">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 flex items-baseline gap-1">
                    <span className="tabular text-[15px] font-bold leading-none text-fg">{stat.value}</span>
                    <span className="text-[7px] font-semibold" style={{ color: stat.tone }}>
                      +12%
                    </span>
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-2 grid gap-2 md:grid-cols-[1.6fr_1fr]">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[9.5px] font-semibold text-fg">{t("dashboard.weeklyActivity")}</p>
                  <div className="flex gap-2 text-[7.5px] text-muted">
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#8075FF]" /> {t("dashboard.created")}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#65E6B4]" /> {t("dashboard.finished")}
                    </span>
                  </div>
                </div>
                <div className="-mb-1 -ms-2 mt-1">
                  <ActivityChart
                    data={activity}
                    height={110}
                    labels={{ created: t("dashboard.created"), completed: t("dashboard.finished") }}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] p-2">
                <p className="self-start text-[9.5px] font-semibold text-fg">{t("dashboard.statusBreakdown")}</p>
                <StatusDonut
                  size={92}
                  total={38}
                  centerLabel=""
                  data={[
                    { name: "To do", value: 12, color: "#8B90A8" },
                    { name: "In progress", value: 9, color: "#35D6E8" },
                    { name: "Review", value: 5, color: "#F5B85C" },
                    { name: "Completed", value: 24, color: "#65E6B4" },
                  ]}
                />
              </div>
            </div>

            <div className="mt-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[9.5px] font-semibold text-fg">{t("dashboard.upNext")}</p>
                <MoreHorizontal className="h-3 w-3 text-muted" />
              </div>
              <div className="mt-1.5 space-y-1">
                {tasks.map((task) => (
                  <div key={task.title} className="flex items-center gap-2 rounded-md px-1 py-1">
                    <span
                      className={cn(
                        "grid h-3 w-3 shrink-0 place-items-center rounded-[3px] border",
                        task.done
                          ? "border-transparent bg-[#65E6B4] text-[#0E2A22]"
                          : "border-white/25",
                      )}
                    >
                      {task.done && <Check className="h-2 w-2" strokeWidth={4} />}
                    </span>
                    <span
                      className={cn(
                        "flex-1 truncate text-[9px]",
                        task.done ? "text-muted line-through" : "text-fg/90",
                      )}
                    >
                      {task.title}
                    </span>
                    <span
                      className="hidden rounded-full px-1.5 py-0.5 text-[7px] font-medium sm:block"
                      style={{ background: `${task.tone}20`, color: task.tone }}
                    >
                      {task.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
