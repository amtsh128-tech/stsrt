import { DEFAULT_SETTINGS } from "./constants";
import type {
  Activity,
  AppNotification,
  Category,
  Note,
  PublicUser,
  Subtask,
  Task,
  TaskPriority,
  TaskStatus,
  UserSettings,
} from "./types";

export interface StoredUser extends PublicUser {
  passwordHash: string;
  isDemoTeam?: boolean;
}

export interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface Database {
  users: StoredUser[];
  sessions: SessionRecord[];
  tasks: Task[];
  notes: Note[];
  notifications: AppNotification[];
  activities: Activity[];
  categories: Category[];
  settings: Record<string, UserSettings>;
  meta: { seededAt: string; version: number };
}

export const DEMO_USER_ID = "usr_aria";
export const DEMO_EMAIL = "demo@taskflow.app";
export const DEMO_PASSWORD = "demo1234";

const iso = (date: Date) => date.toISOString();
const shift = (base: Date, days: number, hour = 17, minute = 0) => {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  next.setHours(hour, minute, 0, 0);
  return next;
};

export { DEFAULT_SETTINGS };

export const TEAM_MEMBERS = [
  {
    id: "usr_maya",
    name: "Maya Chen",
    email: "maya@taskflow.app",
    jobTitle: "VP Product",
    avatarColor: "#FF7296",
    online: true,
  },
  {
    id: "usr_daniel",
    name: "Daniel Okafor",
    email: "daniel@taskflow.app",
    jobTitle: "Design Lead",
    avatarColor: "#35D6E8",
    online: true,
  },
  {
    id: "usr_sara",
    name: "Sara Hosseini",
    email: "sara@taskflow.app",
    jobTitle: "Engineering Manager",
    avatarColor: "#65E6B4",
    online: false,
  },
  {
    id: "usr_leo",
    name: "Leo Martins",
    email: "leo@taskflow.app",
    jobTitle: "Frontend Engineer",
    avatarColor: "#F5B85C",
    online: true,
  },
  {
    id: "usr_nina",
    name: "Nina Rao",
    email: "nina@taskflow.app",
    jobTitle: "Product Analyst",
    avatarColor: "#A78BFA",
    online: false,
  },
] as const;

const PROJECTS = [
  { id: "cat_launch", name: "Aurora Launch", nameFa: "رونمایی شفق", color: "#8075FF" },
  { id: "cat_mobile", name: "Mobile App", nameFa: "اپلیکیشن موبایل", color: "#35D6E8" },
  { id: "cat_design", name: "Design System", nameFa: "سیستم طراحی", color: "#A78BFA" },
  { id: "cat_growth", name: "Growth Lab", nameFa: "آزمایشگاه رشد", color: "#65E6B4" },
  { id: "cat_platform", name: "Platform Reliability", nameFa: "پایداری پلتفرم", color: "#FF7296" },
];

function categoriesFor(userId: string): Category[] {
  return PROJECTS.map((project) => ({ ...project, userId }));
}

interface SeedTaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: number;
  tags: string[];
  due: number;
  created: number;
  completed?: number;
  subtasks?: [string, boolean][];
  assignee?: string | null;
}

