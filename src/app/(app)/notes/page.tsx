import { Suspense } from "react";
import type { Metadata } from "next";
import { NotesView } from "./notes-view";

export const metadata: Metadata = {
  title: "Notes",
  description: "A quiet canvas for thinking out loud.",
};

export const dynamic = "force-dynamic";

export default function NotesPage() {
  return (
    <Suspense fallback={null}>
      <NotesView />
    </Suspense>
  );
}
