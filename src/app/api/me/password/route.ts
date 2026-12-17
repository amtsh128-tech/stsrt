import { getCurrentUser } from "@/lib/auth";
import { findUserById, hashPassword, updateUserRecord, verifyPassword } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api";
import { passwordChangeSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  try {
    const body = await request.json();
    const input = passwordChangeSchema.parse(body);
    const record = findUserById(user.id);
    if (!record || !verifyPassword(input.currentPassword, record.passwordHash)) {
      return jsonError("wrong_password", 400);
    }
    updateUserRecord(user.id, { passwordHash: hashPassword(input.newPassword) });
    return jsonOk({ ok: true });
  } catch (error) {
    console.error("[me/password]", error);
    return jsonError("validation_failed", 422);
  }
}
