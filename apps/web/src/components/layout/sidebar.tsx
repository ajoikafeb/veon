"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import {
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
  Shield,
  AlertTriangle,
  DollarSign,
  Settings,
  History,
  LogOut,
  HelpCircle,
  ChevronLeft,
  Plus,
  X,
  Search,
  Layers,
  Folder,
  CreditCard,
  Landmark,
  BookOpen,
  Fingerprint,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  label?: string;
  items: NavItem[];
}

const roleNavigation: Record<string, NavSection[]> = {
  CUSTOMER: [
    {
      items: [
        { label: "Dashboard", href: "/customer", icon: LayoutDashboard },
        { label: "Campaigns", href: "/customer/campaigns", icon: Megaphone },
        { label: "Create Campaign", href: "/customer/campaigns/new", icon: Plus },
        { label: "Templates", href: "/customer/templates", icon: FileText },
        { label: "Wallet", href: "/customer/wallet", icon: Wallet },
      ],
    },
    {
      label: "Manage",
      items: [
        { label: "Trusted Workers", href: "/customer/trusted-workers", icon: UserCheck },
        { label: "Groups", href: "/customer/groups", icon: Users },
      ],
    },
    {
      label: "Account",
      items: [
        { label: "Notifications", href: "/customer/notifications", icon: Bell },
        { label: "Settings", href: "/customer/settings", icon: Settings },
      ],
    },
  ],
  WORKER: [
    {
      items: [
        { label: "Dashboard", href: "/worker", icon: LayoutDashboard },
        { label: "Available Tasks", href: "/worker/tasks", icon: ListTodo },
        { label: "My Tasks", href: "/worker/my-tasks", icon: ClipboardCheck },
        { label: "Wallet", href: "/worker/wallet", icon: Wallet },
      ],
    },
    {
      label: "Profile",
      items: [
        { label: "Reputation", href: "/worker/reputation", icon: Star },
        { label: "Identity", href: "/worker/identity", icon: Fingerprint },
      ],
    },
    {
      label: "Account",
      items: [
        { label: "Notifications", href: "/worker/notifications", icon: Bell },
        { label: "Settings", href: "/worker/settings", icon: Settings },
      ],
    },
  ],
  OWNER: [
    {
      items: [
        { label: "Dashboard", href: "/owner", icon: LayoutDashboard },
      ],
    },
    {
      label: "Platform",
      items: [
        { label: "Campaigns", href: "/owner/campaigns", icon: Megaphone },
        { label: "Users", href: "/owner/users", icon: Users },
        { label: "Workers", href: "/owner/workers", icon: UserCheck },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Withdrawals", href: "/owner/withdrawals", icon: CreditCard },
        { label: "Treasury", href: "/owner/treasury", icon: Landmark },
      ],
    },
    {
      label: "Verification",
      items: [
        { label: "Engine", href: "/owner/verification", icon: Shield },
        { label: "Submissions", href: "/owner/verification/submissions", icon: ClipboardCheck },
        { label: "Fraud Signals", href: "/owner/verification/fraud", icon: AlertTriangle },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Audit Log", href: "/owner/audit", icon: History },
        { label: "Settings", href: "/owner/settings", icon: Settings },
      ],
    },
  ],
};

const roleBadgeVariant: Record<string, "primary" | "success" | "warning" | "info" | "default"> = {
  CUSTOMER: "primary",
  WORKER: "success",
  OWNER: "warning",
};

interface SidebarProps {
  expanded: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ expanded, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const navItems = roleNavigation[user?.role || "CUSTOMER"];
  const sidebarRef = useRef<HTMLDivElement>(null);

  const roleLabel = user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : "User";

