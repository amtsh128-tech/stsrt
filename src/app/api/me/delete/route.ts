import { clearSessionCookie, getCurrentUser, getSessionToken } from "@/lib/auth";
import { deleteSession, deleteUserRecord } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const token = await getSessionToken();
  deleteUserRecord(user.id);
  deleteSession(token);
  await clearSessionCookie();
  return jsonOk({ ok: true });
}
