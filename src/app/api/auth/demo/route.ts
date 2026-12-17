import { createSession, findUserByEmail, getSettings, toPublicUser } from "@/lib/db";
import { setSessionCookie, syncPreferenceCookies } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";
import { DEMO_EMAIL } from "@/lib/seed";

export async function POST() {
  try {
    const user = findUserByEmail(DEMO_EMAIL);
    if (!user) return jsonError("demo_unavailable", 404);
    const session = createSession(user.id, 30);
    await setSessionCookie(session.token, true);
    const settings = getSettings(user.id);
    await syncPreferenceCookies(settings);
    return jsonOk({ user: toPublicUser(user), settings });
  } catch (error) {
    console.error("[auth/demo]", error);
    return jsonError("internal_error", 500);
  }
}
