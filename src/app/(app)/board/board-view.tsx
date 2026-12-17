"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { CalendarDays, GripVertical, ListChecks, Plus, Users, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { DueLabel, PriorityPill, TagChip } from "@/components/tasks/task-meta";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { STATUS_META, TASK_STATUSES, type Task, type TaskStatus } from "@/lib/types";
import { statusLabelKey } from "@/lib/metrics";
import { cn, formatNumber } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function BoardCard({
  task,
  onEdit,
  overlay,
}: {
  task: Task;
  onEdit?: (task: Task) => void;
  overlay?: boolean;
}) {
  const { t } = useI18n();
  const { updateTask, team, categories } = useWorkspace();
  const completedSubtasks = task.subtasks.filter((item) => item.completed).length;
  const assignee = team.find((member) => member.id === task.assigneeId);
  const category = categories.find((item) => item.id === task.categoryId);
  const done = task.status === "COMPLETED";

  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-white/[0.08] bg-[linear-gradient(160deg,rgba(255,255,255,0.055),rgba(255,255,255,0.02))] p-3 transition-all duration-200",
        overlay
          ? "rotate-[1.5deg] scale-[1.03] border-[#8075FF]/45 shadow-[0_28px_60px_-24px_rgba(0,0,0,0.85)]"
          : "hover:border-white/16 hover:shadow-[0_16px_36px_-24px_rgba(0,0,0,0.8)]",
      )}
    >
      <div className="flex items-start gap-1.5">
        <span
          aria-hidden
          className="mt-0.5 cursor-grab rounded p-0.5 text-muted/30 opacity-0 transition group-hover:opacity-100"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </span>
        <button
          type="button"
          onClick={() => void updateTask(task.id, { status: done ? "TODO" : "COMPLETED" })}
          aria-label={t("tasks.toggleStatus", { title: task.title })}
          aria-pressed={done}
          className={cn(
            "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border transition",
            done
              ? "border-transparent bg-[#65E6B4] text-[#0F2C23]"
              : "border-white/25 text-transparent hover:border-[#65E6B4]",
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        </button>
        <button
          type="button"
          onClick={() => onEdit?.(task)}
          className={cn(
            "flex-1 text-start text-[12.5px] font-medium leading-snug transition hover:text-[#D3CFFF]",
            done ? "text-muted line-through" : "text-fg",
          )}
        >
          {task.title}
        </button>
      </div>

      {task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 ps-5">
          {task.tags.slice(0, 3).map((tag) => (
            <TagChip key={tag} tag={tag} />
          ))}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 ps-5">
        <PriorityPill priority={task.priority} />
        {task.dueDate && <DueLabel task={task} />}
        {task.subtasks.length > 0 && (
          <span className="flex items-center gap-0.5 text-[10px] text-muted">
            <ListChecks className="h-3 w-3" />
            {completedSubtasks}/{task.subtasks.length}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2 ps-5">
        <span className="flex min-w-0 items-center gap-1.5">
          {assignee ? (
            <Avatar name={assignee.name} color={assignee.avatarColor} size={20} />
          ) : (
            <span className="grid h-5 w-5 place-items-center rounded-full border border-dashed border-white/20 text-[7px] text-muted">
              ?
            </span>
          )}
          <span className="truncate text-[9.5px] text-muted">
            {assignee?.name ?? t("tasks.unassigned")}
          </span>
        </span>
        {category && (
          <span className="flex items-center gap-1 text-[9px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: category.color }} />
            <span className="max-w-[86px] truncate">{category.name}</span>
          </span>
        )}
      </div>
    </div>
  );
}

function DraggableCard({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });
  const { t } = useI18n();

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={t("board.dragCard", { title: task.title })}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        "touch-none cursor-grab rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70 active:cursor-grabbing",
        isDragging && "opacity-40",
      )}
    >
      <BoardCard task={task} onEdit={onEdit} />
    </div>
  );
}

