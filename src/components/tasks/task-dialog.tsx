"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Plus, Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/switch";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useAuth } from "@/components/providers/auth-provider";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from "@/lib/types";
import { priorityLabelKey, statusLabelKey } from "@/lib/metrics";
import { toISODate, uid, cn } from "@/lib/utils";
import { TAG_SUGGESTIONS } from "@/lib/constants";

type SubTaskLike = { id: string; title: string; completed: boolean };

const schema = z.object({
  title: z.string().trim().min(1, "tasks.titleRequired").max(180),
  description: z.string().max(4000),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  dueDate: z.string(),
  startDate: z.string(),
  categoryId: z.string(),
  assigneeId: z.string(),
});

type Values = z.infer<typeof schema>;

export function TaskDialog({
  open,
  onOpenChange,
  task,
  defaultStatus = "TODO",
  defaultDueDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  defaultStatus?: TaskStatus;
  defaultDueDate?: string;
}) {
  const { t } = useI18n();
  const { createTask, updateTask, deleteTask, categories, team } = useWorkspace();
  const { user } = useAuth();
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [subtasks, setSubtasks] = useState<SubTaskLike[]>([]);
  const [subtaskInput, setSubtaskInput] = useState("");
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      status: defaultStatus,
      priority: "MEDIUM",
      dueDate: defaultDueDate ?? "",
      startDate: "",
      categoryId: "",
      assigneeId: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? defaultStatus,
      priority: task?.priority ?? "MEDIUM",
      dueDate: task?.dueDate ? toISODate(new Date(task.dueDate)) : (defaultDueDate ?? ""),
      startDate: task?.startDate ? toISODate(new Date(task.startDate)) : "",
      categoryId: task?.categoryId ?? "",
      assigneeId: task?.assigneeId ?? "",
    });
    setTags(task?.tags ?? []);
    setSubtasks(task?.subtasks ?? []);
    setTagInput("");
    setSubtaskInput("");
  }, [open, task, reset, defaultStatus, defaultDueDate]);

  const addTag = (value: string) => {
    const cleaned = value.trim().replace(/,$/, "");
    if (!cleaned) return;
    setTags((previous) => Array.from(new Set([...previous, cleaned])).slice(0, 8));
    setTagInput("");
  };

  const addSubtask = () => {
    const title = subtaskInput.trim();
    if (!title) return;
    setSubtasks((previous) => [...previous, { id: uid("st"), title, completed: false }]);
    setSubtaskInput("");
  };

  const onSubmit = async (values: Values) => {
    setSaving(true);
    const payload: Partial<Task> = {
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate ? new Date(`${values.dueDate}T17:00:00`).toISOString() : null,
      startDate: values.startDate ? new Date(`${values.startDate}T09:00:00`).toISOString() : null,
      categoryId: values.categoryId || null,
      assigneeId: values.assigneeId || user.id,
      tags,
      subtasks,
    };

    if (task) {
      await updateTask(task.id, payload);
    } else {
      await createTask(payload);
    }
    setSaving(false);
    onOpenChange(false);
  };

  const completedSubtasks = subtasks.filter((item) => item.completed).length;
  const progress = subtasks.length ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{task ? t("tasks.editTitle") : t("tasks.createTitle")}</DialogTitle>
          <DialogDescription>{t("tasks.taskDetails")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="grid gap-5 md:grid-cols-[1.5fr_1fr]">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="task-title">
                  {t("common.title")} <span className="text-[#FF9BB1]">*</span>
                </Label>
                <Input
                  id="task-title"
                  placeholder={t("tasks.titlePlaceholder")}
                  aria-invalid={Boolean(errors.title)}
                  {...register("title")}
                />
                {errors.title && <FieldError>{t("tasks.titlePlaceholder")}</FieldError>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-description">{t("common.description")}</Label>
                <Textarea
                  id="task-description"
                  rows={3}
                  placeholder={t("tasks.descriptionPlaceholder")}
                  {...register("description")}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>{t("tasks.subtasks")}</Label>
                  {subtasks.length > 0 && (
                    <span className="tabular text-[10.5px] text-muted">
                      {completedSubtasks}/{subtasks.length} · {progress}%
                    </span>
                  )}
                </div>
                {subtasks.length > 0 && (
                  <div className="space-y-1">
                    {subtasks.map((subtask) => (
                      <div
                        key={subtask.id}
                        className="group flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2 py-1.5"
                      >
                        <Checkbox
                          checked={subtask.completed}
                          onCheckedChange={(value) =>
                            setSubtasks((previous) =>
                              previous.map((item) =>
                                item.id === subtask.id ? { ...item, completed: value === true } : item,
                              ),
                            )
                          }
                          aria-label={subtask.title}
                        />
                        <span
                          className={cn(
                            "flex-1 text-[12px]",
                            subtask.completed ? "text-muted line-through" : "text-fg/90",
                          )}
                        >
                          {subtask.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSubtasks((previous) => previous.filter((item) => item.id !== subtask.id))
                          }
                          aria-label={t("tasks.deleteSubtask")}
                          className="grid h-6 w-6 place-items-center rounded text-muted/50 transition hover:bg-[#FF7296]/12 hover:text-[#FF9BB1]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-1.5">
                  <Input
                    value={subtaskInput}
                    onChange={(event) => setSubtaskInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addSubtask();
                      }
                    }}
                    placeholder={t("tasks.subtaskPlaceholder")}
                    aria-label={t("tasks.addSubtask")}
                    className="h-9 text-[12px]"
                  />
                  <Button type="button" variant="secondary" size="sm" className="h-9 px-2.5" onClick={addSubtask}>
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-tags">{t("common.tags")}</Label>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md border border-[#8075FF]/25 bg-[#8075FF]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#C9C3FF]"
                    >
                      {tag}
                      <button
                        type="button"
                        aria-label={`${t("common.remove")} ${tag}`}
                        onClick={() => setTags((previous) => previous.filter((item) => item !== tag))}
                        className="text-[#C9C3FF]/60 transition hover:text-white"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <Input
                    id="task-tags"
                    value={tagInput}
                    onChange={(event) => setTagInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === ",") {
                        event.preventDefault();
                        addTag(tagInput);
                      }
                    }}
                    onBlur={() => addTag(tagInput)}
                    placeholder={t("tasks.addTag")}
                    className="h-9 text-[12px]"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {TAG_SUGGESTIONS.filter((tag) => !tags.includes(tag))
                    .slice(0, 5)
                    .map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => addTag(tag)}
                        className="rounded-md border border-white/10 px-1.5 py-0.5 text-[9.5px] text-muted transition hover:border-[#8075FF]/35 hover:text-fg"
                      >
                        + {tag}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <div className="space-y-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="space-y-1.5">
                <Label>{t("common.status")}</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {t(statusLabelKey(status))}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>{t("common.priority")}</Label>
                <Controller
                  control={control}
                  name="priority"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_PRIORITIES.map((priority) => (
                          <SelectItem key={priority} value={priority}>
                            {t(priorityLabelKey(priority))}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-due">{t("common.dueDate")}</Label>
                <Input id="task-due" type="date" {...register("dueDate")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-start">{t("common.startDate")}</Label>
                <Input id="task-start" type="date" {...register("startDate")} />
              </div>

              <div className="space-y-1.5">
                <Label>{t("tasks.category")}</Label>
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <Select value={field.value || "none"} onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                      <SelectTrigger>
                        <SelectValue placeholder={t("common.select")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">—</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>{t("tasks.assignee")}</Label>
                <Controller
                  control={control}
                  name="assigneeId"
                  render={({ field }) => (
                    <Select
                      value={field.value || "none"}
                      onValueChange={(value) => field.onChange(value === "none" ? "" : value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("tasks.unassigned")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">{t("tasks.unassigned")}</SelectItem>
                        <SelectItem value={user.id}>{user.name}</SelectItem>
                        {team.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {subtasks.length > 0 && (
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted">{t("tasks.progress")}</p>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[linear-gradient(90deg,#8075FF,#65E6B4)] transition-[width] duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </DialogBody>

          <DialogFooter className="justify-between sm:justify-between">
            {task ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-[#FF9BB1] hover:bg-[#FF7296]/10"
                onClick={async () => {
                  await deleteTask(task.id);
                  onOpenChange(false);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t("common.delete")}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" loading={saving}>
                <Check className="h-4 w-4" />
                {task ? t("tasks.saveTask") : t("tasks.createBtn")}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
