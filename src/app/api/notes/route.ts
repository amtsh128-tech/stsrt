import { getCurrentUser } from "@/lib/auth";
import { createNote, listNotes } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { noteInputSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  return jsonOk({ notes: listNotes(user.id) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const body = await request.json();
    const input = noteInputSchema.parse(body);
    const note = createNote(user.id, input);
    return jsonOk({ note }, { status: 201 });
  } catch (error) {
    console.error("[notes/POST]", error);
    return jsonError("validation_failed", 422);
  }
}
