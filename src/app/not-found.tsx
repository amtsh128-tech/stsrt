import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="aurora-shell grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-md rounded-4xl glass p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[#8075FF]/25 bg-[#8075FF]/12 text-[#C9C3FF]">
          <Compass className="h-6 w-6" />
        </span>
        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">404</p>
        <h1 className="mt-2 text-[24px] font-bold tracking-[-0.03em] text-fg">Page not found</h1>
        <p className="mx-auto mt-2 max-w-xs text-[12.5px] leading-relaxed text-muted">
          The page you&apos;re looking for has moved or never existed. Let&apos;s get you back to
          your workspace.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[linear-gradient(115deg,#7C6BFF,#635BFF_45%,#4F8BFF)] px-5 text-[13px] font-medium text-white shadow-[0_10px_30px_-12px_rgba(99,91,255,0.95)] transition hover:brightness-110"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
