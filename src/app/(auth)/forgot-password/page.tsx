import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/forgot-form";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Reset your TaskFlow password.",
};

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
