import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  buildDatabase,
  DEFAULT_SETTINGS,
  DEMO_USER_ID,
  demoWorkspace,
  seedNewUser,
  type Database,
  type SessionRecord,
  type StoredUser,
} from "./seed";
import type {
  Activity,
  AppNotification,
  Category,
  Note,
  PublicUser,
  Task,
  UserSettings,
} from "./types";

const DATA_DIR = process.env.TASKFLOW_DATA_DIR ?? path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "taskflow.json");

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, salt, hash] = stored.split(":");
    if (scheme !== "scrypt" || !salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

function ensureStore(): Database {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as Database;
      if (parsed && parsed.meta && Array.isArray(parsed.users)) return parsed;
    }
  } catch (error) {
    console.error("[taskflow] failed to read store, reseeding", error);
  }
  const fresh = buildDatabase(hashPassword("demo1234"));
  persist(fresh);
  return fresh;
}

function persist(db: Database) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
  } catch (error) {
    console.error("[taskflow] failed to persist store", error);
  }
}

export function readDb(): Database {
  return ensureStore();
}

export function mutateDb<T>(mutator: (db: Database) => T): T {
  const db = ensureStore();
  const result = mutator(db);
  persist(db);
  return result;
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _passwordHash, isDemoTeam: _isDemoTeam, ...rest } = user;
  return rest;
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  return readDb().users.find((user) => user.email.toLowerCase() === normalized);
}

export function findUserById(id: string): StoredUser | undefined {
  return readDb().users.find((user) => user.id === id);
}

export function createSession(userId: string, ttlDays = 30): SessionRecord {
  const token = crypto.randomBytes(32).toString("hex");
  const session: SessionRecord = {
    token,
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + ttlDays * 86400000).toISOString(),
  };
  mutateDb((db) => {
    db.sessions = db.sessions
      .filter((item) => new Date(item.expiresAt).getTime() > Date.now())
      .filter((item) => item.userId !== userId || item.token.length > 0)
      .slice(-40);
    db.sessions.push(session);
  });
  return session;
}

export function getSessionUser(token: string | undefined): PublicUser | null {
  if (!token) return null;
  const db = readDb();
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    mutateDb((current) => {
      current.sessions = current.sessions.filter((item) => item.token !== token);
    });
    return null;
  }
  const user = db.users.find((item) => item.id === session.userId);
  return user ? toPublicUser(user) : null;
}

export function deleteSession(token: string | undefined) {
  if (!token) return;
  mutateDb((db) => {
    db.sessions = db.sessions.filter((item) => item.token !== token);
  });
}

export function clearOtherSessions(userId: string, keepToken: string) {
  mutateDb((db) => {
    db.sessions = db.sessions.filter(
      (item) => item.userId !== userId || item.token === keepToken,
    );
  });
}

export function getSettings(userId: string): UserSettings {
  return readDb().settings[userId] ?? { ...DEFAULT_SETTINGS };
}

export function saveSettings(userId: string, patch: Partial<UserSettings>): UserSettings {
  return mutateDb((db) => {
    const current = db.settings[userId] ?? { ...DEFAULT_SETTINGS };
    const next = { ...current, ...patch };
    db.settings[userId] = next;
    return next;
  });
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
  locale?: "en" | "fa";
}): { user: PublicUser; token: string } | { error: "email_taken" } {
  const existing = findUserByEmail(input.email);
  if (existing) return { error: "email_taken" };

  const now = new Date();
  const id = `usr_${crypto.randomBytes(6).toString("hex")}`;
  const user: StoredUser = {
    id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    jobTitle: "Product Professional",
    avatarUrl: null,
    avatarColor: "#8075FF",
    timezone: "Europe/Stockholm",
    createdAt: now.toISOString(),
    passwordHash: hashPassword(input.password),
  };

  const seeded = seedNewUser(id, user.name);

  mutateDb((db) => {
    db.users.push(user);
    db.tasks.push(...seeded.tasks);
    db.notes.push(...seeded.notes);
    db.notifications.push(...seeded.notifications);
    db.activities.push(...seeded.activities);
    db.categories.push(...seeded.categories);
    db.settings[id] = { ...DEFAULT_SETTINGS, locale: input.locale ?? "en" };
  });

  const session = createSession(id);
  return { user: toPublicUser(user), token: session.token };
}

