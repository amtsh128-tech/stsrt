"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  Plus,
  Target,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { StatusPill, PriorityPill, DueLabel } from "@/components/tasks/task-meta";
import { cn, formatDate, formatNumber, formatRelativeTime } from "@/lib/utils";
import type { Activity, Task, TeamMember } from "@/lib/types";
import { isOverdue, todayTasks, upcomingTasks } from "@/lib/metrics";
import { STATUS_META, TASK_STATUSES } from "@/lib/types";

export function StatCard({
  label,
  value,
  delta,
  tone,
  icon: Icon,
  spark,
  href,
}: {
  label: string;
  value: string;
  delta?: { value: string; positive?: boolean };
  tone: string;
  icon: typeof ListTodo;
  spark?: number[];
  href?: string;
}) {
  const body = (
    <Card className="group relative overflow-hidden p-4 transition-all duration-500 hover:-translate-y-0.5 md:p-5">
      <div
        className="pointer-events-none absolute -end-8 -top-10 h-24 w-24 rounded-full opacity-60 blur-2xl transition-opacity group-hover:opacity-100"
        style={{ background: `${tone}33` }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            {label}
          </p>
          <p className="tabular mt-2 text-[28px] font-bold leading-none tracking-[-0.03em] text-fg">
            {value}
          </p>
          {delta && (
            <p
              className={cn(
                "mt-2 flex items-center gap-1 text-[10.5px] font-medium",
                delta.positive === false ? "text-[#FF9BB1]" : "text-[#8AEDC7]",
              )}
            >
              <TrendingUp className={cn("h-3 w-3", delta.positive === false && "rotate-180")} />
              {delta.value}
            </p>
          )}
        </div>
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
          style={{ background: `${tone}18`, borderColor: `${tone}30`, color: tone }}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      {spark && (
        <div className="relative mt-3 flex h-8 items-end gap-1">
          {spark.map((height, index) => (
            <span
              key={index}
              className="flex-1 rounded-[3px] transition-all duration-500 group-hover:opacity-100"
              style={{
                height: `${Math.max(12, height)}%`,
                background: `linear-gradient(180deg, ${tone}${index === spark.length - 1 ? "ee" : "77"}, ${tone}11)`,
              }}
            />
          ))}
        </div>
      )}
    </Card>
  );
  return href ? (
    <Link href={href} className="block rounded-4xl focus-ring">
      {body}
    </Link>
  ) : (
    body
  );
}

export function QuickAdd() {
  const { t } = useI18n();
  const { createTask } = useWorkspace();
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    setPending(true);
    const today = new Date();
    today.setHours(18, 0, 0, 0);
    await createTask({
      title: title.trim(),
      priority: "MEDIUM",
      status: "TODO",
      dueDate: today.toISOString(),
    });
    setTitle("");
    setPending(false);
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <div className="relative flex-1">
        <Plus className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={t("dashboard.quickAddPlaceholder")}
          aria-label={t("dashboard.quickAddPlaceholder")}
          className="field h-9 w-full rounded-xl ps-9 pe-3 text-[12.5px] text-fg placeholder:text-muted/70"
        />
      </div>
      <Button type="submit" size="sm" className="h-9 px-3" loading={pending} disabled={!title.trim()}>
        {t("dashboard.quickAddBtn")}
      </Button>
    </form>
  );
}

