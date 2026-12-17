"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MoreHorizontal,
  NotebookPen,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { NOTE_COLORS } from "@/lib/constants";
import { cn, formatNumber, formatRelativeTime } from "@/lib/utils";
import type { Note } from "@/lib/types";

export function NotesView() {
  const { t, locale } = useI18n();
  const { notes, createNote, updateNote, deleteNote } = useWorkspace();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState("violet");
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setContent("");
    setColor("violet");
    setPinned(false);
    setDialogOpen(true);
  };

  const openEdit = (note: Note) => {
    setEditing(note);
    setTitle(note.title);
    setContent(note.content);
    setColor(note.color);
    setPinned(note.pinned);
    setDialogOpen(true);
  };

  useEffect(() => {
    if (searchParams.get("compose") === "1") {
      openCreate();
      router.replace("/notes");
    }
    const noteId = searchParams.get("note");
    if (noteId) {
      const match = notes.find((note) => note.id === noteId);
      if (match) openEdit(match);
      router.replace("/notes");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, notes]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return notes
      .filter(
        (note) =>
          !needle ||
          note.title.toLowerCase().includes(needle) ||
          note.content.toLowerCase().includes(needle) ||
          note.tags.some((tag) => tag.toLowerCase().includes(needle)),
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [notes, query]);

  const pinnedNotes = filtered.filter((note) => note.pinned);
  const otherNotes = filtered.filter((note) => !note.pinned);

  const save = async () => {
    if (!title.trim() && !content.trim()) return;
    setSaving(true);
    if (editing) {
      await updateNote(editing.id, { title: title.trim(), content, color, pinned });
      toast.success(t("notes.updated"));
    } else {
      await createNote({ title: title.trim(), content, color, pinned });
    }
    setSaving(false);
    setDialogOpen(false);
  };

  const togglePin = async (note: Note) => {
    await updateNote(note.id, { pinned: !note.pinned });
    toast.success(note.pinned ? t("notes.unpinnedToast") : t("notes.pinnedToast"));
  };

  const NoteCard = ({ note }: { note: Note }) => {
    const tone = NOTE_COLORS[note.color] ?? NOTE_COLORS.violet;
    const words = note.content.trim() ? note.content.trim().split(/\s+/).length : 0;
    return (
      <article
        className="group relative flex flex-col overflow-hidden rounded-3xl border p-4 transition-all duration-300 hover:-translate-y-0.5"
        style={{
          borderColor: `${tone.accent}28`,
          background: `linear-gradient(160deg, ${tone.glow}, rgba(255,255,255,0.02) 58%)`,
          boxShadow: "var(--glass-shadow)",
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => openEdit(note)}
            className="min-w-0 flex-1 text-start"
          >
            <h3 className="truncate text-[13px] font-semibold text-fg">
              {note.title || t("notes.untitled")}
            </h3>
          </button>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => void togglePin(note)}
              aria-label={note.pinned ? t("notes.unpin") : t("notes.pin")}
              aria-pressed={note.pinned}
              className={cn(
                "grid h-6 w-6 place-items-center rounded-lg transition",
                note.pinned
                  ? "text-[#F9CE8E]"
                  : "text-muted/40 opacity-0 hover:text-fg group-hover:opacity-100 focus-visible:opacity-100",
              )}
            >
              <Pin className={cn("h-3.5 w-3.5", note.pinned && "fill-current")} />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={t("a11y.moreOptions")}
                  className="grid h-6 w-6 place-items-center rounded-lg text-muted/50 transition hover:bg-white/10 hover:text-fg"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openEdit(note)}>
                  <Pencil className="h-3.5 w-3.5" />
                  {t("common.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void togglePin(note)}>
                  {note.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  {note.pinned ? t("notes.unpin") : t("notes.pin")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onClick={() => setDeleteTarget(note)}>
                  <Trash2 className="h-3.5 w-3.5" />
                  {t("common.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openEdit(note)}
          className="mt-2 flex-1 text-start"
        >
          <p className="line-clamp-5 whitespace-pre-line text-[11.5px] leading-relaxed text-muted">
            {note.content || t("notes.bodyPlaceholder")}
          </p>
        </button>

        {note.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border px-1.5 py-0.5 text-[9px] font-medium"
                style={{ borderColor: `${tone.accent}30`, color: tone.accent, background: `${tone.accent}12` }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <p className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-2 text-[9.5px] text-muted/70">
          <span>{t("notes.words", { count: formatNumber(words, locale) })}</span>
          <span>{t("notes.edited", { time: formatRelativeTime(note.updatedAt, locale) })}</span>
        </p>
      </article>
    );
  };

  return (
    <div className="space-y-4 pb-8">
      <PageHeader
        eyebrow={t("nav.main")}
        title={t("notes.title")}
        subtitle={t("notes.subtitle")}
        actions={
          <Button size="md" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t("notes.new")}
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("notes.search")}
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
        <span className="text-[11px] text-muted">
          {t("notes.count", { count: formatNumber(filtered.length, locale) })}
        </span>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#C9C3FF]">
            <NotebookPen className="h-6 w-6" />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-fg">
              {query ? t("notes.noResults") : t("notes.empty")}
            </p>
            <p className="mt-1 text-[11.5px] text-muted">
              {query ? t("notes.emptyPinned") : t("notes.emptyBody")}
            </p>
          </div>
          {!query && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              {t("notes.new")}
            </Button>
          )}
        </Card>
      ) : (
        <>
          {pinnedNotes.length > 0 && (
            <section>
              <div className="mb-2 flex items-center gap-1.5 px-1">
                <Pin className="h-3 w-3 text-[#F9CE8E]" />
                <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {t("notes.pinned")}
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {pinnedNotes.map((note) => (
                  <NoteCard key={note.id} note={note} />
                ))}
              </div>
            </section>
          )}

          {otherNotes.length > 0 && (
            <section>
              {pinnedNotes.length > 0 && (
                <div className="mb-2 mt-5 px-1">
                  <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {t("notes.all")}
                  </h2>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {otherNotes.map((note) => (
                  <NoteCard key={note.id} note={note} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editing ? t("common.edit") : t("notes.new")}</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="note-title">{t("common.title")}</Label>
              <Input
                id="note-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t("notes.newTitlePlaceholder")}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="note-content">{t("common.description")}</Label>
                <span className="text-[9.5px] text-muted">{t("notes.editorHint")}</span>
              </div>
              <Textarea
                id="note-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={t("notes.bodyPlaceholder")}
                className="min-h-[240px] text-[12.5px] leading-relaxed"
              />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <Label>{t("notes.color")}</Label>
                <div className="flex gap-1.5">
                  {Object.entries(NOTE_COLORS).map(([key, tone]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setColor(key)}
                      aria-label={tone.label}
                      aria-pressed={color === key}
                      className={cn(
                        "h-7 w-7 rounded-full border-2 transition",
                        color === key ? "scale-110 border-white/70" : "border-transparent hover:scale-105",
                      )}
                      style={{ background: tone.accent }}
                    />
                  ))}
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted">
                {t("notes.pin")}
                <Switch checked={pinned} onCheckedChange={setPinned} />
              </label>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={() => void save()} loading={saving} disabled={!title.trim() && !content.trim()}>
              {editing ? t("common.saveChanges") : t("notes.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={t("notes.deleteTitle")}
        description={t("notes.deleteBody", { title: deleteTarget?.title || t("notes.untitled") })}
        confirmLabel={t("common.delete")}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteNote(deleteTarget.id);
          toast.success(t("notes.deleted"));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
