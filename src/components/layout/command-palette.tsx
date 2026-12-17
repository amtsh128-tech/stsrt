"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowRight, CornerDownLeft, Languages, Plus, Search, SunMoon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { primaryNav, secondaryNav } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { PRIORITY_META } from "@/lib/types";

interface CommandEntry {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon: React.ReactNode;
  onSelect: () => void;
  keywords?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();
  const { setTheme, resolvedTheme } = useTheme();
  const { tasks, notes } = useWorkspace();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const run = useCallback(
    (action: () => void) => {
      onOpenChange(false);
      window.setTimeout(action, 80);
    },
    [onOpenChange],
  );

  const entries = useMemo<CommandEntry[]>(() => {
    const navEntries: CommandEntry[] = [...primaryNav, ...secondaryNav].map((item) => ({
      id: `nav-${item.href}`,
      label: t(item.labelKey),
      group: t("cmd.pages"),
      icon: <item.icon className="h-4 w-4" />,
      keywords: item.href.replace("/", ""),
      onSelect: () => run(() => router.push(item.href)),
    }));

    const actions: CommandEntry[] = [
      {
        id: "action-new-task",
        label: t("cmd.newTask"),
        hint: "N",
        group: t("cmd.actions"),
        icon: <Plus className="h-4 w-4" />,
        keywords: "create add task",
        onSelect: () => run(() => router.push("/tasks?compose=1")),
      },
      {
        id: "action-new-note",
        label: t("cmd.newNote"),
        group: t("cmd.actions"),
        icon: <Plus className="h-4 w-4" />,
        keywords: "create note writing",
        onSelect: () => run(() => router.push("/notes?compose=1")),
      },
      {
        id: "action-theme",
        label: t("cmd.toggleTheme"),
        group: t("cmd.actions"),
        icon: <SunMoon className="h-4 w-4" />,
        keywords: "dark light mode",
        onSelect: () => run(() => setTheme(resolvedTheme === "light" ? "dark" : "light")),
      },
      {
        id: "action-lang",
        label: t("cmd.toggleLanguage"),
        hint: locale === "en" ? "FA" : "EN",
        group: t("cmd.actions"),
        icon: <Languages className="h-4 w-4" />,
        keywords: "language persian english rtl",
        onSelect: () => run(() => setLocale(locale === "en" ? "fa" : "en")),
      },
      {
        id: "action-report",
        label: t("cmd.exportReport"),
        group: t("cmd.actions"),
        icon: <ArrowRight className="h-4 w-4" />,
        onSelect: () => run(() => router.push("/reports")),
      },
    ];

    const taskEntries: CommandEntry[] = tasks
      .filter((task) => !task.archived)
      .slice(0, 40)
      .map((task) => ({
        id: `task-${task.id}`,
        label: task.title,
        group: t("cmd.tasks"),
        keywords: `${task.tags.join(" ")} ${task.priority}`,
        icon: (
          <span
            className="block h-2 w-2 rounded-full"
            style={{ background: PRIORITY_META[task.priority].color }}
          />
        ),
        onSelect: () => run(() => router.push(`/tasks?task=${task.id}`)),
      }));

    const noteEntries: CommandEntry[] = notes.slice(0, 20).map((note) => ({
      id: `note-${note.id}`,
      label: note.title || t("notes.untitled"),
      group: t("cmd.notes"),
      icon: <span className="block h-2 w-2 rounded-full bg-[#F5B85C]" />,
      keywords: note.content.slice(0, 80),
      onSelect: () => run(() => router.push(`/notes?note=${note.id}`)),
    }));

    const all = [...navEntries, ...actions, ...taskEntries, ...noteEntries];
    if (!query.trim()) {
      return [...navEntries, ...actions, ...taskEntries.slice(0, 4), ...noteEntries.slice(0, 2)];
    }
    const needle = query.trim().toLowerCase();
    return all.filter(
      (entry) =>
        entry.label.toLowerCase().includes(needle) ||
        (entry.keywords ?? "").toLowerCase().includes(needle) ||
        entry.group.toLowerCase().includes(needle),
    );
  }, [locale, notes, query, resolvedTheme, router, run, setLocale, setTheme, t, tasks]);

  const grouped = useMemo(() => {
    const map = new Map<string, { entry: CommandEntry; index: number }[]>();
    entries.forEach((entry, index) => {
      const bucket = map.get(entry.group) ?? [];
      bucket.push({ entry, index });
      map.set(entry.group, bucket);
    });
    return Array.from(map.entries());
  }, [entries]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(entries.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + entries.length) % Math.max(entries.length, 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      entries[activeIndex]?.onSelect();
    }
  };

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>(`[data-cmd-index="${activeIndex}"]`);
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="top-[12%] max-w-2xl translate-y-0 gap-0 p-0"
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">{t("cmd.title")}</DialogTitle>
        <DialogDescription className="sr-only">{t("cmd.placeholder")}</DialogDescription>
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("cmd.placeholder")}
            aria-label={t("cmd.placeholder")}
            role="combobox"
            aria-expanded
            aria-controls="command-results"
            className="h-6 w-full bg-transparent text-[14px] text-fg placeholder:text-muted/70 focus:outline-none"
          />
          <kbd className="rounded-md border border-white/12 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-muted">
            esc
          </kbd>
        </div>

        <div
          ref={listRef}
          id="command-results"
          role="listbox"
          aria-label={t("cmd.title")}
          className="max-h-[420px] overflow-y-auto p-2 scroll-area"
        >
          {entries.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-[13px] font-medium text-fg">{t("cmd.noResults")}</p>
              <p className="mt-1 text-[11px] text-muted">{t("cmd.hint")}</p>
            </div>
          ) : (
            grouped.map(([group, items]) => (
              <div key={group} className="mb-1">
                <p className="px-2.5 pb-1 pt-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                  {group}
                </p>
                {items.map(({ entry, index }) => (
                  <button
                    key={entry.id}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    data-cmd-index={index}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={entry.onSelect}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-[12.5px] transition",
                      index === activeIndex
                        ? "bg-[#8075FF]/18 text-fg"
                        : "text-fg/80 hover:bg-white/[0.05]",
                    )}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-muted">
                      {entry.icon}
                    </span>
                    <span className="flex-1 truncate">{entry.label}</span>
                    {entry.hint && (
                      <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[9.5px] text-muted">
                        {entry.hint}
                      </kbd>
                    )}
                    {index === activeIndex && (
                      <CornerDownLeft className="h-3.5 w-3.5 text-muted" />
                    )}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[10px] text-muted/70">
          <span>{t("cmd.hint")}</span>
          <span className="hidden items-center gap-1 sm:flex">
            <kbd className="rounded border border-white/10 px-1">↑</kbd>
            <kbd className="rounded border border-white/10 px-1">↓</kbd>
            <kbd className="rounded border border-white/10 px-1">↵</kbd>
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
