import { ZodError } from "zod";
import { registerUser, getSettings } from "@/lib/db";
import { setSessionCookie, syncPreferenceCookies } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";
import { registerSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);
    const result = registerUser(input);
    if ("error" in result) {
      return jsonError("email_taken", 409);
    }
    await setSessionCookie(result.token, true);
    const settings = getSettings(result.user.id);
    await syncPreferenceCookies(settings);
    return jsonOk({ user: result.user, settings }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonError(error.issues[0]?.message ?? "validation_failed", 422);
    }
    console.error("[auth/register]", error);
    return jsonError("internal_error", 500);
  }
}
