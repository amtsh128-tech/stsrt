import { getCurrentUser } from "@/lib/auth";
import { deleteNotification, updateNotification } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const updated = updateNotification(user.id, id, {
    read: typeof body.read === "boolean" ? body.read : true,
  });
  if (!updated) return jsonError("not_found", 404);
  return jsonOk({ notification: updated });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const { id } = await context.params;
  const removed = deleteNotification(user.id, id);
  if (!removed) return jsonError("not_found", 404);
  return jsonOk({ ok: true });
}
