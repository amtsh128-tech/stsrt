"use client";

import { AlertTriangle, CalendarClock, CalendarDays, Flag, Tag } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { PRIORITY_META, STATUS_META, type Task, type TaskPriority, type TaskStatus } from "@/lib/types";
import { priorityLabelKey, statusLabelKey } from "@/lib/metrics";
import { cn, daysBetween, formatDate } from "@/lib/utils";

export function StatusPill({
  status,
  className,
  dotOnly,
}: {
  status: TaskStatus;
  className?: string;
  dotOnly?: boolean;
}) {
  const { t } = useI18n();
  const meta = STATUS_META[status];
  if (dotOnly) {
    return (
      <span
        className={cn("inline-block h-2 w-2 rounded-full", className)}
        style={{ background: meta.dot }}
        title={t(statusLabelKey(status))}
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold",
        className,
      )}
      style={{ background: meta.bg, borderColor: meta.ring, color: meta.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.dot }} />
      {t(statusLabelKey(status))}
    </span>
  );
}

export function PriorityPill({
  priority,
  className,
  compact,
}: {
  priority: TaskPriority;
  className?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        compact && "px-1.5",
        className,
      )}
      style={{ background: meta.bg, borderColor: meta.border, color: meta.color }}
    >
      <Flag className="h-2.5 w-2.5" />
      {t(priorityLabelKey(priority))}
    </span>
  );
}

export function TagChip({ tag, className }: { tag: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[9.5px] font-medium text-muted",
        className,
      )}
    >
      <Tag className="h-2.5 w-2.5" />
      {tag}
    </span>
  );
}

export function DueLabel({ task, className }: { task: Task; className?: string }) {
  const { t, locale } = useI18n();
  if (!task.dueDate) {
    return <span className={cn("text-[10.5px] text-muted/60", className)}>{t("tasks.noDueDate")}</span>;
  }
  const due = new Date(task.dueDate);
  const diff = daysBetween(new Date(), due);
  const overdue = task.status !== "COMPLETED" && diff < 0;

  const label =
    task.status === "COMPLETED"
      ? formatDate(due, locale, { month: "short", day: "numeric" })
      : diff === 0
        ? t("tasks.dueToday")
        : diff === 1
          ? t("tasks.dueTomorrow")
          : diff < 0
            ? t("tasks.overdueBy", { count: Math.abs(diff) })
            : formatDate(due, locale, { month: "short", day: "numeric" });

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10.5px] font-medium",
        overdue ? "text-[#FF9BB1]" : diff <= 1 && task.status !== "COMPLETED" ? "text-[#F9CE8E]" : "text-muted",
        className,
      )}
    >
      {overdue ? <AlertTriangle className="h-3 w-3" /> : diff <= 1 ? <CalendarClock className="h-3 w-3" /> : <CalendarDays className="h-3 w-3" />}
      {label}
    </span>
  );
}
