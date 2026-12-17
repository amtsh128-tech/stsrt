"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import useSWR, { useSWRConfig } from "swr";
import { toast } from "sonner";
import { apiRequest, fetcher } from "@/lib/fetcher";
import type {
  Activity,
  AppNotification,
  Category,
  Note,
  Task,
  TeamMember,
} from "@/lib/types";
import { useI18n } from "./i18n-provider";

interface WorkspaceContextValue {
  tasks: Task[];
  notes: Note[];
  notifications: AppNotification[];
  activities: Activity[];
  categories: Category[];
  team: TeamMember[];
  isLoading: boolean;
  createTask: (input: Partial<Task>) => Promise<Task | null>;
  updateTask: (id: string, patch: Partial<Task>, options?: { silent?: boolean }) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  bulkAction: (ids: string[], action: "complete" | "reopen" | "archive" | "restore" | "delete") => Promise<void>;
  createNote: (input: Partial<Note>) => Promise<Note | null>;
  updateNote: (id: string, patch: Partial<Note>) => Promise<boolean>;
  deleteNote: (id: string) => Promise<boolean>;
  markAllRead: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  dismissNotification: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const TASKS_KEY = "/api/tasks";
const NOTES_KEY = "/api/notes";
const NOTIFICATIONS_KEY = "/api/notifications";
const ACTIVITIES_KEY = "/api/activities";
const CATEGORIES_KEY = "/api/categories";
const TEAM_KEY = "/api/team";

export function WorkspaceProvider({
  children,
  initialTasks = [],
}: {
  children: ReactNode;
  initialTasks?: Task[];
}) {
  const { t } = useI18n();
  const { mutate } = useSWRConfig();

  const tasksQuery = useSWR<{ tasks: Task[] }>(TASKS_KEY, fetcher, {
    fallbackData: initialTasks.length ? { tasks: initialTasks } : undefined,
    revalidateOnFocus: false,
    keepPreviousData: true,
  });
  const notesQuery = useSWR<{ notes: Note[] }>(NOTES_KEY, fetcher, {
    revalidateOnFocus: false,
    keepPreviousData: true,
  });
  const notificationsQuery = useSWR<{ notifications: AppNotification[] }>(
    NOTIFICATIONS_KEY,
    fetcher,
    { revalidateOnFocus: false, refreshInterval: 0, keepPreviousData: true },
  );
  const activitiesQuery = useSWR<{ activities: Activity[] }>(ACTIVITIES_KEY, fetcher, {
    revalidateOnFocus: false,
    keepPreviousData: true,
  });
  const categoriesQuery = useSWR<{ categories: Category[] }>(CATEGORIES_KEY, fetcher, {
    revalidateOnFocus: false,
    keepPreviousData: true,
  });
  const teamQuery = useSWR<{ team: TeamMember[] }>(TEAM_KEY, fetcher, {
    revalidateOnFocus: false,
    keepPreviousData: true,
  });

  const tasks = useMemo(() => tasksQuery.data?.tasks ?? [], [tasksQuery.data]);
  const notes = useMemo(() => notesQuery.data?.notes ?? [], [notesQuery.data]);
  const notifications = useMemo(
    () => notificationsQuery.data?.notifications ?? [],
    [notificationsQuery.data],
  );
  const activities = useMemo(() => activitiesQuery.data?.activities ?? [], [activitiesQuery.data]);
  const categories = useMemo(() => categoriesQuery.data?.categories ?? [], [categoriesQuery.data]);
  const team = useMemo(() => teamQuery.data?.team ?? [], [teamQuery.data]);

  const refreshSecondary = useCallback(async () => {
    await Promise.all([
      mutate(ACTIVITIES_KEY),
      mutate(NOTIFICATIONS_KEY),
    ]);
  }, [mutate]);

  const createTask = useCallback(
    async (input: Partial<Task>) => {
      try {
        const { task } = await apiRequest<{ task: Task }>(TASKS_KEY, {
          method: "POST",
          json: input,
        });
        await mutate(TASKS_KEY);
        void refreshSecondary();
        toast.success(t("toast.taskCreated"));
        return task;
      } catch {
        toast.error(t("toast.error"));
        return null;
      }
    },
    [mutate, refreshSecondary, t],
  );

  const updateTask = useCallback(
    async (id: string, patch: Partial<Task>, options?: { silent?: boolean }) => {
      const key = TASKS_KEY;
      await mutate(
        key,
        async (current: { tasks: Task[] } | undefined) => {
          try {
            const { task } = await apiRequest<{ task: Task }>(`${TASKS_KEY}/${id}`, {
              method: "PATCH",
              json: patch,
            });
            return {
              tasks: (current?.tasks ?? []).map((item) => (item.id === id ? task : item)),
            };
          } catch {
            throw new Error("update_failed");
          }
        },
        {
          optimisticData: (current: { tasks: Task[] } | undefined) => ({
            tasks: (current?.tasks ?? []).map((item) =>
              item.id === id ? { ...item, ...patch } : item,
            ),
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => {
        toast.error(t("toast.error"));
        void mutate(key);
      });
      if (!options?.silent) {
        void refreshSecondary();
      }
      return true;
    },
    [mutate, refreshSecondary, t],
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const key = TASKS_KEY;
      await mutate(
        key,
        async (current: { tasks: Task[] } | undefined) => {
          await apiRequest(`${TASKS_KEY}/${id}`, { method: "DELETE" });
          return { tasks: (current?.tasks ?? []).filter((item) => item.id !== id) };
        },
        {
          optimisticData: (current: { tasks: Task[] } | undefined) => ({
            tasks: (current?.tasks ?? []).filter((item) => item.id !== id),
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => toast.error(t("toast.error")));
      return true;
    },
    [mutate, t],
  );

  const bulkAction = useCallback(
    async (ids: string[], action: "complete" | "reopen" | "archive" | "restore" | "delete") => {
      try {
        await apiRequest(`${TASKS_KEY}/bulk`, {
          method: "POST",
          json: { ids, action },
        });
        await mutate(TASKS_KEY);
        void refreshSecondary();
        if (action === "delete") toast.success(t("tasks.tasksDeleted", { count: ids.length }));
        else toast.success(t("tasks.tasksUpdated", { count: ids.length }));
      } catch {
        toast.error(t("toast.error"));
      }
    },
    [mutate, refreshSecondary, t],
  );

  const createNote = useCallback(
    async (input: Partial<Note>) => {
      try {
        const { note } = await apiRequest<{ note: Note }>(NOTES_KEY, {
          method: "POST",
          json: input,
        });
        await mutate(NOTES_KEY);
        toast.success(t("notes.created"));
        return note;
      } catch {
        toast.error(t("toast.error"));
        return null;
      }
    },
    [mutate, t],
  );

  const updateNote = useCallback(
    async (id: string, patch: Partial<Note>) => {
      await mutate(
        NOTES_KEY,
        async (current: { notes: Note[] } | undefined) => {
          const { note } = await apiRequest<{ note: Note }>(`${NOTES_KEY}/${id}`, {
            method: "PATCH",
            json: patch,
          });
          return {
            notes: (current?.notes ?? []).map((item) => (item.id === id ? note : item)),
          };
        },
        {
          optimisticData: (current: { notes: Note[] } | undefined) => ({
            notes: (current?.notes ?? []).map((item) =>
              item.id === id ? { ...item, ...patch } : item,
            ),
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => toast.error(t("toast.error")));
      return true;
    },
    [mutate, t],
  );

  const deleteNote = useCallback(
    async (id: string) => {
      await mutate(
        NOTES_KEY,
        async (current: { notes: Note[] } | undefined) => {
          await apiRequest(`${NOTES_KEY}/${id}`, { method: "DELETE" });
          return { notes: (current?.notes ?? []).filter((item) => item.id !== id) };
        },
        {
          optimisticData: (current: { notes: Note[] } | undefined) => ({
            notes: (current?.notes ?? []).filter((item) => item.id !== id),
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => toast.error(t("toast.error")));
      return true;
    },
    [mutate, t],
  );

  const markAllRead = useCallback(async () => {
    await mutate(
      NOTIFICATIONS_KEY,
      async (current: { notifications: AppNotification[] } | undefined) => {
        await apiRequest(`${NOTIFICATIONS_KEY}`, { method: "PATCH" });
        return {
          notifications: (current?.notifications ?? []).map((item) => ({ ...item, read: true })),
        };
      },
      {
        optimisticData: (current: { notifications: AppNotification[] } | undefined) => ({
          notifications: (current?.notifications ?? []).map((item) => ({ ...item, read: true })),
        }),
        rollbackOnError: true,
        revalidate: false,
        populateCache: true,
      },
    ).catch(() => toast.error(t("toast.error")));
    toast.success(t("notifications.allRead"));
  }, [mutate, t]);

  const markRead = useCallback(
    async (id: string) => {
      await mutate(
        NOTIFICATIONS_KEY,
        async (current: { notifications: AppNotification[] } | undefined) => {
          await apiRequest(`${NOTIFICATIONS_KEY}/${id}`, { method: "PATCH", json: { read: true } });
          return {
            notifications: (current?.notifications ?? []).map((item) =>
              item.id === id ? { ...item, read: true } : item,
            ),
          };
        },
        {
          optimisticData: (current: { notifications: AppNotification[] } | undefined) => ({
            notifications: (current?.notifications ?? []).map((item) =>
              item.id === id ? { ...item, read: true } : item,
            ),
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => toast.error(t("toast.error")));
    },
    [mutate, t],
  );

  const dismissNotification = useCallback(
    async (id: string) => {
      await mutate(
        NOTIFICATIONS_KEY,
        async (current: { notifications: AppNotification[] } | undefined) => {
          await apiRequest(`${NOTIFICATIONS_KEY}/${id}`, { method: "DELETE" });
          return {
            notifications: (current?.notifications ?? []).filter((item) => item.id !== id),
          };
        },
        {
          optimisticData: (current: { notifications: AppNotification[] } | undefined) => ({
            notifications: (current?.notifications ?? []).filter((item) => item.id !== id),
          }),
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      ).catch(() => toast.error(t("toast.error")));
    },
    [mutate, t],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      mutate(TASKS_KEY),
      mutate(NOTES_KEY),
      mutate(NOTIFICATIONS_KEY),
      mutate(ACTIVITIES_KEY),
      mutate(CATEGORIES_KEY),
      mutate(TEAM_KEY),
    ]);
  }, [mutate]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      tasks,
      notes,
      notifications,
      activities,
      categories,
      team,
      isLoading: tasksQuery.isLoading,
      createTask,
      updateTask,
      deleteTask,
      bulkAction,
      createNote,
      updateNote,
      deleteNote,
      markAllRead,
      markRead,
      dismissNotification,
      refresh,
    }),
    [
      tasks,
      notes,
      notifications,
      activities,
      categories,
      team,
      tasksQuery.isLoading,
      createTask,
      updateTask,
      deleteTask,
      bulkAction,
      createNote,
      updateNote,
      deleteNote,
      markAllRead,
      markRead,
      dismissNotification,
      refresh,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}
