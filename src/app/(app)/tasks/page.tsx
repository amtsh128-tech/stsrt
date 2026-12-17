import { Suspense } from "react";
import type { Metadata } from "next";
import { TasksView } from "./tasks-view";

export const metadata: Metadata = {
  title: "Tasks",
  description: "Create, filter and organise every task in your workspace.",
};

export const dynamic = "force-dynamic";

export default function TasksPage() {
  return (
    <Suspense fallback={null}>
      <TasksView />
    </Suspense>
  );
}
