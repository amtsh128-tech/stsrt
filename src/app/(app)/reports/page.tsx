import type { Metadata } from "next";
import { ReportsView } from "./reports-view";

export const metadata: Metadata = {
  title: "Reports",
  description: "Build custom reports and export them as CSV or PDF.",
};

export default function ReportsPage() {
  return <ReportsView />;
}
