export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "REVIEW", "COMPLETED"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export type Locale = "en" | "fa";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string | null;
  dueDate: string | null;
  completedAt: string | null;
  tags: string[];
  subtasks: Subtask[];
  categoryId: string | null;
  assigneeId: string | null;
  archived: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface Category {
  id: string;
  name: string;
  nameFa: string;
  color: string;
  userId: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  pinned: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export type NotificationType =
  | "task_assigned"
  | "task_due"
  | "task_completed"
  | "comment"
  | "mention"
  | "system";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  href: string | null;
  createdAt: string;
  userId: string;
}

export interface Activity {
  id: string;
  action: "created" | "completed" | "updated" | "commented" | "archived" | "restored";
  taskTitle: string;
  actorName: string;
  createdAt: string;
  userId: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  role: string;
  online: boolean;
}

export interface UserSettings {
  theme: "dark" | "light" | "system";
  locale: Locale;
  timezone: string;
  weekStartsOn: 0 | 1 | 6;
  emailNotifications: boolean;
  pushNotifications: boolean;
  taskReminders: boolean;
  weeklyDigest: boolean;
  reduceMotion: boolean;
  compactMode: boolean;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  avatarUrl: string | null;
  avatarColor: string;
  timezone: string;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  plan: "Free" | "Pro" | "Business";
  accent: string;
}

export const STATUS_META: Record<
  TaskStatus,
  { color: string; bg: string; ring: string; dot: string }
> = {
  TODO: {
    color: "var(--status-todo)",
    bg: "rgba(164,167,189,0.14)",
    ring: "rgba(164,167,189,0.32)",
    dot: "#A4A7BD",
  },
  IN_PROGRESS: {
    color: "var(--status-progress)",
    bg: "rgba(53,214,232,0.14)",
    ring: "rgba(53,214,232,0.34)",
    dot: "#35D6E8",
  },
  REVIEW: {
    color: "var(--status-review)",
    bg: "rgba(245,184,92,0.14)",
    ring: "rgba(245,184,92,0.34)",
    dot: "#F5B85C",
  },
  COMPLETED: {
    color: "var(--status-done)",
    bg: "rgba(101,230,180,0.14)",
    ring: "rgba(101,230,180,0.34)",
    dot: "#65E6B4",
  },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { color: string; bg: string; border: string }
> = {
  LOW: { color: "var(--priority-low)", bg: "rgba(139,144,168,0.14)", border: "rgba(139,144,168,0.3)" },
  MEDIUM: { color: "var(--priority-medium)", bg: "rgba(128,117,255,0.16)", border: "rgba(128,117,255,0.34)" },
  HIGH: { color: "var(--priority-high)", bg: "rgba(245,184,92,0.16)", border: "rgba(245,184,92,0.36)" },
  URGENT: { color: "var(--priority-urgent)", bg: "rgba(255,114,150,0.16)", border: "rgba(255,114,150,0.38)" },
};
