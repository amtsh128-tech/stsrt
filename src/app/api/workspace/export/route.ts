import { getCurrentUser } from "@/lib/auth";
import { listActivities, listCategories, listNotes, listNotifications, readDb } from "@/lib/db";
import { jsonError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const tasks = readDb().tasks.filter((task) => task.userId === user.id);
  const payload = {
    exportedAt: new Date().toISOString(),
    user,
    tasks,
    notes: listNotes(user.id),
    categories: listCategories(user.id),
    notifications: listNotifications(user.id),
    activities: listActivities(user.id),
  };
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="taskflow-export-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}
