import { getCurrentUser } from "@/lib/auth";
import { deleteNote, updateNote } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { notePatchSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const { id } = await context.params;
    const body = await request.json();
    const patch = notePatchSchema.parse(body);
    const note = updateNote(user.id, id, patch);
    if (!note) return jsonError("not_found", 404);
    return jsonOk({ note });
  } catch (error) {
    console.error("[notes/PATCH]", error);
    return jsonError("validation_failed", 422);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const { id } = await context.params;
  const deleted = deleteNote(user.id, id);
  if (!deleted) return jsonError("not_found", 404);
  return jsonOk({ ok: true });
}
