import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "primary" | "success" | "warning" | "danger" | "info" | "outline" | "accent";
type BadgeSize = "xs" | "sm" | "md";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  glow?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: [
    "bg-neutral-100/80 text-neutral-700",
    "dark:bg-neutral-800/60 dark:text-neutral-300",
    "border border-neutral-200/40 dark:border-neutral-700/30",
  ].join(" "),
  primary: [
    "bg-primary-50/80 text-primary-700",
    "dark:bg-primary-900/20 dark:text-primary-300",
    "border border-primary-200/40 dark:border-primary-800/30",
  ].join(" "),
  success: [
    "bg-success-50/80 text-success-700",
    "dark:bg-success-900/20 dark:text-success-300",
    "border border-success-200/40 dark:border-success-800/30",
  ].join(" "),
  warning: [
    "bg-warning-50/80 text-warning-700",
    "dark:bg-warning-900/20 dark:text-warning-300",
    "border border-warning-200/40 dark:border-warning-800/30",
  ].join(" "),
  danger: [
    "bg-danger-50/80 text-danger-700",
    "dark:bg-danger-900/20 dark:text-danger-300",
    "border border-danger-200/40 dark:border-danger-800/30",
  ].join(" "),
  info: [
    "bg-info-50/80 text-info-700",
    "dark:bg-info-900/20 dark:text-info-300",
    "border border-info-200/40 dark:border-info-800/30",
  ].join(" "),
  outline: [
    "border border-neutral-300/60 text-neutral-600",
    "dark:border-neutral-600/50 dark:text-neutral-400",
  ].join(" "),
  accent: [
    "bg-gradient-to-r from-primary-50 to-accent-50 text-primary-700",
    "dark:from-primary-900/20 dark:to-accent-900/20 dark:text-primary-300",
    "border border-primary-200/40 dark:border-primary-800/30",
  ].join(" "),
};

const sizeClasses: Record<BadgeSize, string> = {
  xs: "h-4 px-1.5 text-2xs",
  sm: "h-5 px-1.5 text-2xs",
  md: "h-6 px-2 text-xs",
};

const dotColorClasses: Record<BadgeVariant, string> = {
  default: "bg-neutral-500",
  primary: "bg-primary-500",
  success: "bg-success-500",
  warning: "bg-warning-500",
  danger: "bg-danger-500",
  info: "bg-info-500",
  outline: "bg-neutral-400",
  accent: "bg-primary-500",
};

export function Badge({
  variant = "default",
  size = "md",
  dot = false,
  glow = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap",
        variantClasses[variant],
        sizeClasses[size],
        glow && variant === "danger" && "shadow-glow-danger/30",
        glow && variant === "success" && "shadow-glow-success/30",
        glow && variant === "primary" && "shadow-glow/30",
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            dotColorClasses[variant],
            "animate-pulse-slow"
          )}
        />
      )}
      {children}
    </span>
  );
}
