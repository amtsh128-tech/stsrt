import { getCurrentUser, getSessionToken } from "@/lib/auth";
import { clearOtherSessions } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const token = await getSessionToken();
  if (token) clearOtherSessions(user.id, token);
  return jsonOk({ ok: true });
}
