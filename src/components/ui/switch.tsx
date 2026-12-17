"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-white/12 transition-colors duration-300",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
      "data-[state=checked]:bg-[linear-gradient(100deg,#635BFF,#35D6E8)] data-[state=unchecked]:bg-white/10",
      className,
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block h-[18px] w-[18px] rounded-full bg-white shadow-md transition-transform duration-300 ease-smooth",
        "data-[state=checked]:translate-x-[22px] data-[state=unchecked]:translate-x-[3px] rtl:data-[state=checked]:-translate-x-[22px] rtl:data-[state=unchecked]:-translate-x-[3px]",
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[6px] border border-white/25 bg-white/[0.04] transition-all duration-200",
      "hover:border-[#8075FF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8075FF]/60",
      "data-[state=checked]:border-transparent data-[state=checked]:bg-[linear-gradient(120deg,#635BFF,#7C6BFF)] data-[state=checked]:text-white",
      "data-[state=indeterminate]:border-transparent data-[state=indeterminate]:bg-[#8075FF] data-[state=indeterminate]:text-white",
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="grid place-items-center text-current">
      {props.checked === "indeterminate" ? (
        <Minus className="h-3 w-3" strokeWidth={3} />
      ) : (
        <Check className="h-3 w-3" strokeWidth={3.2} />
      )}
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = "Checkbox";
