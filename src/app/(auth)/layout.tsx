import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/layout/logo";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="aurora-shell relative min-h-dvh overflow-hidden lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="orb -start-24 top-0 h-96 w-96 animate-drift bg-[#635BFF]/30" />
        <div className="orb -end-24 bottom-0 h-96 w-96 animate-drift bg-[#35D6E8]/18 [animation-delay:-10s]" />
      </div>

      <div className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:py-8">
        <div className="flex items-center justify-between">
          <Logo href="/" />
          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <p className="text-center text-[10.5px] text-muted/70">
          <Link href="/" className="transition hover:text-fg">
            TaskFlow Labs
          </Link>
          {" · "}
          {new Date().getFullYear()}
        </p>
      </div>

      <AuthShowcase />
    </div>
  );
}