export function createTask(userId: string, input: Partial<Task>): Task {
  const now = new Date().toISOString();
  const order = readDb().tasks.filter((task) => task.userId === userId).length;
  const task: Task = {
    id: `tsk_${crypto.randomBytes(8).toString("hex")}`,
    title: input.title?.trim() || "Untitled task",
    description: input.description?.trim() ?? "",
    status: input.status ?? "TODO",
    priority: input.priority ?? "MEDIUM",
    startDate: input.startDate ?? null,
    dueDate: input.dueDate ?? null,
    completedAt: input.status === "COMPLETED" ? now : null,
    tags: input.tags ?? [],
    subtasks: input.subtasks ?? [],
    categoryId: input.categoryId ?? null,
    assigneeId: input.assigneeId ?? userId,
    archived: false,
    order,
    createdAt: now,
    updatedAt: now,
    userId,
  };
  mutateDb((db) => {
    db.tasks.push(task);
    db.activities.unshift({
      id: `act_${crypto.randomBytes(6).toString("hex")}`,
      action: "created",
      taskTitle: task.title,
      actorName: "",
      createdAt: now,
      userId,
    });
    db.activities = db.activities.slice(0, 60);
  });
  return task;
}

export function updateTask(
  userId: string,
  taskId: string,
  patch: Partial<Task>,
): Task | null {
  return mutateDb((db) => {
    const task = db.tasks.find((item) => item.id === taskId && item.userId === userId);
    if (!task) return null;
    const previousStatus = task.status;
    Object.assign(task, patch, { id: task.id, userId: task.userId });
    if (patch.status && patch.status !== previousStatus) {
      task.completedAt =
        patch.status === "COMPLETED"
          ? patch.completedAt ?? new Date().toISOString()
          : null;
      if (patch.status === "COMPLETED") {
        db.activities.unshift({
          id: `act_${crypto.randomBytes(6).toString("hex")}`,
          action: "completed",
          taskTitle: task.title,
          actorName: "",
          createdAt: new Date().toISOString(),
          userId,
        });
        db.activities = db.activities.slice(0, 60);
      }
    }
    task.updatedAt = new Date().toISOString();
    return task;
  });
}

export function deleteTask(userId: string, taskId: string): boolean {
  return mutateDb((db) => {
    const before = db.tasks.length;
    db.tasks = db.tasks.filter((item) => !(item.id === taskId && item.userId === userId));
    return db.tasks.length < before;
  });
}

export function bulkUpdateTasks(
  userId: string,
  ids: string[],
  patch: Partial<Task> | { archive: boolean } | { delete: true },
): number {
  return mutateDb((db) => {
    let changed = 0;
    const set = new Set(ids);
    if ("delete" in patch && patch.delete) {
      const before = db.tasks.length;
      db.tasks = db.tasks.filter((task) => !(task.userId === userId && set.has(task.id)));
      return before - db.tasks.length;
    }
    for (const task of db.tasks) {
      if (task.userId !== userId || !set.has(task.id)) continue;
      if ("archive" in patch && typeof patch.archive === "boolean") {
        task.archived = patch.archive;
      } else {
        const fields = patch as Partial<Task>;
        Object.assign(task, fields);
        if (fields.status === "COMPLETED") task.completedAt = new Date().toISOString();
        else if (fields.status) task.completedAt = null;
      }
      task.updatedAt = new Date().toISOString();
      changed += 1;
    }
    return changed;
  });
}

export function listNotes(userId: string): Note[] {
  return readDb().notes.filter((note) => note.userId === userId);
}