const TASK_SEED: SeedTaskInput[] = [
  {
    title: "Ship aurora design tokens v2",
    description:
      "Roll the refreshed glass, elevation and gradient tokens into the component library, then publish the migration notes for downstream squads.",
    status: "IN_PROGRESS",
    priority: "URGENT",
    project: 2,
    tags: ["design-system", "tokens"],
    due: 0,
    created: -9,
    subtasks: [
      ["Audit legacy color tokens", true],
      ["Define elevation scale", true],
      ["Publish Figma variables", false],
      ["Update Tailwind preset", false],
    ],
    assignee: "usr_daniel",
  },
  {
    title: "Finalise Q1 performance narrative",
    description:
      "Pull the completion velocity and on-time delivery metrics into a single narrative for the leadership review.",
    status: "REVIEW",
    priority: "HIGH",
    project: 0,
    tags: ["reporting", "leadership"],
    due: 1,
    created: -12,
    subtasks: [
      ["Export analytics snapshot", true],
      ["Draft executive summary", true],
      ["Cross-check with finance", false],
    ],
  },
  {
    title: "Audit onboarding funnel drop-offs",
    description:
      "Segment the new sign-up cohort and identify where intent collapses between workspace creation and first completed task.",
    status: "TODO",
    priority: "MEDIUM",
    project: 3,
    tags: ["growth", "analytics"],
    due: 4,
    created: -6,
    assignee: "usr_nina",
  },
  {
    title: "Migrate settings API to typed contracts",
    description:
      "Replace the loose JSON payloads with Zod-validated contracts shared between the server handlers and the client hooks.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    project: 4,
    tags: ["backend", "typescript"],
    due: 2,
    created: -8,
    subtasks: [
      ["Define settings schema", true],
      ["Add server validation", false],
      ["Wire optimistic updates", false],
    ],
    assignee: "usr_leo",
  },
  {
    title: "Fix RTL flicker in floating sidebar",
    description:
      "When switching to Persian the sidebar briefly mirrors before the direction lock applies. Investigate the transition boundary.",
    status: "IN_PROGRESS",
    priority: "URGENT",
    project: 2,
    tags: ["rtl", "bug"],
    due: 1,
    created: -3,
    assignee: "usr_sara",
  },
  {
    title: "Write launch announcement draft",
    description:
      "A 400-word announcement for the Aurora release, plus a short thread version for social.",
    status: "TODO",
    priority: "MEDIUM",
    project: 0,
    tags: ["marketing", "copy"],
    due: 6,
    created: -5,
    assignee: "usr_maya",
  },
  {
    title: "QA mobile navigation drawer on iOS",
    description:
      "Verify swipe gestures, safe-area insets and focus trapping on iPhone 13 mini through 16 Pro Max.",
    status: "REVIEW",
    priority: "HIGH",
    project: 1,
    tags: ["mobile", "qa"],
    due: 2,
    created: -4,
    subtasks: [
      ["Test safe area insets", true],
      ["Verify focus trap", true],
      ["Check gesture conflicts", false],
    ],
    assignee: "usr_leo",
  },
  {
    title: "Polish kanban drag preview",
    description:
      "Soften the drag shadow, add a subtle rotation and ensure the placeholder keeps column height stable.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 2,
    tags: ["kanban", "motion"],
    due: -2,
    created: -14,
    completed: -3,
    assignee: "usr_daniel",
  },
  {
    title: "Consolidate notification preferences",
    description:
      "Merge the three overlapping notification screens into a single preference surface with clear groupings.",
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    project: 1,
    tags: ["settings", "ux"],
    due: 7,
    created: -7,
    assignee: "usr_daniel",
  },
  {
    title: "Prepare investor update deck",
    description:
      "Twelve slides: metrics, product momentum, hiring and the next quarter's bets.",
    status: "TODO",
    priority: "HIGH",
    project: 0,
    tags: ["leadership", "deck"],
    due: 5,
    created: -2,
    assignee: "usr_maya",
  },
  {
    title: "Refactor command palette keyboard traps",
    description:
      "Ensure arrow keys never escape the listbox and that Escape returns focus to the invoking control.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 2,
    tags: ["a11y", "command-palette"],
    due: -1,
    created: -10,
    completed: -1,
    assignee: "usr_sara",
  },
  {
    title: "Investigate slow analytics aggregation",
    description:
      "The 90-day range takes 4.2s in staging. Profile the aggregation pipeline and add the missing composite index.",
    status: "REVIEW",
    priority: "URGENT",
    project: 4,
    tags: ["performance", "backend"],
    due: -2,
    created: -11,
    assignee: "usr_sara",
  },
  {
    title: "Refresh pricing page copy",
    description:
      "Tighten the plan descriptions and make the annual discount clearer without cheapening the brand.",
    status: "TODO",
    priority: "LOW",
    project: 3,
    tags: ["copy", "pricing"],
    due: 8,
    created: -3,
    assignee: "usr_maya",
  },
  {
    title: "Add CSV export rate limiting",
    description:
      "Guard the export endpoint with a token bucket so large workspaces can't hammer the report generator.",
    status: "COMPLETED",
    priority: "HIGH",
    project: 4,
    tags: ["security", "reports"],
    due: -2,
    created: -16,
    completed: -2,
    assignee: "usr_leo",
  },
  {
    title: "Replace chart tooltips with glass panels",
    description:
      "Match the tooltip surface to the rest of the glass system and respect the active theme.",
    status: "COMPLETED",
    priority: "LOW",
    project: 2,
    tags: ["charts", "polish"],
    due: -4,
    created: -18,
    completed: -4,
    assignee: "usr_daniel",
  },
  {
    title: "Record product walkthrough video",
    description:
      "Three-minute walkthrough for the help centre, captured in light mode with captions.",
    status: "REVIEW",
    priority: "MEDIUM",
    project: 0,
    tags: ["content", "video"],
    due: 3,
    created: -6,
    assignee: "usr_nina",
  },
  {
    title: "Design team retro — Q1",
    description:
      "Facilitate a 60-minute retro: what worked, what didn't, and three experiments for next quarter.",
    status: "TODO",
    priority: "LOW",
    project: 2,
    tags: ["team", "retro"],
    due: -1,
    created: -8,
    assignee: "usr_maya",
  },
  {
    title: "Improve report date range validation",
    description:
      "Reject inverted ranges before the request, surface inline errors and preserve the last valid report.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    project: 4,
    tags: ["reports", "validation"],
    due: 4,
    created: -5,
    assignee: "usr_leo",
  },
  {
    title: "Draft accessibility audit checklist",
    description:
      "Cover keyboard paths, focus order, contrast, reduced motion and screen-reader labelling per surface.",
    status: "TODO",
    priority: "MEDIUM",
    project: 2,
    tags: ["a11y", "docs"],
    due: 10,
    created: -1,
    assignee: "usr_daniel",
  },
  {
    title: "Ship empty states for every surface",
    description:
      "Tasks, notes, reports and notifications each get a purposeful empty state with a primary action.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 2,
    tags: ["design", "empty-states"],
    due: -5,
    created: -20,
    completed: -5,
    assignee: "usr_daniel",
  },
  {
    title: "Instrument first-task activation event",
    description:
      "Track time-to-first-task and attribute it by acquisition channel for the growth dashboard.",
    status: "COMPLETED",
    priority: "HIGH",
    project: 3,
    tags: ["analytics", "growth"],
    due: -6,
    created: -22,
    completed: -6,
    assignee: "usr_nina",
  },
  {
    title: "Harden session cookie rotation",
    description:
      "Rotate session tokens on privilege changes and invalidate stale sessions after 30 days.",
    status: "COMPLETED",
    priority: "URGENT",
    project: 4,
    tags: ["security", "auth"],
    due: -7,
    created: -25,
    completed: -7,
    assignee: "usr_sara",
  },
  {
    title: "Native mobile empty-state illustrations",
    description:
      "Generate three lightweight vector illustrations that read at 120px and support both themes.",
    status: "IN_PROGRESS",
    priority: "LOW",
    project: 1,
    tags: ["illustration", "mobile"],
    due: 9,
    created: -4,
    assignee: "usr_daniel",
  },
  {
    title: "Weekly analytics digest email",
    description:
      "A single email summarising completed tasks, focus time and stalled work for the week.",
    status: "TODO",
    priority: "MEDIUM",
    project: 3,
    tags: ["email", "analytics"],
    due: 12,
    created: -2,
    assignee: "usr_nina",
  },
  {
    title: "Optimise dashboard chart rendering",
    description:
      "Memoise tooltip formatters and lazy-mount offscreen panels to keep interaction under 16ms.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 4,
    tags: ["performance", "charts"],
    due: -8,
    created: -26,
    completed: -8,
    assignee: "usr_leo",
  },
  {
    title: "Localise notification centre to Persian",
    description:
      "Translate phrasings, pluralisation and relative timestamps for Persian readers.",
    status: "REVIEW",
    priority: "HIGH",
    project: 0,
    tags: ["i18n", "persian"],
    due: 2,
    created: -7,
    assignee: "usr_sara",
  },
  {
    title: "Design review: reports builder",
    description:
      "Walk through the date range, preview table and export flow; capture decisions in the notes board.",
    status: "TODO",
    priority: "MEDIUM",
    project: 0,
    tags: ["review", "reports"],
    due: 3,
    created: -3,
    assignee: "usr_maya",
  },
  {
    title: "Reduce kanban render cost with virtual columns",
    description:
      "Prototype virtualised columns for boards with more than 200 cards.",
    status: "TODO",
    priority: "LOW",
    project: 4,
    tags: ["performance", "kanban"],
    due: 15,
    created: -1,
    assignee: "usr_leo",
  },
  {
    title: "Interview five power users",
    description:
      "Focus on planning rituals, review habits and the moment they abandon a tool.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    project: 3,
    tags: ["research", "interviews"],
    due: 6,
    created: -9,
    subtasks: [
      ["Recruit participants", true],
      ["Write discussion guide", true],
      ["Run sessions", false],
      ["Synthesise findings", false],
    ],
    assignee: "usr_nina",
  },
  {
    title: "Migrate legacy notes to new editor",
    description:
      "Backfill existing notes into the new document model and verify formatting fidelity.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 1,
    tags: ["migration", "notes"],
    due: -10,
    created: -30,
    completed: -10,
    assignee: "usr_leo",
  },
  {
    title: "Create motion guidelines",
    description:
      "Document easing curves, duration scales and reduced-motion fallbacks for the design system.",
    status: "COMPLETED",
    priority: "LOW",
    project: 2,
    tags: ["motion", "docs"],
    due: -12,
    created: -32,
    completed: -12,
    assignee: "usr_daniel",
  },
  {
    title: "Audit third-party script weight",
    description:
      "Trim 180kb of unused analytics and tag-manager JavaScript from the marketing pages.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 4,
    tags: ["performance", "marketing"],
    due: -14,
    created: -34,
    completed: -14,
    assignee: "usr_sara",
  },
  {
    title: "Ship onboarding checklist widget",
    description:
      "A dismissible checklist that celebrates the fourth completed task.",
    status: "COMPLETED",
    priority: "HIGH",
    project: 3,
    tags: ["onboarding", "growth"],
    due: -16,
    created: -38,
    completed: -16,
    assignee: "usr_maya",
  },
  {
    title: "Persian typography QA pass",
    description:
      "Review Vazirmatn line heights, numerals and mixed-direction strings across every surface.",
    status: "COMPLETED",
    priority: "HIGH",
    project: 2,
    tags: ["i18n", "typography"],
    due: -18,
    created: -40,
    completed: -18,
    assignee: "usr_sara",
  },
  {
    title: "Refine global search ranking",
    description:
      "Weight recent tasks, exact title matches and pinned notes above stale results.",
    status: "COMPLETED",
    priority: "MEDIUM",
    project: 0,
    tags: ["search", "relevance"],
    due: -21,
    created: -44,
    completed: -21,
    assignee: "usr_leo",
  },
  {
    title: "Archive Q4 planning docs",
    description: "Move superseded planning documents into the archive workspace.",
    status: "COMPLETED",
    priority: "LOW",
    project: 0,
    tags: ["housekeeping"],
    due: -24,
    created: -46,
    completed: -24,
    assignee: "usr_maya",
  },
  {
    title: "Prototype offline task capture",
    description:
      "Queue task creation locally and reconcile when connectivity returns.",
    status: "TODO",
    priority: "LOW",
    project: 1,
    tags: ["offline", "prototype"],
    due: 18,
    created: -2,
    assignee: "usr_leo",
  },
  {
    title: "Quarterly security review",
    description:
      "Rotate secrets, review dependency advisories and confirm least-privilege access.",
    status: "TODO",
    priority: "HIGH",
    project: 4,
    tags: ["security", "compliance"],
    due: 14,
    created: -5,
    assignee: "usr_sara",
  },
  {
    title: "Write release notes for v2.4",
    description:
      "Highlight the new analytics ranges, kanban polish and bilingual upgrades.",
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    project: 0,
    tags: ["release", "content"],
    due: 2,
    created: -4,
    assignee: "usr_maya",
  },
  {
    title: "Design system office hours",
    description:
      "Host a 45-minute open session for squads to bring component questions.",
    status: "TODO",
    priority: "LOW",
    project: 2,
    tags: ["team", "enablement"],
    due: 11,
    created: -1,
    assignee: "usr_daniel",
  },
];

