import { getCurrentUser } from "@/lib/auth";
import { resetUserWorkspace } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  resetUserWorkspace(user.id);
  return jsonOk({ ok: true });
}
