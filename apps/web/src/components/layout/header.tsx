"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  User,
  Settings,
  Command,
} from "lucide-react";

interface HeaderProps {
  onMenuToggle: () => void;
  onCommandPalette?: () => void;
}

export function Header({ onMenuToggle, onCommandPalette }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return true;
    const stored = localStorage.getItem("theme");
    if (stored) return stored === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const pageTitle = getPageTitle(pathname);

  const roleBadgeVariant: Record<string, "primary" | "success" | "warning" | "info" | "default"> = {
    CUSTOMER: "primary",
    WORKER: "success",
    OWNER: "warning",
  };

  const roleLabel = user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : "User";

  return (
    <header className="sticky top-0 z-sticky h-14 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-200/60 dark:border-neutral-800/60 flex items-center justify-between px-4 lg:px-6 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100/80 dark:text-neutral-400 dark:hover:bg-neutral-800/60 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
          {pageTitle}
        </h1>
      </div>

      <button
        onClick={onCommandPalette}
        className={cn(
          "hidden sm:flex items-center gap-2 bg-neutral-100/60 dark:bg-neutral-800/40 rounded-xl px-3 py-1.5 w-64 transition-all duration-200 cursor-pointer",
          "border border-neutral-200/40 dark:border-neutral-700/30",
          "hover:bg-neutral-200/60 dark:hover:bg-neutral-700/40 hover:border-neutral-300/60 dark:hover:border-neutral-600/40",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
          searchFocused && "ring-2 ring-primary-500/50 ring-offset-2 ring-offset-white dark:ring-offset-neutral-950 border-primary-500/50"
        )}
        aria-label="Search"
      >
        <Search className="h-4 w-4 text-neutral-400 dark:text-neutral-500 shrink-0" />
        <span className="text-sm text-neutral-500 dark:text-neutral-400 flex-1 text-left">
          Search...
        </span>
        <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-2xs font-medium text-neutral-400 dark:text-neutral-500 bg-white/80 dark:bg-neutral-800/60 rounded-md border border-neutral-200/60 dark:border-neutral-700/40">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <div className="flex items-center gap-0.5">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100/80 dark:text-neutral-400 dark:hover:bg-neutral-800/60 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        <button
          className="relative p-2 rounded-lg text-neutral-500 hover:bg-neutral-100/80 dark:text-neutral-400 dark:hover:bg-neutral-800/60 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
          aria-label="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" />
        </button>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
            aria-label="Profile menu"
            aria-expanded={dropdownOpen}
          >
            <Avatar name={user?.name || "User"} src={user?.avatar} size="sm" />
            <span className="hidden md:block text-sm font-medium text-neutral-700 dark:text-neutral-300 max-w-[120px] truncate">
              {user?.name}
            </span>
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-dropdown"
                  onClick={() => setDropdownOpen(false)}
                  aria-hidden="true"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="absolute right-0 mt-2 w-60 bg-white dark:bg-neutral-900/95 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60 shadow-premium-xl z-dropdown py-1 backdrop-blur-xl origin-top-right"
                >
                  <div className="px-4 py-3 border-b border-neutral-100/60 dark:border-neutral-800/60">
                    <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      {user?.email}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <Badge variant={roleBadgeVariant[user?.role || "CUSTOMER"]} className="text-2xs px-1.5 py-0">
                        {roleLabel}
                      </Badge>
                      {user?.identityTier && (
                        <Badge variant="outline" className="text-2xs px-1.5 py-0">
                          {user.identityTier}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        router.push(`/${user?.role?.toLowerCase() || 'customer'}/settings`);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50/80 dark:hover:bg-neutral-800/60 transition-all duration-200 cursor-pointer"
                    >
                      <User className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
                      Profile
                    </button>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        router.push(`/${user?.role?.toLowerCase() || 'customer'}/settings`);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50/80 dark:hover:bg-neutral-800/60 transition-all duration-200 cursor-pointer"
                    >
                      <Settings className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
                      Settings
                    </button>
                  </div>
                  <div className="border-t border-neutral-100/60 dark:border-neutral-800/60 py-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-danger-600 dark:text-danger-400 hover:bg-danger-50/80 dark:hover:bg-danger-900/10 transition-all duration-200 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      Logout
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

function getPageTitle(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1];

  if (segments.length <= 1) {
    const role = segments[0];
    return role ? `${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard` : "Dashboard";
  }

  const titles: Record<string, string> = {
    campaigns: "Campaigns",
    new: "New Campaign",
    templates: "Templates",
    wallet: "Wallet",
    "trusted-workers": "Trusted Workers",
    groups: "Groups",
    notifications: "Notifications",
    settings: "Settings",
    tasks: "Available Tasks",
    "my-tasks": "My Tasks",
    reputation: "Reputation",
    identity: "Identity",
    users: "Users",
    workers: "Workers",
    withdrawals: "Withdrawals",
    treasury: "Treasury",
    audit: "Audit Log",
    verification: "Verification Engine",
    submissions: "Submissions",
    fraud: "Fraud Signals",
    blacklist: "Blacklist",
    whitelist: "Whitelist",
    logs: "Audit Trail",
  };

  return titles[last] || last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, " ");
}
