"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  indicatorClassName,
  gradient = "linear-gradient(90deg,#635BFF,#35D6E8)",
  label,
}: {
  value: number;
  className?: string;
  indicatorClassName?: string;
  gradient?: string;
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/10", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-smooth", indicatorClassName)}
        style={{ width: `${clamped}%`, background: gradient }}
      />
    </div>
  );
}
