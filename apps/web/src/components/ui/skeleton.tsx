import { cn } from "@/lib/utils";

type SkeletonVariant = "text" | "circular" | "rectangular" | "card" | "avatar" | "table-row";

interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  count?: number;
  width?: string | number;
  height?: string | number;
}

const variantClasses: Record<SkeletonVariant, string> = {
  text: "h-4 rounded-lg",
  circular: "rounded-full",
  rectangular: "rounded-xl",
  card: "h-40 rounded-xl",
  avatar: "h-10 w-10 rounded-full",
  "table-row": "h-12 rounded-lg",
};

export function Skeleton({ variant = "text", className, count = 1, width, height }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "bg-neutral-100/80 dark:bg-neutral-800/60 animate-pulse",
            variantClasses[variant],
            className
          )}
          style={{
            width: width ?? (variant === "circular" || variant === "avatar" ? undefined : "100%"),
            height,
          }}
        />
      ))}
    </>
  );
}

export function SkeletonCard({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-neutral-900/50 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60 p-4 space-y-3 shadow-premium-sm",
        className
      )}
    >
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      {Array.from({ length: Math.max(0, lines - 2) }).map((_, i) => (
        <Skeleton key={i} className="h-3 w-2/3" />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="w-full space-y-2">
      <div className="flex gap-4 px-4 py-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 px-4 py-3 border-b border-neutral-100/40 dark:border-neutral-800/40">
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}
