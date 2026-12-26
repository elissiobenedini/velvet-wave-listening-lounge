import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ label, active = false, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={active || undefined}
      className={cn(
        "glass grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-foreground transition active:scale-90 [&_svg]:size-5",
        active && "text-primary",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
GlassButton.displayName = "GlassButton";
