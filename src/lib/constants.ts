import type { UserSettings } from "./types";

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "dark",
  locale: "en",
  timezone: "Europe/Stockholm",
  weekStartsOn: 1,
  emailNotifications: true,
  pushNotifications: true,
  taskReminders: true,
  weeklyDigest: false,
  reduceMotion: false,
  compactMode: false,
};

export const TAG_SUGGESTIONS = [
  "design",
  "engineering",
  "research",
  "growth",
  "marketing",
  "a11y",
  "performance",
  "i18n",
  "bug",
  "release",
  "planning",
  "team",
];

export const NOTE_COLORS: Record<string, { accent: string; glow: string; label: string }> = {
  violet: { accent: "#8075FF", glow: "rgba(128,117,255,0.22)", label: "Violet" },
  cyan: { accent: "#35D6E8", glow: "rgba(53,214,232,0.22)", label: "Cyan" },
  mint: { accent: "#65E6B4", glow: "rgba(101,230,180,0.22)", label: "Mint" },
  amber: { accent: "#F5B85C", glow: "rgba(245,184,92,0.22)", label: "Amber" },
  coral: { accent: "#FF7296", glow: "rgba(255,114,150,0.22)", label: "Coral" },
};

export const TIMEZONES = [
  "Europe/Stockholm",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Asia/Tehran",
  "Asia/Dubai",
  "Asia/Tokyo",
  "Asia/Singapore",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];
