import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
}

export function Breadcrumb({ items, separator, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && (
                <span className="text-neutral-300 dark:text-neutral-600" aria-hidden="true">
                  {separator || <ChevronRight className="h-3.5 w-3.5" />}
                </span>
              )}
              {isLast || !item.href && !item.onClick ? (
                <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  className={cn(
                    "text-sm font-medium text-neutral-600 dark:text-neutral-300",
                    "hover:text-neutral-900 dark:hover:text-white transition-colors",
                    item.onClick && "cursor-pointer"
                  )}
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
