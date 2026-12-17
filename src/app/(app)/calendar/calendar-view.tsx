"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { STATUS_META, type Task } from "@/lib/types";
import { statusLabelKey } from "@/lib/metrics";
import {
  addDays,
  cn,
  formatDate,
  isSameDay,
  startOfDay,
  toISODate,
} from "@/lib/utils";
import type { Locale } from "@/lib/types";

type ViewMode = "month" | "week" | "day";

function startOfWeek(date: Date, locale: Locale) {
  const weekStart = locale === "fa" ? 6 : 1;
  const offset = (date.getDay() - weekStart + 7) % 7;
  return addDays(startOfDay(date), -offset);
}

const JALALI_PARTS = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

function jalaliDayOfMonth(date: Date) {
  const part = JALALI_PARTS.formatToParts(date).find((item) => item.type === "day");
  return Number(part?.value ?? "1");
}

function startOfJalaliMonth(date: Date) {
  let cursor = startOfDay(date);
  for (let index = 0; index < 32; index += 1) {
    if (jalaliDayOfMonth(cursor) === 1) break;
    cursor = addDays(cursor, -1);
  }
  return cursor;
}

const JALALI_MONTH = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  year: "numeric",
  month: "numeric",
});

function monthKey(date: Date, locale: Locale) {
  if (locale === "fa") return JALALI_MONTH.format(date);
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function weekdayHeader(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    weekday: "short",
  }).format(date);
}

