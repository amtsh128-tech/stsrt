"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Filter,
  LayoutGrid,
  ListTodo,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { TaskRow } from "@/components/tasks/task-row";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskPriority, type TaskStatus } from "@/lib/types";
import { priorityLabelKey, statusLabelKey, isOverdue } from "@/lib/metrics";
import { cn, formatNumber } from "@/lib/utils";

type SortKey = "due" | "priority" | "created" | "updated" | "title" | "manual";
const PRIORITY_ORDER: Record<TaskPriority, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
const TASK_PAGE_SIZE = 20;

export function TasksView() {
  const { t, locale } = useI18n();
  const { tasks, bulkAction } = useWorkspace();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<TaskStatus | "all">("all");
  const [priority, setPriority] = useState<TaskPriority | "all">("all");
  const [tags, setTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("due");
  const [tab, setTab] = useState<"active" | "archived">("active");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(TASK_PAGE_SIZE);

  // Deep links: /tasks?compose=1, ?task=id, ?status=..., ?filter=overdue, ?tag=...
  useEffect(() => {
    if (searchParams.get("compose") === "1") {
      setEditing(null);
      setDialogOpen(true);
      router.replace("/tasks");
    }
    const taskId = searchParams.get("task");
    if (taskId) {
      const match = tasks.find((task) => task.id === taskId);
      if (match) {
        setEditing(match);
        setDialogOpen(true);
      }
      router.replace("/tasks");
    }
    const statusParam = searchParams.get("status");
    if (statusParam && (TASK_STATUSES as readonly string[]).includes(statusParam)) {
      setStatus(statusParam as TaskStatus);
      router.replace("/tasks");
    }
    if (searchParams.get("filter") === "overdue") {
      setOverdueOnly(true);
      router.replace("/tasks");
    }
    const tagParam = searchParams.get("tag");
    if (tagParam) {
      setTags([tagParam]);
      router.replace("/tasks");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, tasks]);

  useEffect(() => {
    setVisibleCount(TASK_PAGE_SIZE);
  }, [query, status, priority, tags, sort, tab, overdueOnly]);

  const allTags = useMemo(
    () => Array.from(new Set(tasks.flatMap((task) => task.tags))).sort(),
    [tasks],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (tab === "active" ? task.archived : !task.archived) return false;
      if (status !== "all" && task.status !== status) return false;
      if (priority !== "all" && task.priority !== priority) return false;
      if (tags.length && !tags.every((tag) => task.tags.includes(tag))) return false;
      if (overdueOnly && !isOverdue(task)) return false;
      if (!needle) return true;
      return (
        task.title.toLowerCase().includes(needle) ||
        task.description.toLowerCase().includes(needle) ||
        task.tags.some((tag) => tag.toLowerCase().includes(needle))
      );
    });

    return list.sort((a, b) => {
      switch (sort) {
        case "due":
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case "priority":
          return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        case "created":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "updated":
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return a.order - b.order;
      }
    });
  }, [tasks, tab, status, priority, tags, overdueOnly, query, sort]);

  const activeFilters = (status !== "all" ? 1 : 0) + (priority !== "all" ? 1 : 0) + tags.length + (overdueOnly ? 1 : 0);
  const counts = {
    active: tasks.filter((task) => !task.archived).length,
    archived: tasks.filter((task) => task.archived).length,
  };

  const toggleSelect = (id: string, checked: boolean) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const runBulk = async (action: "complete" | "reopen" | "archive" | "restore" | "delete") => {
    setBulkLoading(true);
    await bulkAction(Array.from(selected), action);
    setSelected(new Set());
    setBulkLoading(false);
    setConfirmBulkDelete(false);
  };

  const clearFilters = () => {
    setStatus("all");
    setPriority("all");
    setTags([]);
    setOverdueOnly(false);
    setQuery("");
  };

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("tasks.title")}
        subtitle={t("tasks.subtitle")}
        actions={
          <>
            <Button asChild variant="secondary" size="md">
              <Link href="/board">
                <LayoutGrid className="h-4 w-4" />
                {t("nav.board")}
              </Link>
            </Button>
            <Button size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              {t("tasks.new")}
            </Button>
          </>
        }
      />

      <Card className="p-3 md:p-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("tasks.searchPlaceholder")}
                aria-label={t("common.search")}
                className="h-9 ps-9 pe-8 text-[12.5px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("common.clear")}
                  className="absolute end-2 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded text-muted hover:text-fg"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <Tabs value={tab} onValueChange={(value) => setTab(value as "active" | "archived")}>
              <TabsList>
                <TabsTrigger value="active">
                  {t("tasks.activeTasks")}
                  <span className="tabular ms-1 rounded-full bg-white/10 px-1.5 text-[9.5px]">
                    {formatNumber(counts.active, locale)}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="archived">
                  {t("tasks.archivedTab")}
                  <span className="tabular ms-1 rounded-full bg-white/10 px-1.5 text-[9.5px]">
                    {formatNumber(counts.archived, locale)}
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-[10.5px] font-medium uppercase tracking-wider text-muted/70">
              <SlidersHorizontal className="h-3 w-3" />
              {t("tasks.filters")}
            </span>

            <Select value={status} onValueChange={(value) => setStatus(value as TaskStatus | "all")}>
              <SelectTrigger className="h-8 w-[132px] rounded-lg text-[11.5px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("tasks.allStatuses")}</SelectItem>
                {TASK_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(statusLabelKey(item))}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priority} onValueChange={(value) => setPriority(value as TaskPriority | "all")}>
              <SelectTrigger className="h-8 w-[128px] rounded-lg text-[11.5px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("tasks.allPriorities")}</SelectItem>
                {TASK_PRIORITIES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(priorityLabelKey(item))}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition",
                    tags.length
                      ? "border-[#8075FF]/40 bg-[#8075FF]/12 text-fg"
                      : "border-white/10 bg-white/[0.045] text-muted hover:text-fg",
                  )}
                >
                  <Filter className="h-3 w-3" />
                  {tags.length ? `${t("common.tags")} · ${tags.length}` : t("tasks.allTags")}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="max-h-64 overflow-y-auto">
                <DropdownMenuLabel>{t("common.tags")}</DropdownMenuLabel>
                {allTags.length === 0 && (
                  <p className="px-2.5 py-2 text-[11px] text-muted">{t("common.noResults")}</p>
                )}
                {allTags.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={tags.includes(tag)}
                    onCheckedChange={(checked) =>
                      setTags((previous) =>
                        checked ? [...previous, tag] : previous.filter((item) => item !== tag),
                      )
                    }
                    onSelect={(event) => event.preventDefault()}
                  >
                    {tag}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              onClick={() => setOverdueOnly((previous) => !previous)}
              aria-pressed={overdueOnly}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition",
                overdueOnly
                  ? "border-[#FF7296]/40 bg-[#FF7296]/12 text-[#FF9BB1]"
                  : "border-white/10 bg-white/[0.045] text-muted hover:text-fg",
              )}
            >
              {t("tasks.overdueFilter")}
            </button>

            <div className="ms-auto flex items-center gap-1.5">
              <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
                <SelectTrigger className="h-8 w-[150px] rounded-lg text-[11.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="due">{t("tasks.sortDue")}</SelectItem>
                  <SelectItem value="priority">{t("tasks.sortPriority")}</SelectItem>
                  <SelectItem value="created">{t("tasks.sortCreated")}</SelectItem>
                  <SelectItem value="updated">{t("tasks.sortUpdated")}</SelectItem>
                  <SelectItem value="title">{t("tasks.sortTitle")}</SelectItem>
                  <SelectItem value="manual">{t("tasks.sortManual")}</SelectItem>
                </SelectContent>
              </Select>
              {activeFilters > 0 && (
                <Button variant="ghost" size="sm" className="h-8 text-[11px]" onClick={clearFilters}>
                  <X className="h-3 w-3" />
                  {t("tasks.clearFilters")}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {selected.size > 0 && (
        <div className="sticky top-[76px] z-20 flex animate-fade-up flex-wrap items-center gap-2 rounded-2xl border border-[#8075FF]/40 bg-[#1E2140]/95 p-2.5 shadow-float backdrop-blur-xl">
          <span className="rounded-lg bg-[#8075FF]/20 px-2 py-1 text-[11px] font-semibold text-[#D3CFFF]">
            {t("common.selectedCount", { count: selected.size })}
          </span>
          <Button variant="ghost" size="sm" className="h-7 text-[11px]" loading={bulkLoading} onClick={() => void runBulk("complete")}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t("tasks.markComplete")}
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-[11px]" onClick={() => void runBulk(tab === "archived" ? "restore" : "archive")}>
            {tab === "archived" ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
            {tab === "archived" ? t("tasks.restore") : t("tasks.archive")}
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-[11px] text-[#FF9BB1] hover:bg-[#FF7296]/10" onClick={() => setConfirmBulkDelete(true)}>
            <Trash2 className="h-3.5 w-3.5" />
            {t("tasks.deleteSelected")}
          </Button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="ms-auto flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-muted transition hover:text-fg"
          >
            <X className="h-3 w-3" />
            {t("tasks.clearSelection")}
          </button>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-[11px] text-muted">
            {t("tasks.results", { count: formatNumber(filtered.length, locale) })}
          </p>
          {tab === "archived" && (
            <button
              type="button"
              onClick={() => setTab("active")}
              className="text-[11px] font-medium text-[#C9C3FF] hover:text-white"
            >
              {t("tasks.hideArchived")}
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <Card className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#8075FF]/25 bg-[#8075FF]/10 text-[#C9C3FF]">
              {tab === "archived" ? <Archive className="h-6 w-6" /> : <ListTodo className="h-6 w-6" />}
            </span>
            <div>
              <p className="text-[14px] font-semibold text-fg">
                {tab === "archived"
                  ? t("tasks.archivedEmpty")
                  : query || activeFilters
                    ? t("tasks.noResults")
                    : t("tasks.noTasks")}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-[11.5px] text-muted">
                {tab === "archived"
                  ? t("tasks.archivedEmptyBody")
                  : query || activeFilters
                    ? t("tasks.noResultsBody")
                    : t("tasks.noTasksBody")}
              </p>
            </div>
            {tab === "active" && (
              <div className="flex gap-2">
                {query || activeFilters ? (
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    {t("tasks.clearFilters")}
                  </Button>
                ) : (
                  <Button size="sm" onClick={openCreate}>
                    <Plus className="h-3.5 w-3.5" />
                    {t("tasks.createFirst")}
                  </Button>
                )}
              </div>
            )}
          </Card>
        ) : (
          <div className="space-y-1.5">
            {filtered.slice(0, visibleCount).map((task, index) => (
              <div key={task.id} style={{ animationDelay: `${Math.min(index * 22, 260)}ms` }} className="animate-fade-up">
                <TaskRow
                  task={task}
                  selected={selected.has(task.id)}
                  onSelectChange={(checked) => toggleSelect(task.id, checked)}
                  onEdit={(item) => {
                    setEditing(item);
                    setDialogOpen(true);
                  }}
                />
              </div>
            ))}
            {filtered.length > visibleCount && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
                <p className="text-[11px] text-muted">
                  {t("tasks.showing", {
                    shown: formatNumber(visibleCount, locale),
                    total: formatNumber(filtered.length, locale),
                  })}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleCount((previous) => previous + TASK_PAGE_SIZE)}
                >
                  {t("common.loadMore")}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editing} />
      <ConfirmDialog
        open={confirmBulkDelete}
        onOpenChange={setConfirmBulkDelete}
        title={t("tasks.deleteManyTitle", { count: selected.size })}
        description={t("tasks.deleteManyBody")}
        confirmLabel={t("common.delete")}
        loading={bulkLoading}
        onConfirm={() => runBulk("delete")}
      />
    </div>
  );
}