function buildSubtasks(input: [string, boolean][], prefix: string): Subtask[] {
  return input.map(([title, completed], index) => ({
    id: `${prefix}_st${index}`,
    title,
    completed,
  }));
}

export function buildTasksForUser(
  userId: string,
  options: { ownerName?: string; compact?: boolean } = {},
): Task[] {
  const now = new Date();
  const source = options.compact ? TASK_SEED.slice(0, 14) : TASK_SEED;
  const mapped = source.map((seed, index) => {
    const id = `tsk_${index.toString().padStart(3, "0")}`;
    const created = iso(shift(now, seed.created, 9 + (index % 7), 12));
    const due = iso(shift(now, seed.due, 17, 0));
    const completedAt =
      seed.status === "COMPLETED"
        ? iso(shift(now, seed.completed ?? seed.due, 15 + (index % 4), 24))
        : null;
    return {
      id,
      title: seed.title,
      description: seed.description,
      status: seed.status,
      priority: seed.priority,
      startDate: iso(shift(now, seed.created + 1, 9, 0)),
      dueDate: due,
      completedAt,
      tags: seed.tags,
      subtasks: seed.subtasks ? buildSubtasks(seed.subtasks, id) : [],
      categoryId: PROJECTS[seed.project].id,
      assigneeId: seed.assignee === undefined ? userId : seed.assignee,
      archived: false,
      order: index,
      createdAt: created,
      updatedAt: completedAt ?? created,
      userId,
    };
  });

  if (options.compact) return mapped;

  const archived: Task[] = [
    {
      id: "tsk_arch_0",
      title: "Q3 retro board cleanup",
      description:
        "Merged duplicates, archived stale retro cards and wrote the follow-up summary for the team.",
      status: "COMPLETED",
      priority: "LOW",
      startDate: iso(shift(now, -34, 9, 0)),
      dueDate: iso(shift(now, -31, 17, 0)),
      completedAt: iso(shift(now, -31, 15, 20)),
      tags: ["operations"],
      subtasks: [],
      categoryId: PROJECTS[0].id,
      assigneeId: userId,
      archived: true,
      order: mapped.length,
      createdAt: iso(shift(now, -36, 10, 0)),
      updatedAt: iso(shift(now, -31, 15, 20)),
      userId,
    },
    {
      id: "tsk_arch_1",
      title: "Pricing page copy v1",
      description:
        "First pass at the pricing narrative. Superseded by the v2 copy that shipped with the annual toggle.",
      status: "COMPLETED",
      priority: "MEDIUM",
      startDate: iso(shift(now, -48, 9, 0)),
      dueDate: iso(shift(now, -44, 17, 0)),
      completedAt: iso(shift(now, -44, 16, 5)),
      tags: ["marketing", "copy"],
      subtasks: [],
      categoryId: PROJECTS[1].id,
      assigneeId: userId,
      archived: true,
      order: mapped.length + 1,
      createdAt: iso(shift(now, -50, 11, 0)),
      updatedAt: iso(shift(now, -44, 16, 5)),
      userId,
    },
  ];

  return [...mapped, ...archived];
}

