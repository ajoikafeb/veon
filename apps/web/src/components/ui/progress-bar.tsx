import { cn } from "@/lib/utils";

type ProgressBarVariant = "default" | "success" | "warning" | "danger" | "gradient";
type ProgressBarSize = "sm" | "md" | "lg";

interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  showLabel?: boolean;
  label?: string;
  className?: string;
}

const variantClasses: Record<ProgressBarVariant, string> = {
  default: "bg-gradient-to-r from-primary-500 to-accent-500",
  success: "bg-gradient-to-r from-success-500 to-success-400",
  warning: "bg-gradient-to-r from-warning-500 to-warning-400",
  danger: "bg-gradient-to-r from-danger-500 to-danger-400",
  gradient: "bg-gradient-to-r from-primary-500 via-accent-500 to-pink-500",
};

const sizeClasses: Record<ProgressBarSize, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2.5",
};

export function ProgressBar({
  value,
  max = 100,
  variant = "default",
  size = "md",
  showLabel = false,
  label,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            {label || "Progress"}
          </span>
          <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full bg-neutral-100/80 dark:bg-neutral-800/60 overflow-hidden backdrop-blur-sm",
          sizeClasses[size]
        )}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            variantClasses[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