export function createNote(userId: string, input: Partial<Note>): Note {
  const now = new Date().toISOString();
  const note: Note = {
    id: `note_${crypto.randomBytes(8).toString("hex")}`,
    title: input.title ?? "",
    content: input.content ?? "",
    color: input.color ?? "violet",
    pinned: input.pinned ?? false,
    tags: input.tags ?? [],
    createdAt: now,
    updatedAt: now,
    userId,
  };
  mutateDb((db) => {
    db.notes.unshift(note);
  });
  return note;
}

export function updateNote(userId: string, noteId: string, patch: Partial<Note>): Note | null {
  return mutateDb((db) => {
    const note = db.notes.find((item) => item.id === noteId && item.userId === userId);
    if (!note) return null;
    Object.assign(note, patch, { id: note.id, userId: note.userId });
    note.updatedAt = new Date().toISOString();
    return note;
  });
}

export function deleteNote(userId: string, noteId: string): boolean {
  return mutateDb((db) => {
    const before = db.notes.length;
    db.notes = db.notes.filter((item) => !(item.id === noteId && item.userId === userId));
    return db.notes.length < before;
  });
}

export function listNotifications(userId: string): AppNotification[] {
  return readDb()
    .notifications.filter((item) => item.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function updateNotification(
  userId: string,
  notificationId: string,
  patch: Partial<AppNotification>,
): AppNotification | null {
  return mutateDb((db) => {
    const item = db.notifications.find(
      (note) => note.id === notificationId && note.userId === userId,
    );
    if (!item) return null;
    Object.assign(item, patch);
    return item;
  });
}

export function markAllNotificationsRead(userId: string): number {
  return mutateDb((db) => {
    let changed = 0;
    for (const item of db.notifications) {
      if (item.userId === userId && !item.read) {
        item.read = true;
        changed += 1;
      }
    }
    return changed;
  });
}

export function deleteNotification(userId: string, notificationId: string): boolean {
  return mutateDb((db) => {
    const before = db.notifications.length;
    db.notifications = db.notifications.filter(
      (item) => !(item.id === notificationId && item.userId === userId),
    );
    return db.notifications.length < before;
  });
}

export function listActivities(userId: string): Activity[] {
  return readDb()
    .activities.filter((item) => item.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 40);
}

export function listCategories(userId: string): Category[] {
  return readDb().categories.filter((item) => item.userId === userId);
}

export function updateUserRecord(
  userId: string,
  patch: Partial<PublicUser> & { passwordHash?: string },
): PublicUser | null {
  return mutateDb((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) return null;
    const { passwordHash, ...publicPatch } = patch;
    Object.assign(user, publicPatch);
    if (passwordHash) user.passwordHash = passwordHash;
    return toPublicUser(user);
  });
}

export function resetUserWorkspace(userId: string): void {
  mutateDb((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) return;
    const seeded =
      userId === DEMO_USER_ID
        ? demoWorkspace(userId, user.name)
        : seedNewUser(userId, user.name);
    db.tasks = db.tasks.filter((task) => task.userId !== userId);
    db.notes = db.notes.filter((note) => note.userId !== userId);
    db.notifications = db.notifications.filter((item) => item.userId !== userId);
    db.activities = db.activities.filter((item) => item.userId !== userId);
    db.categories = db.categories.filter((item) => item.userId !== userId);
    db.tasks.push(...seeded.tasks);
    db.notes.push(...seeded.notes);
    db.notifications.push(...seeded.notifications);
    db.activities.push(...seeded.activities);
    db.categories.push(...seeded.categories);
  });
}

export function deleteUserRecord(userId: string): void {
  mutateDb((db) => {
    db.users = db.users.filter((item) => item.id !== userId);
    db.sessions = db.sessions.filter((item) => item.userId !== userId);
    db.tasks = db.tasks.filter((item) => item.userId !== userId);
    db.notes = db.notes.filter((item) => item.userId !== userId);
    db.notifications = db.notifications.filter((item) => item.userId !== userId);
    db.activities = db.activities.filter((item) => item.userId !== userId);
    db.categories = db.categories.filter((item) => item.userId !== userId);
    delete db.settings[userId];
  });
}