const NOTE_SEED: Array<{
  title: string;
  content: string;
  color: string;
  pinned: boolean;
  tags: string[];
  age: number;
}> = [
  {
    title: "Aurora launch — narrative beats",
    content:
      "1. The problem: teams lose the thread between planning and shipping.\n2. The promise: one calm surface where progress is visible.\n3. The proof: 38% faster delivery for design partners.\n4. The invitation: start free, invite the team, feel the difference.\n\nKeep the language human. No feature laundry lists.",
    color: "violet",
    pinned: true,
    tags: ["launch", "copy"],
    age: 0,
  },
  {
    title: "Design review notes — 14 Feb",
    content:
      "• Empty states need a primary action, not just illustration.\n• Sidebar collapse should preserve the active indicator.\n• Chart tooltips: glass surface, 12px labels, no shadow on hover.\n• Reduce motion: all transitions under 200ms should still respect the preference.\n\nOwners: Daniel (visual), Sara (RTL), Leo (charts).",
    color: "cyan",
    pinned: true,
    tags: ["review", "design"],
    age: 1,
  },
  {
    title: "Weekly planning ritual",
    content:
      "Monday 09:15 — 25 minutes.\n1. Review last week's completion rate.\n2. Choose three outcomes, not ten tasks.\n3. Clear anything in review for more than two days.\n4. Protect two deep-work blocks before Thursday.\n\nRule: if it isn't on the board, it isn't happening.",
    color: "mint",
    pinned: false,
    tags: ["ritual", "planning"],
    age: 3,
  },
  {
    title: "Persian localisation glossary",
    content:
      "Workspace → فضای کاری\nDashboard → داشبورد\nBacklog → انبار کار\nSprint → اسپرینت\nStakeholder → ذی‌نفع\n\nAvoid transliterating verbs. Prefer short, active phrasing. Numbers stay Persian in prose, Latin in tables.",
    color: "amber",
    pinned: false,
    tags: ["i18n", "persian"],
    age: 5,
  },
  {
    title: "Interview questions — power users",
    content:
      "• Walk me through your Monday morning.\n• When did TaskFlow last surprise you?\n• What do you still keep in a spreadsheet?\n• Describe the moment you nearly stopped using it.\n• What would you trade away for more speed?\n\nProbe for ritual, not features.",
    color: "coral",
    pinned: false,
    tags: ["research"],
    age: 7,
  },
  {
    title: "Sprint 42 retro",
    content:
      "Kept: daily 10-minute sync, design pairing on complex flows.\nDropped: status meetings that repeat the board.\nTried: quiet Friday afternoons with notifications paused.\n\nAction: add a \"focus mode\" toggle to the top bar — owner Leo.",
    color: "violet",
    pinned: false,
    tags: ["team", "retro"],
    age: 9,
  },
];

