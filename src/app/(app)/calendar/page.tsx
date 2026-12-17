import type { Metadata } from "next";
import { CalendarView } from "./calendar-view";

export const metadata: Metadata = {
  title: "Calendar",
  description: "Month, week and day views of every deadline.",
};

export default function CalendarPage() {
  return <CalendarView />;
}
