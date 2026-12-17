import { getCurrentUser } from "@/lib/auth";
import { deleteTask, updateTask } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { taskPatchSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const { id } = await context.params;
    const body = await request.json();
    const patch = taskPatchSchema.parse(body);
    const task = updateTask(user.id, id, patch);
    if (!task) return jsonError("not_found", 404);
    return jsonOk({ task });
  } catch (error) {
    console.error("[tasks/PATCH]", error);
    return jsonError("validation_failed", 422);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const { id } = await context.params;
  const deleted = deleteTask(user.id, id);
  if (!deleted) return jsonError("not_found", 404);
  return jsonOk({ ok: true });
}