function buildNotes(userId: string): Note[] {
  const now = new Date();
  return NOTE_SEED.map((note, index) => {
    const created = iso(shift(now, -note.age - 3, 10 + index, 15));
    const updated = iso(shift(now, -note.age, 14 + (index % 5), 40));
    return {
      id: `note_${index.toString().padStart(2, "0")}`,
      title: note.title,
      content: note.content,
      color: note.color,
      pinned: note.pinned,
      tags: note.tags,
      createdAt: created,
      updatedAt: updated,
      userId,
    };
  });
}

function buildNotifications(userId: string): AppNotification[] {
  const now = new Date();
  const items: Array<{
    type: AppNotification["type"];
    title: string;
    body: string;
    read: boolean;
    href: string | null;
    minutesAgo: number;
  }> = [
    {
      type: "task_due",
      title: "Aurora tokens due today",
      body: "“Ship aurora design tokens v2” is due at 5:00 PM. Four subtasks remain.",
      read: false,
      href: "/tasks",
      minutesAgo: 24,
    },
    {
      type: "mention",
      title: "Maya mentioned you",
      body: "“Can you sanity-check the Q1 performance narrative before the review?”",
      read: false,
      href: "/notes",
      minutesAgo: 96,
    },
    {
      type: "task_assigned",
      title: "New task assigned",
      body: "Sara assigned you “Localise notification centre to Persian”.",
      read: false,
      href: "/board",
      minutesAgo: 260,
    },
    {
      type: "task_completed",
      title: "Leo finished a task",
      body: "“Add CSV export rate limiting” was completed ahead of schedule.",
      read: true,
      href: "/reports",
      minutesAgo: 620,
    },
    {
      type: "comment",
      title: "New comment on kanban polish",
      body: "Daniel: “Drag previews now match the elevation scale — ready for review.”",
      read: true,
      href: "/board",
      minutesAgo: 1180,
    },
    {
      type: "system",
      title: "Weekly digest is ready",
      body: "You completed 9 tasks last week — 12% more than the week before.",
      read: true,
      href: "/analytics",
      minutesAgo: 1560,
    },
  ];

  return items.map((item, index) => ({
    id: `ntf_${index.toString().padStart(2, "0")}`,
    type: item.type,
    title: item.title,
    body: item.body,
    read: item.read,
    href: item.href,
    createdAt: new Date(now.getTime() - item.minutesAgo * 60000).toISOString(),
    userId,
  }));
}

