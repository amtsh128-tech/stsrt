import type { Task, TaskPriority, TaskStatus } from "./types";
import { TASK_STATUSES, TASK_PRIORITIES } from "./types";
import { addDays, intlLocale, isSameDay, startOfDay, toISODate } from "./utils";
import type { Locale } from "./types";
import type { TranslationKey } from "./i18n";

export function isOverdue(task: Task, now = new Date()) {
  if (task.status === "COMPLETED" || !task.dueDate) return false;
  return startOfDay(new Date(task.dueDate)).getTime() < startOfDay(now).getTime();
}

export function isDueToday(task: Task, now = new Date()) {
  if (!task.dueDate) return false;
  return isSameDay(new Date(task.dueDate), now);
}

export function isDueSoon(task: Task, days = 3, now = new Date()) {
  if (!task.dueDate || task.status === "COMPLETED") return false;
  const due = startOfDay(new Date(task.dueDate)).getTime();
  const today = startOfDay(now).getTime();
  return due >= today && due <= addDays(new Date(today), days).getTime();
}

export interface TaskCounts {
  total: number;
  completed: number;
  inProgress: number;
  review: number;
  todo: number;
  overdue: number;
  dueToday: number;
  active: number;
  completionRate: number;
}

export function taskCounts(tasks: Task[]): TaskCounts {
  const active = tasks.filter((task) => !task.archived);
  const completed = active.filter((task) => task.status === "COMPLETED").length;
  return {
    total: active.length,
    completed,
    inProgress: active.filter((task) => task.status === "IN_PROGRESS").length,
    review: active.filter((task) => task.status === "REVIEW").length,
    todo: active.filter((task) => task.status === "TODO").length,
    overdue: active.filter((task) => isOverdue(task)).length,
    dueToday: active.filter((task) => isDueToday(task) && task.status !== "COMPLETED").length,
    active: active.length - completed,
    completionRate: active.length ? completed / active.length : 0,
  };
}

export function statusDistribution(tasks: Task[]) {
  const active = tasks.filter((task) => !task.archived);
  return TASK_STATUSES.map((status) => ({
    status,
    value: active.filter((task) => task.status === status).length,
  }));
}

export function priorityDistribution(tasks: Task[]) {
  const active = tasks.filter((task) => !task.archived && task.status !== "COMPLETED");
  return TASK_PRIORITIES.map((priority) => ({
    priority,
    value: active.filter((task) => task.priority === priority).length,
  }));
}

export function weekdayLabels(locale: Locale) {
  const formatter = new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short" });
  // 2024-01-01 was a Monday
  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(new Date(2024, 0, 1 + index)),
  );
}

export function dailySeries(
  tasks: Task[],
  locale: Locale,
  days = 7,
): { iso: string; label: string; created: number; completed: number; date: Date }[] {
  const now = new Date();
  const weekday = new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short" });
  const dayMonth = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short" });
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(startOfDay(now), index - (days - 1));
    const iso = toISODate(date);
    return {
      iso,
      date,
      label: days <= 7 ? weekday.format(date) : dayMonth.format(date),
      created: tasks.filter((task) => task.createdAt.slice(0, 10) === iso).length,
      completed: tasks.filter((task) => task.completedAt?.slice(0, 10) === iso).length,
    };
  });
}

export function weeklySeries(
  tasks: Task[],
  locale: Locale,
  weeks = 8,
): { label: string; created: number; completed: number }[] {
  const now = startOfDay(new Date());
  const dayMonth = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short" });
  return Array.from({ length: weeks }, (_, index) => {
    const end = addDays(now, -7 * (weeks - 1 - index));
    const start = addDays(end, -6);
    const inRange = (value: string | null) => {
      if (!value) return false;
      const time = new Date(value).getTime();
      return time >= start.getTime() && time <= addDays(end, 1).getTime();
    };
    return {
      label: dayMonth.format(start),
      created: tasks.filter((task) => inRange(task.createdAt)).length,
      completed: tasks.filter((task) => inRange(task.completedAt)).length,
    };
  });
}

