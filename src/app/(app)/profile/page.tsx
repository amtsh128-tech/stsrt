import type { Metadata } from "next";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your profile, avatar and password.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
