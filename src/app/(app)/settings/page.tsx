import type { Metadata } from "next";
import { SettingsView } from "./settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Appearance, language, notifications and account preferences.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
