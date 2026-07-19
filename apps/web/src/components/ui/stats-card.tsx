import { type ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string | number;
  change?: number;
  icon: ReactNode;
  iconColor?: "primary" | "success" | "danger" | "warning" | "info";
  prefix?: string;
  suffix?: string;
  description?: string;
  className?: string;
  variant?: "default" | "glass" | "elevated";
}

export function StatsCard({
  label,
  value,
  change,
  icon,
  iconColor = "primary",
  prefix,
  suffix,
  description,
  className,
  variant = "default",
}: StatsCardProps) {
  const trend = change !== undefined ? (change > 0 ? "up" : change < 0 ? "down" : "neutral") : undefined;

  const iconColorClasses: Record<string, { bg: string; text: string; glow: string }> = {
    primary: {
      bg: "bg-primary-50/80 dark:bg-primary-900/20",
      text: "text-primary-600 dark:text-primary-400",
      glow: "shadow-glow/10",
    },
    success: {
      bg: "bg-success-50/80 dark:bg-success-900/20",
      text: "text-success-600 dark:text-success-400",
      glow: "shadow-glow-success/10",
    },
    danger: {
      bg: "bg-danger-50/80 dark:bg-danger-900/20",
      text: "text-danger-600 dark:text-danger-400",
      glow: "shadow-glow-danger/10",
    },
    warning: {
      bg: "bg-warning-50/80 dark:bg-warning-900/20",
      text: "text-warning-600 dark:text-warning-400",
      glow: "shadow-glow-warning/10",
    },
    info: {
      bg: "bg-info-50/80 dark:bg-info-900/20",
      text: "text-info-600 dark:text-info-400",
      glow: "shadow-glow/10",
    },
  };

  const iconClasses = iconColorClasses[iconColor];

  const variantClasses = {
    default: [
      "bg-white dark:bg-neutral-900/50",
      "border border-neutral-200/60 dark:border-neutral-800/60",
      "rounded-xl shadow-premium",
    ].join(" "),
    glass: [
      "veon-glass rounded-xl shadow-premium",
    ].join(" "),
    elevated: [
      "bg-white dark:bg-neutral-900/70",
      "border border-neutral-200/40 dark:border-neutral-800/40",
      "rounded-xl shadow-premium-lg backdrop-blur-sm",
    ].join(" "),
  };

  return (
    <div
      className={cn(
        "p-5 transition-all duration-200",
        "hover:shadow-premium-lg hover:-translate-y-0.5",
        variantClasses[variant],
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 truncate">
            {label}
          </p>
          <div className="mt-2 flex items-baseline gap-1">
            {prefix && (
              <span className="text-lg font-semibold text-neutral-400 dark:text-neutral-500">{prefix}</span>
            )}
            <p className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
              {value}
            </p>
            {suffix && (
              <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{suffix}</span>
            )}
          </div>
          {description && (
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 truncate">{description}</p>
          )}
          {trend && (
            <div
              className={cn(
                "mt-2 inline-flex items-center gap-1 text-xs font-medium",
                trend === "up" && "text-success-600 dark:text-success-400",
                trend === "down" && "text-danger-600 dark:text-danger-400",
                trend === "neutral" && "text-neutral-500 dark:text-neutral-400"
              )}
            >
              {trend === "up" && <TrendingUp className="h-3.5 w-3.5" />}
              {trend === "down" && <TrendingDown className="h-3.5 w-3.5" />}
              {trend === "neutral" && <Minus className="h-3.5 w-3.5" />}
              {Math.abs(change!)}%
            </div>
          )}
        </div>
        <div className={cn("p-2.5 rounded-xl shrink-0 border border-transparent", iconClasses.bg, iconClasses.glow)}>
          <div className={iconClasses.text}>{icon}</div>
        </div>
      </div>
    </div>
  );
}
