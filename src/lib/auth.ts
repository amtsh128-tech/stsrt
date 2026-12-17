import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser, getSettings } from "./db";
import type { PublicUser, UserSettings } from "./types";

export const SESSION_COOKIE = "tf_session";

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const token = await getSessionToken();
  return getSessionUser(token);
}

export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function getCurrentUserWithSettings(): Promise<{
  user: PublicUser;
  settings: UserSettings;
} | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  return { user, settings: getSettings(user.id) };
}

export async function setSessionCookie(token: string, remember = true) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 30 : undefined,
  });
}

export async function syncPreferenceCookies(settings: UserSettings) {
  const store = await cookies();
  store.set("tf_locale", settings.locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  store.set("tf_theme", settings.theme === "light" ? "light" : "dark", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
