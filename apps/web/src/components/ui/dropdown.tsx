"use client";

import { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface DropdownItem {
  key: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  onSelect: (key: string) => void;
  align?: "left" | "right";
  width?: "auto" | "trigger" | number;
  className?: string;
}

export function Dropdown({ trigger, items, onSelect, align = "left", width = "auto", className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const focusable = itemsRef.current?.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([data-separator]):not([disabled])'
        );
        if (!focusable?.length) return;
        const idx = Array.from(focusable).indexOf(document.activeElement as HTMLElement);
        const next = e.key === "ArrowDown"
          ? (idx + 1) % focusable.length
          : (idx - 1 + focusable.length) % focusable.length;
        focusable[next].focus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, close]);

  const widthStyle = width === "auto" ? {} : width === "trigger" ? { width: "100%" } : { width };

  return (
    <div ref={ref} className={cn("relative inline-block", className)}>
      <div onClick={() => setOpen(!open)} className="cursor-pointer">
        {trigger}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={itemsRef}
            role="menu"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "absolute z-dropdown mt-1 min-w-[160px] py-1",
              "bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl",
              "rounded-xl border border-neutral-200/60 dark:border-neutral-800/60",
              "shadow-premium-xl",
              align === "right" && "right-0"
            )}
            style={widthStyle}
          >
            {items.map((item) => {
              if (item.separator) {
                return (
                  <div
                    key={item.key}
                    data-separator
                    className="my-1 border-t border-neutral-100/60 dark:border-neutral-800/60"
                  />
                );
              }
              return (
                <button
                  key={item.key}
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    onSelect(item.key);
                    close();
                  }}
                  className={cn(
                    "flex items-center gap-2 w-full px-3 py-2 text-sm text-left transition-all duration-150 cursor-pointer",
                    "focus-visible:outline-none focus-visible:bg-neutral-50/80 dark:focus-visible:bg-neutral-800/60",
                    item.disabled && "opacity-50 cursor-not-allowed",
                    item.danger
                      ? "text-danger-600 dark:text-danger-400 hover:bg-danger-50/80 dark:hover:bg-danger-900/20"
                      : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50/80 dark:hover:bg-neutral-800/60"
                  )}
                >
                  {item.icon && <span className="shrink-0 text-neutral-400 dark:text-neutral-500">{item.icon}</span>}
                  {item.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
