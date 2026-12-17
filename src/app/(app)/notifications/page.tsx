import type { Metadata } from "next";
import { NotificationsView } from "./notifications-view";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Everything that needs your attention, in one place.",
};

export default function NotificationsPage() {
  return <NotificationsView />;
}