export function CalendarView() {
  const { t, locale } = useI18n();
  const { tasks, updateTask } = useWorkspace();
  const [view, setView] = useState<ViewMode>("month");
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [composeDate, setComposeDate] = useState<string | undefined>(undefined);

  const active = useMemo(() => tasks.filter((task) => !task.archived), [tasks]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of active) {
      if (!task.dueDate) continue;
      const key = toISODate(new Date(task.dueDate));
      const bucket = map.get(key) ?? [];
      bucket.push(task);
      map.set(key, bucket);
    }
    return map;
  }, [active]);

  const unscheduled = active.filter((task) => !task.dueDate && task.status !== "COMPLETED");

  const monthGrid = useMemo(() => {
    const first =
      locale === "fa"
        ? startOfJalaliMonth(cursor)
        : new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const weekStart = locale === "fa" ? 6 : 1;
    const offset = (first.getDay() - weekStart + 7) % 7;
    const gridStart = addDays(first, -offset);
    return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
  }, [cursor, locale]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursor, locale);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }, [cursor, locale]);

  const headerLabel = useMemo(() => {
    const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
    if (view === "month") {
      return new Intl.DateTimeFormat(intlLocale, { month: "long", year: "numeric" }).format(cursor);
    }
    if (view === "week") {
      const start = weekDays[0];
      const end = weekDays[6];
      return `${formatDate(start, locale, { month: "short", day: "numeric" })} – ${formatDate(end, locale, { month: "short", day: "numeric", year: "numeric" })}`;
    }
    return formatDate(cursor, locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }, [cursor, locale, view, weekDays]);

  const move = (direction: -1 | 1) => {
    if (view === "month") {
      if (locale === "fa") {
        const start = startOfJalaliMonth(cursor);
        setCursor(
          direction > 0
            ? startOfJalaliMonth(addDays(start, 31))
            : startOfJalaliMonth(addDays(start, -1)),
        );
      } else {
        setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + direction, 1));
      }
    } else if (view === "week") {
      setCursor(addDays(cursor, direction * 7));
    } else {
      setCursor(addDays(cursor, direction));
    }
  };

  const openTask = (task: Task) => {
    setEditing(task);
    setDialogOpen(true);
  };

  const openCreate = (date?: Date) => {
    setEditing(null);
    setComposeDate(date ? toISODate(date) : undefined);
    setDialogOpen(true);
  };

  const onDropOnDay = async (date: Date, taskId: string) => {
    setDragOver(null);
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const nextDue = new Date(date);
    nextDue.setHours(17, 0, 0, 0);
    if (task.dueDate && isSameDay(new Date(task.dueDate), date)) return;
    await updateTask(task.id, { dueDate: nextDue.toISOString() });
    toast.success(t("calendar.moved", { date: formatDate(date, locale, { month: "short", day: "numeric" }) }));
  };

  const TaskChip = ({ task, showTime }: { task: Task; showTime?: boolean }) => {
    const status = STATUS_META[task.status];
    const done = task.status === "COMPLETED";
    return (
      <div
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData("text/task-id", task.id);
          event.dataTransfer.effectAllowed = "move";
        }}
        className={cn(
          "group flex cursor-grab items-center gap-1.5 rounded-lg border px-1.5 py-1 text-start transition hover:brightness-110 active:cursor-grabbing",
          done && "opacity-65",
        )}
        style={{
          background: `${status.dot}14`,
          borderColor: `${status.dot}30`,
        }}
        title={task.title}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: status.dot }} />
        {showTime && task.dueDate && (
          <span className="tabular shrink-0 text-[8.5px] text-muted">
            {new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
              hour: "numeric",
              minute: "2-digit",
            }).format(new Date(task.dueDate))}
          </span>
        )}
        <button
          type="button"
          onClick={() => openTask(task)}
          className={cn(
            "truncate text-[9.5px] font-medium text-start",
            done ? "text-muted line-through" : "text-fg/90",
          )}
        >
          {task.title}
        </button>
        <GripVertical className="ms-auto hidden h-2.5 w-2.5 shrink-0 text-muted/40 group-hover:block" />
      </div>
    );
  };

  const DayCell = ({
    date,
    muted,
    compact,
  }: {
    date: Date;
    muted?: boolean;
    compact?: boolean;
  }) => {
    const key = toISODate(date);
    const dayTasks = tasksByDay.get(key) ?? [];
    const isToday = isSameDay(date, new Date());
    const isOver = dragOver === key;

    return (
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(key);
        }}
        onDragLeave={() => setDragOver((previous) => (previous === key ? null : previous))}
        onDrop={(event) => {
          event.preventDefault();
          const id = event.dataTransfer.getData("text/task-id");
          if (id) void onDropOnDay(date, id);
        }}
        className={cn(
          "group relative flex flex-col border-white/[0.055] p-1.5 transition-colors",
          compact ? "min-h-[124px]" : "min-h-[104px]",
          isOver && "bg-[#8075FF]/10 ring-1 ring-inset ring-[#8075FF]/40",
          muted && "opacity-45",
        )}
      >
        <div className="mb-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setCursor(date);
              setView("day");
            }}
            className={cn(
              "tabular grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10.5px] font-semibold transition",
              isToday
                ? "bg-[#8075FF] text-white shadow-[0_4px_12px_-4px_rgba(99,91,255,0.9)]"
                : "text-muted hover:bg-white/10 hover:text-fg",
            )}
            aria-label={t("calendar.addOnDay", { date: formatDate(date, locale) })}
          >
            {new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", { day: "numeric" }).format(date)}
          </button>
          <button
            type="button"
            onClick={() => openCreate(date)}
            aria-label={t("calendar.addOnDay", { date: formatDate(date, locale) })}
            className="grid h-4 w-4 place-items-center rounded text-muted/0 transition group-hover:text-muted hover:!text-fg hover:bg-white/10"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <div className="flex-1 space-y-1 overflow-hidden">
          {dayTasks.slice(0, compact ? 4 : 2).map((task) => (
            <TaskChip key={task.id} task={task} />
          ))}
          {dayTasks.length > (compact ? 4 : 2) && (
            <button
              type="button"
              onClick={() => {
                setCursor(date);
                setView("day");
              }}
              className="w-full rounded px-1 text-start text-[9px] font-medium text-[#C9C3FF] hover:text-white"
            >
              {t("calendar.more", { count: dayTasks.length - (compact ? 4 : 2) })}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("calendar.title")}
        subtitle={t("calendar.subtitle")}
        actions={
          <>
            <Tabs value={view} onValueChange={(value) => setView(value as ViewMode)}>
              <TabsList>
                <TabsTrigger value="month">{t("calendar.month")}</TabsTrigger>
                <TabsTrigger value="week">{t("calendar.week")}</TabsTrigger>
                <TabsTrigger value="day">{t("calendar.day")}</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button size="md" onClick={() => openCreate()}>
              <Plus className="h-4 w-4" />
              {t("tasks.new")}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[1fr_268px]">
        <Card className="overflow-hidden p-3 md:p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={() => move(-1)}
                aria-label={t("calendar.prev")}
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              </Button>
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={() => move(1)}
                aria-label={t("calendar.next")}
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            </div>
            <h2 className="text-[15px] font-semibold tracking-tight text-fg">{headerLabel}</h2>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-[11px]"
              onClick={() => setCursor(startOfDay(new Date()))}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              {t("calendar.today")}
            </Button>
            <span className="ms-auto hidden items-center gap-1.5 text-[10px] text-muted sm:flex">
              <Clock className="h-3 w-3" />
              {t("calendar.dragHint")}
            </span>
          </div>

          {view === "month" && (
            <>
              <div className="grid grid-cols-7 border-b border-white/[0.07] pb-1.5">
                {weekDays.map((day) => (
                  <div
                    key={day.toISOString()}
                    className="px-1.5 text-[9.5px] font-semibold uppercase tracking-wider text-muted/70"
                  >
                    {weekdayHeader(day, locale)}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-white/[0.055] overflow-hidden rounded-xl border border-white/[0.055] rtl:divide-x-reverse">
                {monthGrid.map((date) => (
                  <DayCell
                    key={date.toISOString()}
                    date={date}
                    muted={monthKey(date, locale) !== monthKey(cursor, locale)}
                  />
                ))}
              </div>
            </>
          )}

          {view === "week" && (
            <div className="grid grid-cols-7 divide-x divide-white/[0.055] overflow-hidden rounded-xl border border-white/[0.055] rtl:divide-x-reverse">
              {weekDays.map((day) => (
                <div key={day.toISOString()} className="min-w-0">
                  <div
                    className={cn(
                      "border-b border-white/[0.055] px-1.5 py-2 text-center",
                      isSameDay(day, new Date()) && "bg-[#8075FF]/10",
                    )}
                  >
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-muted">
                      {weekdayHeader(day, locale)}
                    </p>
                    <p
                      className={cn(
                        "tabular mt-0.5 text-[13px] font-bold",
                        isSameDay(day, new Date()) ? "text-[#C9C3FF]" : "text-fg",
                      )}
                    >
                      {new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", { day: "numeric" }).format(day)}
                    </p>
                  </div>
                  <DayCell date={day} compact />
                </div>
              ))}
            </div>
          )}

          {view === "day" && (
            <div className="rounded-xl border border-white/[0.055]">
              <div className="flex items-center justify-between border-b border-white/[0.055] bg-white/[0.02] px-3 py-2">
                <p className="text-[11px] font-medium text-fg">
                  {formatDate(cursor, locale, { weekday: "long", month: "long", day: "numeric" })}
                </p>
                <span className="text-[10px] text-muted">
                  {t("calendar.taskCount", { count: (tasksByDay.get(toISODate(cursor)) ?? []).length })}
                </span>
              </div>
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(toISODate(cursor));
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const id = event.dataTransfer.getData("text/task-id");
                  if (id) void onDropOnDay(cursor, id);
                }}
                className={cn(
                  "min-h-[340px] space-y-1.5 p-2.5",
                  dragOver === toISODate(cursor) && "bg-[#8075FF]/[0.06]",
                )}
              >
                {(tasksByDay.get(toISODate(cursor)) ?? []).length === 0 ? (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2 text-center">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#8075FF]/10 text-[#C9C3FF]">
                      <CalendarDays className="h-5 w-5" />
                    </span>
                    <p className="text-[12.5px] font-medium text-fg">{t("calendar.noTasks")}</p>
                    <p className="max-w-xs text-[11px] text-muted">{t("calendar.noTasksBody")}</p>
                    <Button size="sm" variant="secondary" className="mt-1" onClick={() => openCreate(cursor)}>
                      <Plus className="h-3.5 w-3.5" />
                      {t("tasks.new")}
                    </Button>
                  </div>
                ) : (
                  (tasksByDay.get(toISODate(cursor)) ?? [])
                    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
                    .map((task) => (
                      <div key={task.id} className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2">
                        <button
                          type="button"
                          onClick={() => void updateTask(task.id, { status: task.status === "COMPLETED" ? "TODO" : "COMPLETED" })}
                          aria-label={t("tasks.toggleStatus", { title: task.title })}
                          className={cn(
                            "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                            task.status === "COMPLETED"
                              ? "border-transparent bg-[#65E6B4] text-[#0F2C23]"
                              : "border-white/25 text-transparent hover:border-[#65E6B4]",
                          )}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => openTask(task)}
                            className={cn(
                              "block truncate text-[12.5px] font-medium text-start",
                              task.status === "COMPLETED" ? "text-muted line-through" : "text-fg",
                            )}
                          >
                            {task.title}
                          </button>
                          <p className="text-[10px] text-muted">
                            {task.dueDate
                              ? new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                }).format(new Date(task.dueDate))
                              : t("calendar.allDay")}
                            {" · "}
                            {t(statusLabelKey(task.status))}
                          </p>
                        </div>
                        <div draggable onDragStart={(event) => event.dataTransfer.setData("text/task-id", task.id)}>
                          <GripVertical className="h-3.5 w-3.5 cursor-grab text-muted/50" />
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[12.5px] font-semibold text-fg">{t("calendar.unscheduled")}</h3>
              <span className="tabular rounded-full border border-white/10 bg-white/[0.05] px-1.5 text-[9.5px] text-muted">
                {unscheduled.length}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-muted">{t("calendar.dragHint")}</p>
            <div className="mt-3 max-h-[300px] space-y-1.5 overflow-y-auto scroll-area">
              {unscheduled.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/10 px-3 py-6 text-center text-[10.5px] text-muted">
                  {t("calendar.noTasks")}
                </p>
              ) : (
                unscheduled.slice(0, 10).map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(event) => event.dataTransfer.setData("text/task-id", task.id)}
                    className="flex cursor-grab items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2 py-1.5 active:cursor-grabbing"
                  >
                    <GripVertical className="h-3 w-3 shrink-0 text-muted/40" />
                    <button
                      type="button"
                      onClick={() => openTask(task)}
                      className="flex-1 truncate text-start text-[11px] text-fg/85 hover:text-fg"
                    >
                      {task.title}
                    </button>
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: STATUS_META[task.status].dot }}
                    />
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="text-[12.5px] font-semibold text-fg">{t("calendar.agenda")}</h3>
            <div className="mt-2 space-y-2">
              {Array.from({ length: 3 }, (_, index) => addDays(startOfDay(new Date()), index)).map((day, index) => {
                const dayTasks = tasksByDay.get(toISODate(day)) ?? [];
                return (
                  <div key={day.toISOString()}>
                    <p className="text-[9.5px] font-semibold uppercase tracking-wider text-muted/70">
                      {index === 0
                        ? t("common.today")
                        : formatDate(day, locale, { weekday: "short", month: "short", day: "numeric" })}
                    </p>
                    <div className="mt-1 space-y-1">
                      {dayTasks.length === 0 ? (
                        <p className="text-[10px] text-muted/50">—</p>
                      ) : (
                        dayTasks.slice(0, 2).map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => openTask(task)}
                            className="block w-full truncate rounded px-1 py-0.5 text-start text-[10.5px] text-fg/80 hover:bg-white/[0.05]"
                          >
                            · {task.title}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editing}
        defaultDueDate={composeDate}
      />
    </div>
  );
}
