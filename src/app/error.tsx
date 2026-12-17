"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[taskflow]", error);
  }, [error]);

  return (
    <div className="aurora-shell grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-md rounded-4xl glass p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[#FF7296]/25 bg-[#FF7296]/12 text-[#FF9BB1]">
          <TriangleAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-[24px] font-bold tracking-[-0.03em] text-fg">Something went wrong</h1>
        <p className="mx-auto mt-2 max-w-xs text-[12.5px] leading-relaxed text-muted">
          An unexpected error occurred. Try again — if it persists, refresh the page or sign back
          in.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[linear-gradient(115deg,#7C6BFF,#635BFF_45%,#4F8BFF)] px-5 text-[13px] font-medium text-white shadow-[0_10px_30px_-12px_rgba(99,91,255,0.95)] transition hover:brightness-110"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </div>
  );
}
