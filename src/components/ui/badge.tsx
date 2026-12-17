import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-white/12 bg-white/[0.07] text-fg/85",
        violet: "border-[#8075FF]/30 bg-[#8075FF]/15 text-[#C9C3FF]",
        cyan: "border-[#35D6E8]/30 bg-[#35D6E8]/12 text-[#7FE7F2]",
        mint: "border-[#65E6B4]/30 bg-[#65E6B4]/12 text-[#8AEDC7]",
        amber: "border-[#F5B85C]/30 bg-[#F5B85C]/12 text-[#F9CE8E]",
        coral: "border-[#FF7296]/30 bg-[#FF7296]/12 text-[#FF9BB1]",
        outline: "border-line bg-transparent text-muted",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
