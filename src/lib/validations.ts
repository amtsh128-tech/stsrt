import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "./types";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "email_required").email("email_invalid"),
  password: z.string().min(1, "password_required"),
  remember: z.boolean().optional().default(true),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "name_required").max(80),
  email: z.string().trim().toLowerCase().email("email_invalid"),
  password: z.string().min(8, "password_min").max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("email_invalid"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "name_required").max(80),
  email: z.string().trim().toLowerCase().email("email_invalid"),
  jobTitle: z.string().trim().max(80).optional().default(""),
  avatarUrl: z.string().max(3_000_000).nullable().optional(),
  timezone: z.string().trim().max(64).optional(),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "password_required"),
    newPassword: z.string().min(8, "password_min").max(200),
    confirmPassword: z.string().min(8, "password_min").max(200),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "password_mismatch",
    path: ["confirmPassword"],
  });

export const subtaskSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1).max(160),
  completed: z.boolean(),
});

export const taskInputSchema = z.object({
  title: z.string().trim().min(1, "title_required").max(180),
  description: z.string().max(4000).optional().default(""),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).optional(),
  subtasks: z.array(subtaskSchema).optional(),
  categoryId: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  archived: z.boolean().optional(),
  order: z.number().optional(),
});

export const taskPatchSchema = taskInputSchema.partial();

export const bulkActionSchema = z.object({
  ids: z.array(z.string()).min(1),
  action: z.enum([
    "complete",
    "reopen",
    "archive",
    "restore",
    "delete",
    "priority",
    "status",
  ]),
  value: z.string().optional(),
});

export const noteInputSchema = z.object({
  title: z.string().max(180).optional().default(""),
  content: z.string().max(20000).optional().default(""),
  color: z.string().max(20).optional(),
  pinned: z.boolean().optional(),
  tags: z.array(z.string()).max(8).optional(),
});

export const notePatchSchema = noteInputSchema.partial();

export const settingsSchema = z.object({
  theme: z.enum(["dark", "light", "system"]).optional(),
  locale: z.enum(["en", "fa"]).optional(),
  timezone: z.string().max(64).optional(),
  weekStartsOn: z.union([z.literal(0), z.literal(1), z.literal(6)]).optional(),
  emailNotifications: z.boolean().optional(),
  pushNotifications: z.boolean().optional(),
  taskReminders: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
  reduceMotion: z.boolean().optional(),
  compactMode: z.boolean().optional(),
});

export type TaskInput = z.infer<typeof taskInputSchema>;
export type NoteInput = z.infer<typeof noteInputSchema>;
