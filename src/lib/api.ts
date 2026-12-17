import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentUser } from "./auth";
import type { PublicUser } from "./types";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function withUser<T>(
  handler: (user: PublicUser) => Promise<T> | T,
): Promise<T | NextResponse> {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthorized", 401);
  return handler(user);
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return jsonError("validation_failed", 422, {
      issues: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  console.error("[taskflow] api error", error);
  return jsonError("internal_error", 500);
}

export function firstIssue(error: ZodError): string {
  return error.issues[0]?.message ?? "validation_failed";
}
