"use client";

import { forwardRef, useState, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  size?: "sm" | "md";
  label?: string;
}

const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  ({ checked, defaultChecked, onChange, size = "md", label, disabled, className, ...props }, ref) => {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);
    const sizeConfig = {
      sm: { track: "w-8 h-4", thumb: "h-3 w-3", translate: "translate-x-4" },
      md: { track: "w-10 h-5", thumb: "h-4 w-4", translate: "translate-x-5" },
    };
    const s = sizeConfig[size];

    const handleClick = () => {
      if (disabled) return;
      const newValue = !isChecked;
      if (!isControlled) setInternalChecked(newValue);
      onChange?.(newValue);
    };

    const isChecked = isControlled ? checked : internalChecked;

    return (
      <label
        className={cn(
          "inline-flex items-center gap-2 cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={isChecked}
          disabled={disabled}
          onClick={handleClick}
          className={cn(
            "relative inline-flex shrink-0 rounded-full transition-all duration-300 cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
            s.track,
            isChecked
              ? "bg-gradient-to-r from-primary-500 to-accent-500 shadow-glow/20"
              : "bg-neutral-300/80 dark:bg-neutral-600/80"
          )}
          {...props}
        >
          <span
            className={cn(
              "pointer-events-none inline-block rounded-full bg-white shadow-sm transform transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              s.thumb,
              isChecked ? s.translate : "translate-x-0.5"
            )}
            style={{ marginTop: "2px" }}
          />
        </button>
        {label && (
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300 select-none">
            {label}
          </span>
        )}
      </label>
    );
  }
);

Toggle.displayName = "Toggle";

export { Toggle, type ToggleProps };
