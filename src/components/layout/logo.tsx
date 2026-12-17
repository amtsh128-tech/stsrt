import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[13px] text-white",
        "bg-[linear-gradient(140deg,#8B7BFF_0%,#635BFF_46%,#2FC8DC_100%)]",
        "shadow-[0_10px_26px_-10px_rgba(99,91,255,0.95),inset_0_1px_0_rgba(255,255,255,0.35)]",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        width={size * 0.58}
        height={size * 0.58}
        className="relative z-10"
      >
        <path
          d="M4.5 7.2 12 3.4l7.5 3.8-7.5 3.8-7.5-3.8Z"
          fill="rgba(255,255,255,0.95)"
        />
        <path
          d="M6.6 11.4v3.1c0 .5.27.95.7 1.2l4.7 2.6 4.7-2.6c.43-.25.7-.7.7-1.2v-3.1l-5.4 2.75-5.4-2.75Z"
          fill="rgba(255,255,255,0.62)"
        />
      </svg>
      <span className="pointer-events-none absolute -end-3 -top-4 h-8 w-8 rounded-full bg-white/30 blur-xl" />
    </span>
  );
}

export function Logo({
  href = "/",
  collapsed,
  className,
}: {
  href?: string;
  collapsed?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5 rounded-xl outline-none", className)}
      aria-label="TaskFlow"
    >
      <LogoMark />
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span className="text-[17px] font-bold tracking-[-0.03em] text-fg">
            Task<span className="bg-brand-gradient bg-clip-text text-transparent">Flow</span>
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-muted/70">
            Aurora
          </span>
        </span>
      )}
    </Link>
  );
}
