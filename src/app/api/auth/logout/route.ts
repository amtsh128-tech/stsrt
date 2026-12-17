import { clearSessionCookie, getSessionToken } from "@/lib/auth";
import { deleteSession } from "@/lib/db";
import { jsonOk } from "@/lib/api";

export async function POST() {
  const token = await getSessionToken();
  deleteSession(token);
  await clearSessionCookie();
  return jsonOk({ ok: true });
}