function buildActivities(userId: string, ownerName: string): Activity[] {
  const now = new Date();
  const items: Array<{
    action: Activity["action"];
    taskTitle: string;
    actorName: string;
    minutesAgo: number;
  }> = [
    { action: "completed", taskTitle: "Polish kanban drag preview", actorName: "Daniel Okafor", minutesAgo: 38 },
    { action: "updated", taskTitle: "Finalise Q1 performance narrative", actorName: ownerName, minutesAgo: 72 },
    { action: "completed", taskTitle: "Refactor command palette keyboard traps", actorName: "Sara Hosseini", minutesAgo: 155 },
    { action: "created", taskTitle: "Draft accessibility audit checklist", actorName: ownerName, minutesAgo: 240 },
    { action: "commented", taskTitle: "Improve report date range validation", actorName: "Leo Martins", minutesAgo: 320 },
    { action: "completed", taskTitle: "Add CSV export rate limiting", actorName: "Leo Martins", minutesAgo: 520 },
    { action: "archived", taskTitle: "Q4 planning docs", actorName: "Maya Chen", minutesAgo: 900 },
    { action: "created", taskTitle: "Quarterly security review", actorName: "Sara Hosseini", minutesAgo: 1260 },
  ];

  return items.map((item, index) => ({
    id: `act_${index.toString().padStart(2, "0")}`,
    action: item.action,
    taskTitle: item.taskTitle,
    actorName: item.actorName,
    createdAt: new Date(now.getTime() - item.minutesAgo * 60000).toISOString(),
    userId,
  }));
}

