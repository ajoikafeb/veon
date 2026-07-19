"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/ui/stats-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { cn, formatNumber, formatRelativeTime, formatCurrency } from "@/lib/utils";
import { statusVariant } from "@/lib/constants";
import {
  DollarSign,
  Megaphone,
  Users,
  Wallet,
  ArrowUpRight,
  UserCheck,
  Activity,
  Shield,
} from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: "tween" as const, duration: 0.4, ease: EASE_OUT } },
};

interface OwnerStats {
  totalRevenue: number;
  activeCampaigns: number;
  totalUsers: number;
  pendingWithdrawals: number;
  campaignStats: Record<string, number>;
  userStats: Record<string, number>;
}

interface ActivityItem {
  id: string;
  type: string;
  message: string;
  createdAt: string;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="space-y-2">
        <div className="h-8 w-48 bg-neutral-100 dark:bg-neutral-800 rounded-lg animate-pulse" />
        <div className="h-4 w-72 bg-neutral-100 dark:bg-neutral-800 rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SkeletonCard className="h-80" />
        <SkeletonCard className="h-80 lg:col-span-2" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonCard className="h-48" />
        <SkeletonCard className="h-48" />
      </div>
    </div>
  );
}

const activityTypeConfig: Record<
  string,
  { bg: string; iconColor: string; label: string; variant: "success" | "info" | "warning" | "default" }
> = {
  USER_REGISTERED: {
    bg: "bg-success-50 dark:bg-success-900/20",
    iconColor: "text-success-600 dark:text-success-400",
    label: "Registration",
    variant: "success",
  },
  CAMPAIGN_CREATED: {
    bg: "bg-info-50 dark:bg-info-900/20",
    iconColor: "text-info-600 dark:text-info-400",
    label: "Campaign",
    variant: "info",
  },
  WITHDRAWAL_REQUESTED: {
    bg: "bg-warning-50 dark:bg-warning-900/20",
    iconColor: "text-warning-600 dark:text-warning-400",
    label: "Withdrawal",
    variant: "warning",
  },
  TASK_COMPLETED: {
    bg: "bg-primary-50 dark:bg-primary-900/20",
    iconColor: "text-primary-600 dark:text-primary-400",
    label: "Task",
    variant: "default",
  },
};