export function upcomingTasks(tasks: Task[], days = 7) {
  const now = startOfDay(new Date());
  const limit = addDays(now, days).getTime();
  return tasks
    .filter((task) => {
      if (!task.dueDate || task.archived || task.status === "COMPLETED") return false;
      const due = startOfDay(new Date(task.dueDate)).getTime();
      return due >= now.getTime() && due <= limit;
    })
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
}

export function overdueTasks(tasks: Task[]) {
  return tasks
    .filter((task) => isOverdue(task))
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
}

export function todayTasks(tasks: Task[]) {
  return tasks.filter(
    (task) => !task.archived && task.status !== "COMPLETED" && isDueToday(task),
  );
}

export function heatmapData(tasks: Task[], weeks = 12) {
  const today = startOfDay(new Date());
  const dayOfWeek = (today.getDay() + 6) % 7; // Monday = 0
  const end = addDays(today, 6 - dayOfWeek);
  const start = addDays(end, -(weeks * 7 - 1));
  const cells = Array.from({ length: weeks * 7 }, (_, index) => {
    const date = addDays(start, index);
    const iso = toISODate(date);
    const count = tasks.filter((task) => task.completedAt?.slice(0, 10) === iso).length;
    return { date, iso, count, future: date.getTime() > today.getTime() };
  });
  const max = Math.max(1, ...cells.map((cell) => cell.count));
  return {
    cells: cells.map((cell) => ({
      ...cell,
      level: cell.count === 0 ? 0 : Math.ceil((cell.count / max) * 4),
    })),
    weeks,
    max,
  };
}

export function peakWeekday(tasks: Task[], locale: Locale) {
  const labels = weekdayLabels(locale);
  const counts = new Array(7).fill(0) as number[];
  for (const task of tasks) {
    if (!task.completedAt) continue;
    const day = new Date(task.completedAt).getDay();
    counts[(day + 6) % 7] += 1;
  }
  const max = Math.max(...counts);
  const index = counts.indexOf(max);
  return { label: labels[index] ?? labels[0], count: max, labels, counts };
}

export function completionStats(tasks: Task[]) {
  const completed = tasks.filter((task) => task.completedAt);
  const total = tasks.filter((task) => !task.archived).length;
  const onTime = completed.filter(
    (task) => !task.dueDate || new Date(task.completedAt!).getTime() <= new Date(task.dueDate).getTime(),
  ).length;
  const cycles = completed
    .map((task) =>
      (new Date(task.completedAt!).getTime() - new Date(task.createdAt).getTime()) / 86400000,
    )
    .filter((value) => Number.isFinite(value) && value >= 0);
  return {
    completed: completed.length,
    total,
    onTimeRate: completed.length ? onTime / completed.length : 0,
    avgCycleDays: cycles.length ? cycles.reduce((sum, value) => sum + value, 0) / cycles.length : 0,
    completionRate: total ? completed.length / total : 0,
  };
}

export function focusScore(tasks: Task[], overdueCount: number) {
  const { completed, total } = completionStats(tasks);
  const rate = total ? completed / total : 0;
  const penalty = Math.min(18, overdueCount * 4);
  return Math.max(12, Math.min(99, Math.round(rate * 100 * 1.12 - penalty + 8)));
}

export function completedInRange(tasks: Task[], from: Date, to: Date) {
  return tasks.filter((task) => {
    if (!task.completedAt) return false;
    const time = new Date(task.completedAt).getTime();
    return time >= startOfDay(from).getTime() && time <= addDays(startOfDay(to), 1).getTime();
  });
}

const STATUS_LABEL_KEYS: Record<TaskStatus, TranslationKey> = {
  TODO: "board.todo",
  IN_PROGRESS: "board.inProgress",
  REVIEW: "board.review",
  COMPLETED: "board.completed",
};

const PRIORITY_LABEL_KEYS: Record<TaskPriority, TranslationKey> = {
  LOW: "common.low",
  MEDIUM: "common.medium",
  HIGH: "common.high",
  URGENT: "common.urgent",
};

export function statusLabelKey(status: TaskStatus): TranslationKey {
  return STATUS_LABEL_KEYS[status];
}

export function priorityLabelKey(priority: TaskPriority): TranslationKey {
  return PRIORITY_LABEL_KEYS[priority];
}