function Column({
  status,
  tasks,
  onAdd,
  onEdit,
}: {
  status: TaskStatus;
  tasks: Task[];
  onAdd: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
}) {
  const { t } = useI18n();
  const { setNodeRef, isOver } = useDroppable({ id: status, data: { status } });
  const meta = STATUS_META[status];

  return (
    <section
      ref={setNodeRef}
      aria-label={t(statusLabelKey(status))}
      className={cn(
        "flex min-h-[420px] w-[290px] shrink-0 flex-col rounded-3xl border p-2.5 transition-colors duration-200 lg:w-auto lg:shrink",
        isOver
          ? "border-[#8075FF]/50 bg-[#8075FF]/[0.07]"
          : "border-white/[0.07] bg-white/[0.018]",
      )}
    >
      <header className="flex items-center gap-2 px-1.5 pb-2.5 pt-1">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: meta.dot, boxShadow: `0 0 10px ${meta.dot}80` }}
        />
        <h2 className="text-[12px] font-semibold tracking-tight text-fg">
          {t(statusLabelKey(status))}
        </h2>
        <span className="tabular rounded-full border border-white/10 bg-white/[0.05] px-1.5 text-[9.5px] text-muted">
          {formatNumber(tasks.length, "en")}
        </span>
        <button
          type="button"
          onClick={() => onAdd(status)}
          aria-label={t("board.addTo", { status: t(statusLabelKey(status)) })}
          className="ms-auto grid h-6 w-6 place-items-center rounded-lg text-muted/60 transition hover:bg-white/[0.07] hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/60"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </header>

      <div className="flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto scroll-area pe-0.5">
        {tasks.map((task) => (
          <DraggableCard key={task.id} task={task} onEdit={onEdit} />
        ))}
        {tasks.length === 0 && (
          <div
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-3 py-8 text-center transition",
              isOver ? "border-[#8075FF]/45 bg-[#8075FF]/[0.06]" : "border-white/10",
            )}
          >
            <CalendarDays className="h-4 w-4 text-muted/40" />
            <p className="text-[10.5px] text-muted">{isOver ? t("board.dropHere") : t("board.empty")}</p>
          </div>
        )}
        <button
          type="button"
          onClick={() => onAdd(status)}
          className="flex items-center justify-center gap-1 rounded-xl border border-dashed border-white/[0.08] py-1.5 text-[10.5px] text-muted/70 transition hover:border-[#8075FF]/35 hover:text-fg"
        >
          <Plus className="h-3 w-3" />
          {t("board.addTask")}
        </button>
      </div>
    </section>
  );
}

export function BoardView() {
  const { t, locale } = useI18n();
  const { tasks, team, updateTask, categories } = useWorkspace();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [assignee, setAssignee] = useState<string>("all");
  const [project, setProject] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("TODO");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const visible = useMemo(
    () =>
      tasks.filter(
        (task) =>
          !task.archived &&
          (assignee === "all" || task.assigneeId === assignee) &&
          (project === "all" || task.categoryId === project),
      ),
    [tasks, assignee, project],
  );

  const columns = useMemo(
    () => TASK_STATUSES.map((status) => ({ status, tasks: visible.filter((task) => task.status === status) })),
    [visible],
  );

  const activeTask = activeId ? tasks.find((task) => task.id === activeId) ?? null : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const task = tasks.find((item) => item.id === active.id);
    if (!task) return;
    const overId = String(over.id);
    const targetStatus = (TASK_STATUSES as readonly string[]).includes(overId)
      ? (overId as TaskStatus)
      : tasks.find((item) => item.id === overId)?.status;
    if (!targetStatus || targetStatus === task.status) return;
    void updateTask(task.id, { status: targetStatus });
    toast.success(t("board.moved", { status: t(statusLabelKey(targetStatus)) }));
  };

  const openCreate = (status: TaskStatus) => {
    setEditing(null);
    setDefaultStatus(status);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("board.title")}
        subtitle={t("board.subtitle")}
        actions={
          <>
            <div className="hidden items-center gap-1.5 md:flex">
              <Select value={assignee} onValueChange={setAssignee}>
                <SelectTrigger className="h-9 w-[150px] text-[11.5px]">
                  <Users className="me-1 h-3.5 w-3.5 text-muted" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("board.filterAssignee")}</SelectItem>
                  {team.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={project} onValueChange={setProject}>
                <SelectTrigger className="h-9 w-[150px] text-[11.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("tasks.category")}</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(assignee !== "all" || project !== "all") && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-[11px]"
                  onClick={() => {
                    setAssignee("all");
                    setProject("all");
                  }}
                >
                  <X className="h-3 w-3" />
                  {t("board.clearFilter")}
                </Button>
              )}
            </div>
            <Button size="md" onClick={() => openCreate("TODO")}>
              <Plus className="h-4 w-4" />
              {t("board.addTask")}
            </Button>
          </>
        }
      />

      <p className="px-1 text-[11px] text-muted">
        {t("board.hint")} · {t("board.count", { count: formatNumber(visible.length, locale) })}
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-3 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {columns.map((column) => (
            <Column
              key={column.status}
              status={column.status}
              tasks={column.tasks}
              onAdd={openCreate}
              onEdit={(task) => {
                setEditing(task);
                setDialogOpen(true);
              }}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.22,1,0.36,1)" }}>
          {activeTask ? <BoardCard task={activeTask} overlay /> : null}
        </DragOverlay>
      </DndContext>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editing}
        defaultStatus={defaultStatus}
      />
    </div>
  );
}
