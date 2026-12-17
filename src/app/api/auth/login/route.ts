import { ZodError } from "zod";
import { createSession, findUserByEmail, toPublicUser, verifyPassword, getSettings } from "@/lib/db";
import { setSessionCookie, syncPreferenceCookies } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, remember } = loginSchema.parse(body);
    const record = findUserByEmail(email);
    if (!record || record.isDemoTeam || !verifyPassword(password, record.passwordHash)) {
      return jsonError("invalid_credentials", 401);
    }
    const session = createSession(record.id, remember ? 30 : 1);
    await setSessionCookie(session.token, remember);
    const settings = getSettings(record.id);
    await syncPreferenceCookies(settings);
    return jsonOk({
      user: toPublicUser(record),
      settings,
    });
  } catch (error) {
    if (error instanceof ZodError) return jsonError("invalid_credentials", 401);
    console.error("[auth/login]", error);
    return jsonError("internal_error", 500);
  }
}
