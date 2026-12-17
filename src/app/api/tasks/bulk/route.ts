import { getCurrentUser } from "@/lib/auth";
import { bulkUpdateTasks } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { bulkActionSchema } from "@/lib/validations";
import type { Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const body = await request.json();
    const { ids, action, value } = bulkActionSchema.parse(body);

    let patch: Partial<Task> | { archive: boolean } | { delete: true };
    switch (action) {
      case "complete":
        patch = { status: "COMPLETED" };
        break;
      case "reopen":
        patch = { status: "TODO" };
        break;
      case "archive":
        patch = { archive: true };
        break;
      case "restore":
        patch = { archive: false };
        break;
      case "delete":
        patch = { delete: true };
        break;
      case "priority":
        patch = { priority: (value ?? "MEDIUM") as Task["priority"] };
        break;
      case "status":
        patch = { status: (value ?? "TODO") as Task["status"] };
        break;
      default:
        return jsonError("unknown_action", 422);
    }

    const changed = bulkUpdateTasks(user.id, ids, patch);
    return jsonOk({ changed });
  } catch (error) {
    console.error("[tasks/bulk]", error);
    return jsonError("validation_failed", 422);
  }
}
