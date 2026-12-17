import { getCurrentUser } from "@/lib/auth";
import { getSettings, updateUserRecord, findUserByEmail } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { profileSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  return jsonOk({ user, settings: getSettings(user.id) });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const body = await request.json();
    const input = profileSchema.parse(body);
    const existing = findUserByEmail(input.email);
    if (existing && existing.id !== user.id) {
      return jsonError("email_taken", 409);
    }
    const updated = updateUserRecord(user.id, {
      name: input.name,
      email: input.email,
      jobTitle: input.jobTitle ?? "",
      avatarUrl: input.avatarUrl ?? null,
      timezone: input.timezone,
    });
    if (!updated) return jsonError("not_found", 404);
    return jsonOk({ user: updated, settings: getSettings(user.id) });
  } catch (error) {
    console.error("[me/PATCH]", error);
    return jsonError("validation_failed", 422);
  }
}
