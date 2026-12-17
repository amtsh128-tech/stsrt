import type { Metadata } from "next";
import { AnalyticsView } from "./analytics-view";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Productivity trends, completion rates and workspace insights.",
};

export default function AnalyticsPage() {
  return <AnalyticsView />;
}
