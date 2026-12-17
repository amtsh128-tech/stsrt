import { getCurrentUser, syncPreferenceCookies } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { settingsSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  return jsonOk({ settings: getSettings(user.id) });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const body = await request.json();
    const patch = settingsSchema.parse(body);
    const settings = saveSettings(user.id, patch);
    await syncPreferenceCookies(settings);
    return jsonOk({ settings });
  } catch (error) {
    console.error("[settings/PATCH]", error);
    return jsonError("validation_failed", 422);
  }
}
