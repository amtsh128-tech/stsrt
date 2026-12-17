import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { TEAM_MEMBERS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  const db = readDb();
  const team = TEAM_MEMBERS.map((member) => {
    const record = db.users.find((item) => item.id === member.id);
    return {
      id: member.id,
      name: record?.name ?? member.name,
      email: member.email,
      avatarColor: member.avatarColor,
      role: member.jobTitle,
      online: member.online,
    };
  });
  return jsonOk({ team });
}
