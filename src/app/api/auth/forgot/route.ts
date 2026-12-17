import { jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * Password reset requests intentionally return a generic response so the
 * endpoint cannot be used to enumerate registered email addresses.
 * A production deployment would enqueue a signed, single-use reset link.
 */
export async function POST(request: Request) {
  await request.json().catch(() => ({}));
  return jsonOk({ ok: true });
}
