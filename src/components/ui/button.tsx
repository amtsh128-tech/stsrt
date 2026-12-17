"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all duration-200 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "bg-[linear-gradient(115deg,#7C6BFF_0%,#635BFF_45%,#4F8BFF_100%)] text-white shadow-[0_10px_30px_-12px_rgba(99,91,255,0.95)] hover:shadow-[0_16px_38px_-14px_rgba(99,91,255,1)] hover:brightness-[1.07]",
        secondary:
          "border border-white/12 bg-white/[0.06] text-fg backdrop-blur-xl hover:bg-white/[0.1] hover:border-white/20",
        outline:
          "border border-line bg-transparent text-fg hover:border-[#8075FF]/45 hover:bg-[#8075FF]/[0.08]",
        ghost: "text-muted hover:bg-white/[0.07] hover:text-fg",
        soft: "bg-[#8075FF]/14 text-[#C9C3FF] hover:bg-[#8075FF]/22",
        destructive:
          "bg-[#FF7296]/15 text-[#FF8FA9] border border-[#FF7296]/30 hover:bg-[#FF7296]/25",
        success: "bg-[#65E6B4]/16 text-[#6FE9BD] border border-[#65E6B4]/30 hover:bg-[#65E6B4]/24",
        link: "text-[#8075FF] underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-[34px] gap-1.5 rounded-lg px-3 text-[13px]",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-[15px]",
        icon: "h-9 w-9",
        "icon-sm": "h-8 w-8 rounded-lg",
      },
      full: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, full, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, full, className }))}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
