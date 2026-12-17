import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth";
import { getSettings, readDb } from "@/lib/db";
import { AuthProvider } from "@/components/providers/auth-provider";
import { WorkspaceProvider } from "@/components/providers/workspace-provider";
import { AppShell } from "@/components/layout/app-shell";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const settings = getSettings(user.id);
  const initialTasks = readDb()
    .tasks.filter((task) => task.userId === user.id)
    .sort((a, b) => a.order - b.order);

  return (
    <AuthProvider initialUser={user} initialSettings={settings}>
      <WorkspaceProvider initialTasks={initialTasks}>
        <AppShell>{children}</AppShell>
      </WorkspaceProvider>
    </AuthProvider>
  );
}