export function demoUser(passwordHash: string): StoredUser {
  return {
    id: DEMO_USER_ID,
    name: "Aria Nakamura",
    email: DEMO_EMAIL,
    jobTitle: "Head of Product Design",
    avatarUrl: null,
    avatarColor: "#8075FF",
    timezone: "Europe/Stockholm",
    createdAt: iso(shift(new Date(), -220, 10, 0)),
    passwordHash,
  };
}

export function teamUsers(passwordHash: string): StoredUser[] {
  return TEAM_MEMBERS.map((member) => ({
    id: member.id,
    name: member.name,
    email: member.email,
    jobTitle: member.jobTitle,
    avatarUrl: null,
    avatarColor: member.avatarColor,
    timezone: "Europe/Stockholm",
    createdAt: iso(shift(new Date(), -400, 10, 0)),
    passwordHash,
    isDemoTeam: true,
  }));
}

/** The full, showcase-quality workspace used by the demo account. */
export function demoWorkspace(userId: string, ownerName: string) {
  return {
    tasks: buildTasksForUser(userId),
    notes: buildNotes(userId),
    notifications: buildNotifications(userId),
    activities: buildActivities(userId, ownerName),
    categories: categoriesFor(userId),
  };
}

export function buildDatabase(demoHash: string): Database {
  const user = demoUser(demoHash);
  return {
    users: [user, ...teamUsers(demoHash)],
    sessions: [],
    tasks: buildTasksForUser(user.id),
    notes: buildNotes(user.id),
    notifications: buildNotifications(user.id),
    activities: buildActivities(user.id, user.name),
    categories: categoriesFor(user.id),
    settings: { [user.id]: { ...DEFAULT_SETTINGS } },
    meta: { seededAt: new Date().toISOString(), version: 1 },
  };
}

