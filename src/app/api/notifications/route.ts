import { getCurrentUser } from "@/lib/auth";
import { listNotifications, markAllNotificationsRead } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  return jsonOk({ notifications: listNotifications(user.id) });
}

export async function PATCH() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const changed = markAllNotificationsRead(user.id);
  return jsonOk({ changed, notifications: listNotifications(user.id) });
}
