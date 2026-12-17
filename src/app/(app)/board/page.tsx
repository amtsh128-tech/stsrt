import type { Metadata } from "next";
import { BoardView } from "./board-view";

export const metadata: Metadata = {
  title: "Kanban board",
  description: "Move work forward with drag-and-drop kanban columns.",
};

export default function BoardPage() {
  return <BoardView />;
}