export function FocusList() {
  const { t, locale } = useI18n();
  const { tasks, updateTask } = useWorkspace();
  const focused = todayTasks(tasks).slice(0, 5);

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-fg">
            <Target className="h-4 w-4 text-[#8AEDC7]" />
            {t("dashboard.todayFocus")}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">
            {formatDate(new Date(), locale, { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <Link
          href="/tasks"
          className="flex items-center gap-1 text-[10.5px] font-medium text-[#C9C3FF] transition hover:text-white"
        >
          {t("common.viewAll")}
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 flex-1 space-y-1.5">
        {focused.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#65E6B4]/12 text-[#8AEDC7]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <p className="text-[12px] font-medium text-fg">{t("dashboard.noToday")}</p>
            <p className="text-[10.5px] text-muted">{t("dashboard.greetingSubEmpty")}</p>
          </div>
        ) : (
          focused.map((task) => (
            <div
              key={task.id}
              className="group flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 transition hover:border-white/10 hover:bg-white/[0.04]"
            >
              <button
                type="button"
                onClick={() => void updateTask(task.id, { status: "COMPLETED" })}
                aria-label={t("tasks.toggleStatus", { title: task.title })}
                className="grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border border-white/25 text-transparent transition hover:border-[#65E6B4] hover:text-[#65E6B4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/60"
              >
                <Check className="h-3 w-3" strokeWidth={3.5} />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-fg">{task.title}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <PriorityPill priority={task.priority} />
                  {task.dueDate && <DueLabel task={task} />}
                </div>
              </div>
              <StatusPill status={task.status} className="hidden sm:inline-flex" />
            </div>
          ))
        )}
      </div>

      <div className="mt-4 border-t border-white/[0.07] pt-3">
        <QuickAdd />
      </div>
    </Card>
  );
}

export function Deadlines() {
  const { t, locale } = useI18n();
  const { tasks } = useWorkspace();
  const upcoming = upcomingTasks(tasks, 7).slice(0, 5);

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-fg">
            <CalendarClock className="h-4 w-4 text-[#F9CE8E]" />
            {t("dashboard.upcoming")}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">{t("dashboard.upcomingSub")}</p>
        </div>
      </div>

      <div className="mt-4 flex-1 space-y-2">
        {upcoming.length === 0 ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-white/10 px-3 text-center">
            <CalendarClock className="h-5 w-5 text-muted/50" />
            <p className="text-[11.5px] font-medium text-fg">{t("dashboard.noDeadlines")}</p>
            <p className="text-[10px] text-muted">{t("dashboard.noDeadlinesBody")}</p>
          </div>
        ) : (
          upcoming.map((task) => {
            const overdue = isOverdue(task);
            return (
              <Link
                key={task.id}
                href={`/tasks?task=${task.id}`}
                className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5 transition hover:border-[#8075FF]/30 hover:bg-white/[0.05]"
              >
                <span
                  className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-[9px] font-bold uppercase"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    borderColor: "rgba(255,255,255,0.1)",
                    color: overdue ? "#FF9BB1" : undefined,
                  }}
                >
                  {formatDate(task.dueDate!, locale, { day: "numeric" })}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium text-fg">{task.title}</span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <DueLabel task={task} />
                    <span className="h-1 w-1 rounded-full bg-white/20" />
                    <span className="text-[10px] text-muted">
                      {formatDate(task.dueDate!, locale, { weekday: "short" })}
                    </span>
                  </span>
                </span>
                <span
                  className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: task.priority === "URGENT" ? "#FF7296" : task.priority === "HIGH" ? "#F5B85C" : "#8075FF" }}
                />
              </Link>
            );
          })
        )}
      </div>
    </Card>
  );
}