export default function OwnerDashboard() {
  const { fetchGet, data: stats, loading } = useApi<OwnerStats>();
  const {
    fetchGet: fetchActivity,
    data: activities,
    loading: activityLoading,
  } = useApi<{ data: ActivityItem[] }>();

  useEffect(() => {
    fetchGet("/owner/stats");
    fetchActivity("/owner/activity", { limit: 10 });
  }, [fetchGet, fetchActivity]);

  const activityList = activities?.data ?? [];

  if (loading && !stats) {
    return <DashboardSkeleton />;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="space-y-6 lg:space-y-8"
    >
      <motion.div variants={item}>
        <PageHeader
          title="Admin Dashboard"
          description="Platform overview and management"
        />
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            label="Total Revenue"
            value={formatCurrency(stats?.totalRevenue ?? 0)}
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatsCard
            label="Active Campaigns"
            value={stats?.activeCampaigns ?? 0}
            icon={<Megaphone className="h-5 w-5" />}
          />
          <StatsCard
            label="Total Users"
            value={formatNumber(stats?.totalUsers ?? 0)}
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            label="Pending Withdrawals"
            value={stats?.pendingWithdrawals ?? 0}
            icon={<Wallet className="h-5 w-5" />}
            description="Awaiting approval"
          />
        </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card padding="md">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="space-y-1">
              <Link
                href="/owner/withdrawals"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-warning-50 dark:bg-warning-900/20">
                    <Wallet className="h-4 w-4 text-warning-600 dark:text-warning-400" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    Pending Withdrawals
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {(stats?.pendingWithdrawals ?? 0) > 0 && (
                    <Badge variant="warning" size="sm">
                      {stats?.pendingWithdrawals}
                    </Badge>
                  )}
                  <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
                </div>
              </Link>
              <Link
                href="/owner/users"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                    <Users className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    Manage Users
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
              </Link>
              <Link
                href="/owner/campaigns"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-info-50 dark:bg-info-900/20">
                    <Megaphone className="h-4 w-4 text-info-600 dark:text-info-400" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    View Campaigns
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
              </Link>
              <Link
                href="/owner/workers"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-success-50 dark:bg-success-900/20">
                    <UserCheck className="h-4 w-4 text-success-600 dark:text-success-400" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    Workers
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
              </Link>
              <Link
                href="/owner/customers"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                    <Shield className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    Customers
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
              </Link>
            </div>
          </Card>

          <Card padding="md" className="lg:col-span-2">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-4">
              Recent Activity
            </h2>
            {activityLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5">
                    <div className="h-8 w-8 bg-neutral-100 dark:bg-neutral-800 rounded-lg animate-pulse" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-neutral-100 dark:bg-neutral-800 rounded w-3/4 animate-pulse" />
                      <div className="h-2.5 bg-neutral-100 dark:bg-neutral-800 rounded w-1/3 animate-pulse" />
                    </div>
                    <div className="h-5 w-16 bg-neutral-100 dark:bg-neutral-800 rounded-full animate-pulse" />
                  </div>
                ))}
              </div>
            ) : activityList.length > 0 ? (
              <div className="space-y-0.5 max-h-[400px] overflow-y-auto">
                {activityList.map((activity) => {
                  const config = activityTypeConfig[activity.type] ?? {
                    bg: "bg-neutral-100 dark:bg-neutral-800",
                    iconColor: "text-neutral-500 dark:text-neutral-400",
                    label: activity.type,
                    variant: "default" as const,
                  };
                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                    >
                      <div
                        className={cn(
                          "p-1.5 rounded-lg shrink-0 mt-0.5",
                          config.bg
                        )}
                      >
                        <Activity className={cn("h-3.5 w-3.5", config.iconColor)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-neutral-900 dark:text-white leading-snug">
                          {activity.message}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {formatRelativeTime(activity.createdAt)}
                        </p>
                      </div>
                      <Badge variant={config.variant} size="sm">
                        {config.label}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={<Activity className="h-8 w-8 text-neutral-400 dark:text-neutral-500 stroke-1" />}
                title="No recent activity"
                description="Activity will appear here as users interact with the platform"
              />
            )}
          </Card>
        </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card padding="md">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-4">
              Campaigns by Status
            </h2>
            <div className="space-y-3">
              {stats?.campaignStats &&
              Object.entries(stats.campaignStats).length > 0 ? (
                Object.entries(stats.campaignStats).map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between py-1"
                  >
                    <Badge variant={statusVariant[status] || "default"} size="sm">
                      {status}
                    </Badge>
                    <span className="text-sm font-medium text-neutral-900 dark:text-white">
                      {formatNumber(count)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-neutral-500 dark:text-neutral-400 py-2">
                  No data available
                </p>
              )}
            </div>
          </Card>

          <Card padding="md">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-4">
              Users by Role
            </h2>
            <div className="space-y-3">
              {stats?.userStats &&
              Object.entries(stats.userStats).length > 0 ? (
                Object.entries(stats.userStats).map(([role, count]) => (
                  <div
                    key={role}
                    className="flex items-center justify-between py-1"
                  >
                    <Badge
                      variant={
                        role === "OWNER"
                          ? "warning"
                          : role === "WORKER"
                            ? "success"
                            : "primary"
                      }
                      size="sm"
                    >
                      {role}
                    </Badge>
                    <span className="text-sm font-medium text-neutral-900 dark:text-white">
                      {formatNumber(count)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-neutral-500 dark:text-neutral-400 py-2">
                  No data available
                </p>
              )}
            </div>
          </Card>
      </motion.div>
    </motion.div>
  );
}
