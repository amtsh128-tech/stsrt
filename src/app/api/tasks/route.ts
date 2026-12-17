import { getCurrentUser } from "@/lib/auth";
import { createTask, readDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { taskInputSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const tasks = readDb()
    .tasks.filter((task) => task.userId === user.id)
    .sort((a, b) => a.order - b.order);
  return jsonOk({ tasks });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const body = await request.json();
    const input = taskInputSchema.parse(body);
    const task = createTask(user.id, input);
    return jsonOk({ task }, { status: 201 });
  } catch (error) {
    console.error("[tasks/POST]", error);
    return jsonError("validation_failed", 422);
  }
}
