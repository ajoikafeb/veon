"use client";

import { type ButtonHTMLAttributes, forwardRef, useState, useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success" | "gradient" | "glow";
type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  glow?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: [
    "bg-primary-600 text-white",
    "hover:bg-primary-700 active:bg-primary-800",
    "dark:bg-primary-500 dark:hover:bg-primary-400",
    "shadow-sm hover:shadow-glow",
    "transition-all duration-200",
  ].join(" "),
  secondary: [
    "bg-neutral-100 text-neutral-900",
    "hover:bg-neutral-200 active:bg-neutral-300",
    "dark:bg-neutral-800/60 dark:text-neutral-100",
    "dark:hover:bg-neutral-700/60 dark:active:bg-neutral-600/60",
    "border border-neutral-200/60 dark:border-neutral-700/40",
    "transition-all duration-200",
  ].join(" "),
  outline: [
    "border border-neutral-300/80 text-neutral-700",
    "hover:bg-neutral-50 active:bg-neutral-100",
    "dark:border-neutral-600/60 dark:text-neutral-200",
    "dark:hover:bg-neutral-800/60 dark:active:bg-neutral-700/60",
    "transition-all duration-200",
  ].join(" "),
  ghost: [
    "text-neutral-600",
    "hover:bg-neutral-100/80 hover:text-neutral-900",
    "active:bg-neutral-200/80",
    "dark:text-neutral-400",
    "dark:hover:bg-neutral-800/60 dark:hover:text-neutral-100",
    "dark:active:bg-neutral-700/60",
    "transition-all duration-200",
  ].join(" "),
  danger: [
    "bg-danger-600 text-white",
    "hover:bg-danger-700 active:bg-danger-800",
    "dark:bg-danger-500 dark:hover:bg-danger-400",
    "shadow-sm hover:shadow-glow-danger",
    "transition-all duration-200",
  ].join(" "),
  success: [
    "bg-success-600 text-white",
    "hover:bg-success-700 active:bg-success-800",
    "dark:bg-success-500 dark:hover:bg-success-400",
    "shadow-sm hover:shadow-glow-success",
    "transition-all duration-200",
  ].join(" "),
  gradient: [
    "bg-gradient-to-r from-primary-600 to-accent-600 text-white",
    "hover:from-primary-700 hover:to-accent-700",
    "active:from-primary-800 active:to-accent-800",
    "shadow-sm hover:shadow-glow",
    "transition-all duration-200",
  ].join(" "),
  glow: [
    "bg-primary-600 text-white",
    "hover:bg-primary-500 active:bg-primary-700",
    "shadow-glow hover:shadow-glow-lg",
    "transition-all duration-200",
  ].join(" "),
};

const sizeClasses: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs gap-1 rounded-md",
  sm: "h-8 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-9 px-4 text-sm gap-1.5 rounded-lg",
  lg: "h-10 px-5 text-base gap-2 rounded-xl",
  xl: "h-12 px-6 text-base gap-2.5 rounded-xl",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      icon,
      iconRight,
      glow = false,
      className,
      disabled,
      children,
      type = "button",
      onClick,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const id = Date.now();
          setRipples((prev) => [...prev, { x, y, id }]);
          setTimeout(() => {
            setRipples((prev) => prev.filter((r) => r.id !== id));
          }, 600);
        }
        onClick?.(e);
      },
      [onClick]
    );

    return (
      <button
        ref={buttonRef}
        type={type}
        disabled={disabled || loading}
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center font-medium cursor-pointer relative overflow-hidden",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "active:scale-[0.98]",
          variantClasses[variant],
          sizeClasses[size],
          glow && "shadow-glow hover:shadow-glow-lg",
          className
        )}
        {...props}
      >
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 animate-ping pointer-events-none"
            style={{ left: ripple.x, top: ripple.y }}
          />
        ))}
        {loading && (
          <svg
            className="animate-spin shrink-0"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {!loading && icon && <span className="shrink-0">{icon}</span>}
        {children}
        {iconRight && <span className="shrink-0">{iconRight}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize };
