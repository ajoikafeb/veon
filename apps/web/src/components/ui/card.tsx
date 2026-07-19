import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  header?: ReactNode;
  footer?: ReactNode;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
  variant?: "default" | "glass" | "elevated" | "interactive" | "aurora";
  onClick?: () => void;
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

const variantClasses = {
  default: [
    "bg-white dark:bg-neutral-900/50",
    "border border-neutral-200/60 dark:border-neutral-800/60",
    "rounded-xl",
    "shadow-premium",
  ].join(" "),
  glass: [
    "veon-glass",
    "rounded-xl",
    "shadow-premium",
  ].join(" "),
  elevated: [
    "bg-white dark:bg-neutral-900/70",
    "border border-neutral-200/40 dark:border-neutral-800/40",
    "rounded-xl",
    "shadow-premium-lg",
    "backdrop-blur-sm",
  ].join(" "),
  interactive: [
    "bg-white dark:bg-neutral-900/50",
    "border border-neutral-200/60 dark:border-neutral-800/60",
    "rounded-xl",
    "shadow-premium",
    "cursor-pointer",
    "transition-all duration-200 ease-out",
    "hover:shadow-glow hover:border-primary-500/30",
    "hover:-translate-y-0.5",
    "active:translate-y-0 active:shadow-premium",
  ].join(" "),
  aurora: [
    "relative overflow-hidden",
    "bg-white dark:bg-neutral-900/50",
    "border border-neutral-200/60 dark:border-neutral-800/60",
    "rounded-xl",
    "shadow-premium",
  ].join(" "),
};

export function Card({
  header,
  footer,
  padding = "md",
  hover = false,
  variant = "default",
  onClick,
  className,
  children,
  ...props
}: CardProps) {
  const isClickable = !!onClick;
  const effectiveVariant = isClickable ? "interactive" : variant;

  return (
    <div
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        variantClasses[effectiveVariant],
        hover && !isClickable && "hover:shadow-premium-lg hover:border-neutral-300/60 dark:hover:border-neutral-700/60 hover:-translate-y-0.5 transition-all duration-200",
        isClickable && "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
        effectiveVariant === "aurora" && "before:absolute before:inset-0 before:bg-gradient-mesh before:opacity-50 before:pointer-events-none before:z-0",
        className
      )}
      {...props}
    >
      {header && (
        <div className="px-4 py-3 border-b border-neutral-100/60 dark:border-neutral-800/60 relative z-10">
          {header}
        </div>
      )}
      <div className={cn(paddingClasses[padding], effectiveVariant === "aurora" && "relative z-10")}>
        {children}
      </div>
      {footer && (
        <div className="px-4 py-3 border-t border-neutral-100/60 dark:border-neutral-800/60 relative z-10">
          {footer}
        </div>
      )}
    </div>
  );
}