  useEffect(() => {
    onMobileClose();
  }, [pathname, onMobileClose]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const isActive = useCallback(
    (href: string) => {
      const basePath = `/${user?.role?.toLowerCase()}`;
      if (href === basePath) return pathname === href;
      return pathname.startsWith(href);
    },
    [pathname, user?.role]
  );

  const navContent = (
    <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-6 scrollbar-thin" role="navigation" aria-label="Main navigation">
      {navItems.map((section, sectionIdx) => (
        <div key={sectionIdx}>
          {section.label && expanded && (
            <p className="px-3 mb-1.5 text-2xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              {section.label}
            </p>
          )}
          {section.label && !expanded && (
            <div className="mx-auto w-5 h-px bg-neutral-200/60 dark:bg-neutral-700/40 mb-1.5" />
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              const linkContent = (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={0}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer",
                    expanded ? "px-3 py-2" : "justify-center px-0 py-2 mx-auto w-10",
                    active
                      ? "bg-primary-50/80 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 shadow-sm"
                      : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 hover:text-neutral-900 dark:hover:text-neutral-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-gradient-to-b from-primary-500 to-accent-500"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className={cn(
                    "shrink-0 h-[18px] w-[18px] transition-colors duration-200",
                    active && "text-primary-600 dark:text-primary-400"
                  )} />
                  {expanded && <span className="truncate">{item.label}</span>}
                </Link>
              );

              if (!expanded) {
                return (
                  <Tooltip key={item.href} content={item.label} position="right">
                    {linkContent}
                  </Tooltip>
                );
              }

              return <div key={item.href}>{linkContent}</div>;
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const bottomContent = (
    <div className="border-t border-neutral-100/60 dark:border-neutral-800/60 py-3 px-2.5 space-y-0.5">
      {expanded ? (
        <>
          <a
            href="/help"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-neutral-400 dark:text-neutral-500 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 hover:text-neutral-600 dark:hover:text-neutral-400 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2"
            aria-disabled="true"
            tabIndex={0}
            title="Coming soon"
          >
            <HelpCircle className="h-[18px] w-[18px] shrink-0" />
            <span>Help <span className="text-xs text-neutral-300 dark:text-neutral-600 ml-1">(coming soon)</span></span>
          </a>
          <button
            onClick={() => { if (window.confirm('Are you sure you want to log out?')) logout(); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 hover:text-neutral-900 dark:hover:text-neutral-200 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>Logout</span>
          </button>
        </>
      ) : (
        <>
          <Tooltip content="Help (coming soon)" position="right">
            <a
              href="/help"
              className="flex items-center justify-center w-10 mx-auto py-2 rounded-xl text-neutral-400 dark:text-neutral-500 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 hover:text-neutral-600 dark:hover:text-neutral-400 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
              aria-disabled="true"
              tabIndex={0}
              title="Coming soon"
            >
              <HelpCircle className="h-[18px] w-[18px] opacity-50" />
            </a>
          </Tooltip>
          <Tooltip content="Logout" position="right">
            <button
              onClick={() => { if (window.confirm('Are you sure you want to log out?')) logout(); }}
              className="flex items-center justify-center w-10 mx-auto py-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 hover:text-neutral-900 dark:hover:text-neutral-200 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </Tooltip>
        </>
      )}
    </div>
  );

  const userSection = expanded ? (
    <div className="px-3 py-3 border-b border-neutral-100/60 dark:border-neutral-800/60">
      <div className="flex items-center gap-3">
        <Avatar name={user?.name || "User"} src={user?.avatar} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
            {user?.name}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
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
      </div>
    </div>
  ) : (
    <div className="py-3 border-b border-neutral-100/60 dark:border-neutral-800/60 flex justify-center">
      <Tooltip content={user?.name || "User"} position="right">
        <Avatar name={user?.name || "User"} src={user?.avatar} size="sm" />
      </Tooltip>
    </div>
  );

  const logo = expanded ? (
    <Link href="/" className="flex items-center gap-2.5 px-4 py-3.5">
      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shrink-0 shadow-glow/20">
        <span className="text-white font-bold text-sm">V</span>
      </div>
      <span className="text-lg font-bold text-neutral-900 dark:text-white tracking-tight">
        Veon
      </span>
    </Link>
  ) : (
    <Link href="/" className="flex items-center justify-center py-3.5">
      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow/20">
        <span className="text-white font-bold text-sm">V</span>
      </div>
    </Link>
  );

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-overlay bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={onMobileClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div
        ref={sidebarRef}
        className={cn(
          "fixed inset-y-0 left-0 z-overlay flex flex-col",
          "bg-white/95 dark:bg-neutral-950/95 backdrop-blur-xl",
          "border-r border-neutral-200/60 dark:border-neutral-800/60",
          "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          expanded ? "w-[240px]" : "w-[68px]",
          "lg:sticky lg:z-sticky lg:transition-[width]",
          mobileOpen
            ? "translate-x-0 w-[260px] z-overlay"
            : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between shrink-0">
          {logo}
          <button
            onClick={onMobileClose}
            className="lg:hidden mr-3 p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {userSection}

        {navContent}

        {bottomContent}
      </div>

      {expanded ? (
        <button
          onClick={onToggle}
          className="hidden lg:flex absolute top-[18px] -right-3 z-sticky h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-700/40 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-300 transition-all duration-200 cursor-pointer shadow-premium-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
          aria-label="Collapse sidebar"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      ) : (
        <button
          onClick={onToggle}
          className="hidden lg:flex absolute top-[18px] -right-3 z-sticky h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-700/40 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-300 transition-all duration-200 cursor-pointer shadow-premium-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
          aria-label="Expand sidebar"
        >
          <ChevronLeft className="h-3.5 w-3.5 rotate-180" />
        </button>
      )}
    </>
  );
}