/** A lighter, welcoming dataset for people who register a fresh account. */
export function seedNewUser(userId: string, name: string): {
  tasks: Task[];
  notes: Note[];
  notifications: AppNotification[];
  activities: Activity[];
  categories: Category[];
} {
  const now = new Date();
  const tasks: Task[] = [
    {
      id: "tsk_welcome_1",
      title: "Take the grand tour of TaskFlow",
      description:
        "Visit the dashboard, drag a card on the kanban board, then check your analytics. Everything updates live.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      startDate: iso(now),
      dueDate: iso(shift(now, 0, 18, 0)),
      completedAt: null,
      tags: ["onboarding"],
      subtasks: [
        { id: "st_1", title: "Open the kanban board", completed: false },
        { id: "st_2", title: "Create your first task", completed: false },
        { id: "st_3", title: "Switch to Persian and back", completed: false },
      ],
      categoryId: "cat_launch",
      assigneeId: userId,
      archived: false,
      order: 0,
      createdAt: iso(shift(now, 0, 8, 30)),
      updatedAt: iso(shift(now, 0, 8, 30)),
      userId,
    },
    {
      id: "tsk_welcome_2",
      title: "Plan your week in three outcomes",
      description:
        "Instead of a long backlog, choose three outcomes that would make the week feel successful.",
      status: "TODO",
      priority: "MEDIUM",
      startDate: null,
      dueDate: iso(shift(now, 1, 17, 0)),
      completedAt: null,
      tags: ["planning"],
      subtasks: [],
      categoryId: "cat_growth",
      assigneeId: userId,
      archived: false,
      order: 1,
      createdAt: iso(shift(now, 0, 9, 10)),
      updatedAt: iso(shift(now, 0, 9, 10)),
      userId,
    },
    {
      id: "tsk_welcome_3",
      title: "Invite a teammate",
      description: "TaskFlow is better together — invite someone and plan your first project.",
      status: "TODO",
      priority: "LOW",
      startDate: null,
      dueDate: iso(shift(now, 3, 17, 0)),
      completedAt: null,
      tags: ["team"],
      subtasks: [],
      categoryId: "cat_launch",
      assigneeId: userId,
      archived: false,
      order: 2,
      createdAt: iso(shift(now, 0, 9, 42)),
      updatedAt: iso(shift(now, 0, 9, 42)),
      userId,
    },
    {
      id: "tsk_welcome_4",
      title: "Capture an idea in Notes",
      description: "A quiet canvas for thinking out loud. Pin the notes you return to.",
      status: "TODO",
      priority: "LOW",
      startDate: null,
      dueDate: iso(shift(now, 2, 17, 0)),
      completedAt: null,
      tags: ["notes"],
      subtasks: [],
      categoryId: "cat_design",
      assigneeId: userId,
      archived: false,
      order: 3,
      createdAt: iso(shift(now, -1, 10, 15)),
      updatedAt: iso(shift(now, -1, 10, 15)),
      userId,
    },
    {
      id: "tsk_welcome_5",
      title: "Write your first weekly review",
      description: "Completed, learned, next. Three lines are enough.",
      status: "TODO",
      priority: "MEDIUM",
      startDate: null,
      dueDate: iso(shift(now, 4, 17, 0)),
      completedAt: null,
      tags: ["ritual"],
      subtasks: [],
      categoryId: "cat_growth",
      assigneeId: userId,
      archived: false,
      order: 4,
      createdAt: iso(shift(now, -1, 11, 5)),
      updatedAt: iso(shift(now, -1, 11, 5)),
      userId,
    },
    {
      id: "tsk_welcome_6",
      title: "Create your account",
      description: `Welcome aboard, ${name}. Your workspace is ready.`,
      status: "COMPLETED",
      priority: "LOW",
      startDate: iso(now),
      dueDate: iso(now),
      completedAt: iso(now),
      tags: ["onboarding"],
      subtasks: [],
      categoryId: "cat_design",
      assigneeId: userId,
      archived: false,
      order: 5,
      createdAt: iso(now),
      updatedAt: iso(now),
      userId,
    },
  ];

  return {
    tasks,
    notes: [
      {
        id: "note_welcome_1",
        title: "Welcome to TaskFlow",
        content:
          "This is your notes canvas.\n\n• Press ⌘K (or Ctrl+K) anywhere to open the command palette.\n• Switch language from the top bar — the entire interface mirrors for Persian.\n• Explore Reports to build and export a CSV in seconds.\n\nPin this note until you've made it your own.",
        color: "violet",
        pinned: true,
        tags: ["getting-started"],
        createdAt: iso(now),
        updatedAt: iso(now),
        userId,
      },
    ],
    notifications: [
      {
        id: "ntf_welcome_1",
        type: "system",
        title: "Welcome to your new workspace",
        body: "We seeded a few starter tasks and a note so you can feel the flow immediately.",
        read: false,
        href: "/dashboard",
        createdAt: iso(now),
        userId,
      },
      {
        id: "ntf_welcome_2",
        type: "task_assigned",
        title: "Three starter tasks are waiting",
        body: "Start with the grand tour — then make this workspace yours.",
        read: false,
        href: "/tasks",
        createdAt: iso(new Date(now.getTime() - 5 * 60000)),
        userId,
      },
    ],
    activities: [
      {
        id: "act_welcome_1",
        action: "created",
        taskTitle: "Take the grand tour of TaskFlow",
        actorName: name,
        createdAt: iso(now),
        userId,
      },
    ],
    categories: categoriesFor(userId),
  };
}
