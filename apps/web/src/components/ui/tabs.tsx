"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type TabsStyle = "underline" | "pill" | "elevated";

interface Tab {
  key: string;
  label: string;
  icon?: ReactNode;
  content?: ReactNode;
  count?: number;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  activeKey?: string;
  onChange?: (key: string) => void;
  style?: TabsStyle;
  className?: string;
  children?: ReactNode;
}

export function Tabs({ tabs, activeKey: controlledActive, onChange, style = "underline", className, children }: TabsProps) {
  const [internalActive, setInternalActive] = useState(tabs[0]?.key ?? "");
  const activeKey = controlledActive ?? internalActive;
  const tabsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);

  const handleChange = (key: string) => {
    onChange?.(key);
    if (controlledActive === undefined) setInternalActive(key);
  };

  useEffect(() => {
    if (style !== "underline" || !tabsRef.current || !indicatorRef.current) return;
    const activeTab = tabsRef.current.querySelector(`[data-tab-key="${activeKey}"]`) as HTMLElement;
    if (activeTab) {
      const { offsetLeft, offsetWidth } = activeTab;
      indicatorRef.current.style.left = `${offsetLeft}px`;
      indicatorRef.current.style.width = `${offsetWidth}px`;
    }
  }, [activeKey, style]);

  const activeTab = tabs.find((t) => t.key === activeKey);

  return (
    <div className={className}>
      <div
        ref={tabsRef}
        className={cn(
          "relative flex",
          style === "pill" && "gap-1 p-1 bg-neutral-100/80 dark:bg-neutral-800/60 rounded-xl w-fit backdrop-blur-sm",
          style === "elevated" && "gap-0.5 bg-white dark:bg-neutral-900/50 border border-neutral-200/60 dark:border-neutral-800/60 rounded-xl p-1 shadow-premium"
        )}
        role="tablist"
      >
        {style === "underline" && (
          <div
            ref={indicatorRef}
            className="absolute bottom-0 h-0.5 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-300 ease-out"
          />
        )}
        {tabs.map((tab) => (
          <button
            key={tab.key}
            data-tab-key={tab.key}
            role="tab"
            aria-selected={activeKey === tab.key}
            disabled={tab.disabled}
            onClick={() => handleChange(tab.key)}
            className={cn(
              "flex items-center gap-2 text-sm font-medium transition-all duration-200 cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              style === "underline" && [
                "px-3 py-2.5",
                activeKey === tab.key
                  ? "text-primary-600 dark:text-primary-400"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200",
              ],
              style === "pill" && [
                "px-3 py-2 rounded-lg",
                activeKey === tab.key
                  ? "bg-white dark:bg-neutral-700/60 text-neutral-900 dark:text-white shadow-sm"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200",
              ],
              style === "elevated" && [
                "px-4 py-2.5 rounded-lg",
                activeKey === tab.key
                  ? "bg-primary-50/80 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 shadow-sm"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800/40",
              ]
            )}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-2xs font-medium transition-colors",
                  activeKey === tab.key
                    ? "bg-primary-100/80 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
                    : "bg-neutral-100/80 dark:bg-neutral-700/60 text-neutral-500 dark:text-neutral-400"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
      {activeTab?.content && (
        <div className="mt-4" role="tabpanel">
          {activeTab.content}
        </div>
      )}
      {children}
    </div>
  );
}
