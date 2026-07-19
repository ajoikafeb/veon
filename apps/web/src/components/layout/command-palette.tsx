"use client";

import { useState, useEffect, useCallback, useRef, useMemo, useImperativeHandle } from "react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import {
  Search,
  LayoutDashboard,
  Megaphone,
  FileText,
  Wallet,
  Users,
  UserCheck,
  Bell,
  ListTodo,
  ClipboardCheck,
  Star,
  Settings,
  LogOut,
  CreditCard,
  Landmark,
  History,
  Fingerprint,
  ArrowRight,
  CornerDownLeft,
} from "lucide-react";

interface CommandItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  action?: () => void;
  category: string;
  keywords: string[];
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const commands = useMemo<CommandItem[]>(() => {
    const role = user?.role || "CUSTOMER";
    const base = `/${role.toLowerCase()}`;

    const navItems: Record<string, CommandItem[]> = {
      CUSTOMER: [
        { id: "c-dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/customer", category: "Navigation", keywords: ["home", "overview"] },
        { id: "c-campaigns", label: "Campaigns", icon: Megaphone, href: "/customer/campaigns", category: "Navigation", keywords: ["ads", "promote"] },
        { id: "c-new", label: "Create Campaign", icon: Megaphone, href: "/customer/campaigns/new", category: "Navigation", keywords: ["new", "create", "add"] },
        { id: "c-templates", label: "Templates", icon: FileText, href: "/customer/templates", category: "Navigation", keywords: ["preset", "saved"] },
        { id: "c-wallet", label: "Wallet", icon: Wallet, href: "/customer/wallet", category: "Navigation", keywords: ["balance", "funds", "money"] },
        { id: "c-workers", label: "Trusted Workers", icon: UserCheck, href: "/customer/trusted-workers", category: "Navigation", keywords: ["saved", "favorite"] },
        { id: "c-groups", label: "Groups", icon: Users, href: "/customer/groups", category: "Navigation", keywords: ["community"] },
        { id: "c-notifications", label: "Notifications", icon: Bell, href: "/customer/notifications", category: "Navigation", keywords: ["alerts"] },
      ],
      WORKER: [
        { id: "w-dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/worker", category: "Navigation", keywords: ["home", "overview"] },
        { id: "w-tasks", label: "Available Tasks", icon: ListTodo, href: "/worker/tasks", category: "Navigation", keywords: ["find", "earn"] },
        { id: "w-my-tasks", label: "My Tasks", icon: ClipboardCheck, href: "/worker/my-tasks", category: "Navigation", keywords: ["active", "completed"] },
        { id: "w-wallet", label: "Wallet", icon: Wallet, href: "/worker/wallet", category: "Navigation", keywords: ["balance", "earnings"] },
        { id: "w-reputation", label: "Reputation", icon: Star, href: "/worker/reputation", category: "Navigation", keywords: ["score", "rating"] },
        { id: "w-identity", label: "Identity", icon: Fingerprint, href: "/worker/identity", category: "Navigation", keywords: ["verify", "kyc"] },
        { id: "w-notifications", label: "Notifications", icon: Bell, href: "/worker/notifications", category: "Navigation", keywords: ["alerts"] },
      ],
      OWNER: [
        { id: "o-dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/owner", category: "Navigation", keywords: ["home", "overview"] },
        { id: "o-campaigns", label: "Campaigns", icon: Megaphone, href: "/owner/campaigns", category: "Navigation", keywords: ["manage"] },
        { id: "o-users", label: "Users", icon: Users, href: "/owner/users", category: "Navigation", keywords: ["people", "accounts"] },
        { id: "o-workers", label: "Workers", icon: UserCheck, href: "/owner/workers", category: "Navigation", keywords: ["providers"] },
        { id: "o-withdrawals", label: "Withdrawals", icon: CreditCard, href: "/owner/withdrawals", category: "Navigation", keywords: ["payouts"] },
        { id: "o-treasury", label: "Treasury", icon: Landmark, href: "/owner/treasury", category: "Navigation", keywords: ["balance", "funds"] },
        { id: "o-audit", label: "Audit Log", icon: History, href: "/owner/audit", category: "Navigation", keywords: ["logs", "history"] },
        { id: "o-settings", label: "Settings", icon: Settings, href: "/owner/settings", category: "Navigation", keywords: ["config"] },
      ],
    };

    const items = navItems[role] || navItems.CUSTOMER;

    const actions: CommandItem[] = [
      { id: "a-settings", label: "Go to Settings", icon: Settings, href: `${base}/settings`, category: "Actions", keywords: ["config", "preferences"] },
      { id: "a-notifications", label: "View Notifications", icon: Bell, href: `${base}/notifications`, category: "Actions", keywords: ["alerts"] },
      { id: "a-logout", label: "Log Out", icon: LogOut, action: logout, category: "Actions", keywords: ["signout", "exit"] },
    ];

    return [...items, ...actions];
  }, [user?.role, logout]);

  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    const lower = query.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(lower) ||
        cmd.keywords.some((k) => k.includes(lower))
    );
  }, [commands, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach((item) => {
      const group = map.get(item.category) || [];
      group.push(item);
      map.set(item.category, group);
    });
    return map;
  }, [filtered]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      previouslyFocused.current = document.activeElement as HTMLElement;
      setTimeout(() => inputRef.current?.focus(), 50);
    } else if (previouslyFocused.current) {
      setTimeout(() => previouslyFocused.current?.focus(), 10);
      previouslyFocused.current = null;
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeCommand = useCallback(
    (cmd: CommandItem) => {
      onClose();
      if (cmd.action) {
        cmd.action();
      } else if (cmd.href) {
        router.push(cmd.href);
      }
    },
    [onClose, router]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length > 0) {
          setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
        }
      }
      if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        executeCommand(filtered[selectedIndex]);
      }
    },
    [filtered, selectedIndex, executeCommand, onClose]
  );

  useEffect(() => {
    const scrollIntoView = () => {
      if (listRef.current) {
        const selected = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
        selected?.scrollIntoView({ block: "nearest" });
      }
    };
    scrollIntoView();
  }, [selectedIndex]);

  if (!open) return null;

  let runningIndex = -1;

  return (
    <div className="fixed inset-0 z-modal flex items-start justify-center pt-[15vh] px-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className={cn(
          "relative z-10 w-full max-w-lg bg-white dark:bg-neutral-900 rounded-xl",
          "border border-neutral-200 dark:border-neutral-800 shadow-2xl",
          "animate-scale-in origin-top",
          "overflow-hidden"
        )}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 border-b border-neutral-200 dark:border-neutral-800">
          <Search className="h-4 w-4 text-neutral-400 dark:text-neutral-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search..."
            className="flex-1 h-12 bg-transparent text-sm text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 outline-none"
          />
          <kbd className="text-[10px] font-medium text-neutral-400 dark:text-neutral-500 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-700">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="max-h-[min(320px,50vh)] overflow-y-auto py-2">
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">No results found.</p>
            </div>
          )}

          {Array.from(grouped.entries()).map(([category, items]) => (
            <div key={category}>
              <p className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                {category}
              </p>
              {items.map((cmd) => {
                runningIndex++;
                const idx = runningIndex;
                const Icon = cmd.icon;
                const isSelected = idx === selectedIndex;

                return (
                  <button
                    key={cmd.id}
                    data-index={idx}
                    onClick={() => executeCommand(cmd)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer",
                      isSelected
                        ? "bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                        : "text-neutral-600 dark:text-neutral-400"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-left truncate">{cmd.label}</span>
                    {cmd.href && (
                      <ArrowRight className="h-3.5 w-3.5 text-neutral-300 dark:text-neutral-600" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800 px-4 py-2 flex items-center gap-4 text-[11px] text-neutral-400 dark:text-neutral-500">
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded border border-neutral-200 dark:border-neutral-700 font-medium">↑↓</kbd>
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <CornerDownLeft className="h-3 w-3" />
            Select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded border border-neutral-200 dark:border-neutral-700 font-medium">Esc</kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