export function TeamOverview({
  team,
  tasks,
}: {
  team: TeamMember[];
  tasks: Task[];
}) {
  const { t } = useI18n();
  const members = team.slice(0, 4).map((member) => {
    const assigned = tasks.filter((task) => task.assigneeId === member.id && !task.archived);
    const done = assigned.filter((task) => task.status === "COMPLETED").length;
    return {
      ...member,
      assigned: assigned.length,
      done,
      rate: assigned.length ? Math.round((done / assigned.length) * 100) : 0,
    };
  });

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-fg">
          <Users className="h-4 w-4 text-[#C9C3FF]" />
          {t("dashboard.team")}
        </h2>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[9.5px] text-muted">
          {members.length}
        </span>
      </div>

      <div className="mt-4 flex-1 space-y-2.5">
        {members.map((member) => (
          <div key={member.id} className="flex items-center gap-2.5">
            <Avatar name={member.name} color={member.avatarColor} size={30} status={member.online ? "online" : "offline"} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[11.5px] font-medium text-fg">{member.name}</p>
                <span className="tabular text-[10px] text-muted">{member.rate}%</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <Progress
                  value={member.rate}
                  className="h-1"
                  gradient={`linear-gradient(90deg, ${member.avatarColor}, ${member.avatarColor}80)`}
                />
                <span className="shrink-0 text-[9px] text-muted/70">
                  {member.done}/{member.assigned}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Link
        href="/board"
        className="mt-3 flex items-center justify-center gap-1 border-t border-white/[0.07] pt-3 text-[10.5px] font-medium text-[#C9C3FF] transition hover:text-white"
      >
        {t("nav.board")}
        <ArrowRight className="h-3 w-3 rtl:rotate-180" />
      </Link>
    </Card>
  );
}

export function ActivityFeed({ activities }: { activities: Activity[] }) {
  const { t, locale } = useI18n();
  const items = activities.slice(0, 6);

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-fg">
            <ActivityIcon className="h-4 w-4 text-[#7FE7F2]" />
            {t("dashboard.recentActivity")}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">{t("dashboard.recentActivitySub")}</p>
        </div>
      </div>

      <div className="mt-4 flex-1">
        {items.length === 0 ? (
          <div className="flex h-full min-h-[150px] flex-col items-center justify-center gap-1.5 text-center">
            <ActivityIcon className="h-5 w-5 text-muted/50" />
            <p className="text-[11.5px] font-medium text-fg">{t("dashboard.noActivity")}</p>
            <p className="text-[10px] text-muted">{t("dashboard.noActivityBody")}</p>
          </div>
        ) : (
          <ol className="relative space-y-3 ps-0">
            {items.map((activity, index) => (
              <li key={activity.id} className="relative flex gap-2.5">
                {index !== items.length - 1 && (
                  <span className="absolute start-[11px] top-6 h-[calc(100%-4px)] w-px bg-white/[0.08]" />
                )}
                <span
                  className={cn(
                    "relative z-10 mt-0.5 grid h-[23px] w-[23px] shrink-0 place-items-center rounded-full border text-[9px]",
                    activity.action === "completed"
                      ? "border-[#65E6B4]/30 bg-[#65E6B4]/14 text-[#8AEDC7]"
                      : activity.action === "created"
                        ? "border-[#8075FF]/30 bg-[#8075FF]/14 text-[#C9C3FF]"
                        : "border-white/12 bg-white/[0.05] text-muted",
                  )}
                >
                  {activity.action === "completed" ? (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  ) : activity.action === "created" ? (
                    <Plus className="h-3 w-3" strokeWidth={3} />
                  ) : (
                    <ActivityIcon className="h-3 w-3" />
                  )}
                </span>
                <div className="min-w-0 flex-1 pb-0.5">
                  <p className="text-[11.5px] leading-snug text-fg/90">
                    <span className="font-semibold text-fg">{activity.actorName}</span>{" "}
                    <span className="text-muted">
                      {t(`activity.${activity.action}` as never)}
                    </span>{" "}
                    <span className="font-medium text-fg/85">“{activity.taskTitle}”</span>
                  </p>
                  <p className="mt-0.5 text-[9.5px] text-muted/60">
                    {formatRelativeTime(activity.createdAt, locale)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  );
}

export function GoalCard({
  completed,
  total,
  streak,
  score,
}: {
  completed: number;
  total: number;
  streak: number;
  score: number;
}) {
  const { t, locale } = useI18n();
  const rate = total ? Math.round((completed / total) * 100) : 0;

  return (
    <Card className="relative flex h-full flex-col overflow-hidden p-5">
      <div className="pointer-events-none absolute -end-10 -top-12 h-32 w-32 rounded-full bg-[#8075FF]/25 blur-3xl" />
      <div className="relative flex items-center justify-between">
        <h2 className="text-[14px] font-semibold text-fg">{t("dashboard.completionRate")}</h2>
        <span className="flex items-center gap-1 rounded-full border border-[#F5B85C]/25 bg-[#F5B85C]/10 px-2 py-0.5 text-[9.5px] font-semibold text-[#F9CE8E]">
          <Flame className="h-2.5 w-2.5" />
          {formatNumber(streak, locale)} {t("dashboard.streakUnit")}
        </span>
      </div>

      <div className="relative mt-3 flex items-center gap-4">
        <ProgressRing value={rate} size={104} strokeWidth={9}>
          <span className="tabular text-[23px] font-bold leading-none text-fg">{rate}%</span>
          <span className="mt-0.5 text-[8.5px] uppercase tracking-wider text-muted">
            {t("dashboard.goal")}
          </span>
        </ProgressRing>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className="text-[9.5px] uppercase tracking-wider text-muted">{t("dashboard.focusScore")}</p>
            <p className="flex items-baseline gap-1 text-[20px] font-bold leading-none text-fg">
              {score}
              <span className="text-[9px] font-medium text-[#8AEDC7]">/100</span>
            </p>
            <div className="mt-1.5">
              <Progress value={score} className="h-1" gradient="linear-gradient(90deg,#8075FF,#65E6B4)" />
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1.5">
            <p className="text-[9px] text-muted">{t("dashboard.goalSub", { done: completed, total })}</p>
          </div>
        </div>
      </div>

      <div className="relative mt-3 flex items-center gap-2 border-t border-white/[0.07] pt-3 text-[10px] text-muted">
        <Timer className="h-3 w-3" />
        {t("dashboard.momentum")}
      </div>
    </Card>
  );
}

export function StatusBreakdown({ tasks }: { tasks: Task[] }) {
  const { t } = useI18n();
  const active = tasks.filter((task) => !task.archived);
  const total = active.length;
  const rows = TASK_STATUSES.map((status) => ({
    status,
    value: active.filter((task) => task.status === status).length,
  }));
  const circumference = 2 * Math.PI * 34;
  let offset = 0;

  return (
    <Card className="flex h-full flex-col p-5">
      <div>
        <h2 className="text-[14px] font-semibold text-fg">{t("dashboard.statusBreakdown")}</h2>
        <p className="mt-0.5 text-[11px] text-muted">{t("dashboard.statusBreakdownSub")}</p>
      </div>

      <div className="mt-3 flex flex-1 items-center gap-4">
        <div className="relative shrink-0">
          <svg width={104} height={104} viewBox="0 0 80 80" className="-rotate-90">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
            {rows.map((row) => {
              const fraction = total ? row.value / total : 0;
              const dash = fraction * circumference;
              const element = (
                <circle
                  key={row.status}
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke={STATUS_META[row.status].dot}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(0, dash - 3)} ${circumference}`}
                  strokeDashoffset={-offset}
                  style={{ transition: "stroke-dasharray 800ms ease" }}
                />
              );
              offset += dash;
              return element;
            })}
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <span className="tabular text-[22px] font-bold leading-none text-fg">{total}</span>
            <span className="text-[8px] uppercase tracking-wider text-muted">{t("tasks.title")}</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          {rows.map((row) => (
            <div key={row.status} className="flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ background: STATUS_META[row.status].dot }}
              />
              <span className="flex-1 truncate text-[10.5px] text-muted">
                {t(
                  {
                    TODO: "board.todo",
                    IN_PROGRESS: "board.inProgress",
                    REVIEW: "board.review",
                    COMPLETED: "board.completed",
                  }[row.status] as never,
                )}
              </span>
              <span className="tabular text-[10.5px] font-semibold text-fg">{row.value}</span>
              <span className="tabular w-8 text-end text-[9px] text-muted/60">
                {total ? Math.round((row.value / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export function OverdueBanner({ tasks }: { tasks: Task[] }) {
  const { t } = useI18n();
  const overdue = tasks.filter((task) => isOverdue(task));
  if (overdue.length === 0) return null;

  return (
    <Link
      href="/tasks?filter=overdue"
      className="flex items-center gap-2.5 rounded-2xl border border-[#FF7296]/25 bg-[#FF7296]/[0.08] px-4 py-2.5 transition hover:border-[#FF7296]/40 hover:bg-[#FF7296]/[0.12]"
    >
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FF7296]/18 text-[#FF9BB1]">
        <Clock className="h-3.5 w-3.5" />
      </span>
      <p className="flex-1 text-[11.5px] font-medium text-[#FFC2CE]">
        {t("dashboard.overdueWarning", { count: overdue.length })}
      </p>
      <ArrowRight className="h-3.5 w-3.5 text-[#FF9BB1] rtl:rotate-180" />
    </Link>
  );
}
