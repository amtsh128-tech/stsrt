"use client";

import { useState } from "react";
import {
  Archive,
  ArchiveRestore,
  Check,
  ChevronDown,
  Copy,
  ListChecks,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { DueLabel, PriorityPill, StatusPill, TagChip } from "./task-meta";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn, copyToClipboard, truncate } from "@/lib/utils";
import { TASK_STATUSES, type Task } from "@/lib/types";
import { statusLabelKey } from "@/lib/metrics";

export function TaskRow({
  task,
  selected,
  onSelectChange,
  onEdit,
  compact,
}: {
  task: Task;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
  onEdit: (task: Task) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const { updateTask, deleteTask, categories } = useWorkspace();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const completed = task.status === "COMPLETED";
  const category = categories.find((item) => item.id === task.categoryId);
  const subtasksDone = task.subtasks.filter((item) => item.completed).length;

  return (
    <>
      <div
        className={cn(
          "group relative flex items-start gap-2.5 rounded-2xl border px-3 py-2.5 transition-all duration-200",
          selected
            ? "border-[#8075FF]/45 bg-[#8075FF]/[0.08]"
            : "border-white/[0.06] bg-white/[0.02] hover:border-white/12 hover:bg-white/[0.045]",
          task.archived && "opacity-75",
        )}
      >
        <div className="pt-0.5">
          <Checkbox
            checked={Boolean(selected)}
            onCheckedChange={(value) => onSelectChange?.(value === true)}
            aria-label={t("tasks.selectTask")}
            className={cn(
              "transition-opacity",
              selected ? "opacity-100" : "opacity-45 group-hover:opacity-100",
            )}
          />
        </div>

        <button
          type="button"
          onClick={() => void updateTask(task.id, { status: completed ? "TODO" : "COMPLETED" })}
          aria-label={t("tasks.toggleStatus", { title: task.title })}
          aria-pressed={completed}
          className={cn(
            "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/60",
            completed
              ? "border-transparent bg-[linear-gradient(140deg,#65E6B4,#3FCB97)] text-[#0F2C23]"
              : "border-white/25 text-transparent hover:border-[#65E6B4] hover:text-[#65E6B4]/70",
          )}
        >
          <Check className="h-2.5 w-2.5" strokeWidth={4} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className={cn(
                "max-w-full truncate text-start text-[12.5px] font-medium transition hover:text-[#D3CFFF]",
                completed ? "text-muted line-through" : "text-fg",
              )}
            >
              {task.title}
            </button>
            {task.tags.slice(0, compact ? 1 : 2).map((tag) => (
              <TagChip key={tag} tag={tag} className="hidden sm:inline-flex" />
            ))}
          </div>

          {!compact && task.description && (
            <p className="mt-0.5 hidden text-[11px] leading-relaxed text-muted/80 sm:block">
              {truncate(task.description, 110)}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {category && (
              <span className="flex items-center gap-1 text-[10px] font-medium text-muted">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: category.color }}
                />
                {category.name}
              </span>
            )}
            <DueLabel task={task} />
            {task.subtasks.length > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-muted">
                <ListChecks className="h-3 w-3" />
                {subtasksDone}/{task.subtasks.length}
              </span>
            )}
            {task.completedAt && (
              <span className="hidden text-[10px] text-muted/60 sm:inline">
                {t("tasks.completedOn", { date: new Date(task.completedAt).toLocaleDateString() })}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <PriorityPill priority={task.priority} className="hidden sm:inline-flex" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/60 md:block"
                aria-label={t("common.status")}
              >
                <StatusPill status={task.status} className="cursor-pointer transition hover:brightness-110" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[176px]">
              <DropdownMenuLabel>{t("tasks.moveTo")}</DropdownMenuLabel>
              {TASK_STATUSES.map((status) => (
                <DropdownMenuItem key={status} onClick={() => void updateTask(task.id, { status })}>
                  <StatusPill status={status} dotOnly />
                  <span className="flex-1">{t(statusLabelKey(status))}</span>
                  {task.status === status && <Check className="h-3.5 w-3.5 text-[#8FE7CF]" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <StatusPill status={task.status} className="md:hidden" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("a11y.moreOptions")}
                className="h-7 w-7 opacity-50 transition group-hover:opacity-100"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[188px]">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Pencil className="h-3.5 w-3.5" />
                {t("common.edit")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={async () => {
                  const copied = await copyToClipboard(task.title);
                  if (copied) toast.success(t("common.copied"));
                }}
              >
                <Copy className="h-3.5 w-3.5" />
                {t("common.copy")}
              </DropdownMenuItem>
              {completed && (
                <DropdownMenuItem onClick={() => void updateTask(task.id, { status: "TODO" })}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("tasks.markIncomplete")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => {
                  void updateTask(task.id, { archived: !task.archived });
                  toast.success(task.archived ? t("tasks.taskRestored") : t("tasks.taskArchived"));
                }}
              >
                {task.archived ? (
                  <ArchiveRestore className="h-3.5 w-3.5" />
                ) : (
                  <Archive className="h-3.5 w-3.5" />
                )}
                {task.archived ? t("tasks.restore") : t("tasks.archive")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-3.5 w-3.5" />
                {t("common.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ChevronDown className="hidden h-3 w-3 text-muted/30 lg:block" aria-hidden />
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("tasks.deleteTitle")}
        description={t("tasks.deleteBody", { title: task.title })}
        confirmLabel={t("common.delete")}
        onConfirm={async () => {
          await deleteTask(task.id);
          setConfirmDelete(false);
        }}
      />
    </>
  );
}
