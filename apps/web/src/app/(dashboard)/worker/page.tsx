"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { StatsCard } from "@/components/ui/stats-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/contexts/auth-context";
import { platformColors, statusVariant } from "@/lib/constants";
import { cn, formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  ClipboardList,
  Zap,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Clock,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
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

interface WorkerDashboardStats {
  availableTasks: number;
  activeTasks: number;
  earnedThisMonth: number;
  walletBalance: number;
}

interface TaskSummary {
  id: string;
  campaignName: string;
  platform: string;
  actionType: string;
  rewardPerAction: number;
  deadline: string;
}

interface ActiveTaskSummary {
  id: string;
  campaignName: string;
  platform: string;
  status: string;
  claimedAt: string;
  deadline: string;
  actions: { actionId: string; completed: boolean }[];
}

interface RecentActivity {
  id: string;
  campaignName: string;
  platform: string;
  status: string;
  reward: number;
  submittedAt: string;
}

function getTimeRemaining(deadline: string): { text: string; urgent: boolean; critical: boolean } {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHrs / 24);

  if (diffMs <= 0) return { text: "Overdue", urgent: true, critical: true };
  if (diffHrs < 6) return { text: `${diffHrs}h left`, urgent: true, critical: true };
  if (diffHrs < 24) return { text: `${diffHrs}h left`, urgent: true, critical: false };
  if (diffDays < 3) return { text: `${diffDays}d left`, urgent: false, critical: false };
  return { text: `${diffDays}d left`, urgent: false, critical: false };
}

function DeadlineIndicator({ deadline }: { deadline: string }) {
  const time = getTimeRemaining(deadline);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        time.critical && "text-danger-600 dark:text-danger-400",
        time.urgent && !time.critical && "text-warning-600 dark:text-warning-400",
        !time.urgent && "text-neutral-500 dark:text-neutral-400"
      )}
    >
      <Clock className="h-3 w-3" />
      {time.text}
    </span>
  );
}

export default function WorkerDashboard() {
  const { user } = useAuth();
  const { fetchGet: fetchStats, data: stats, loading: statsLoading } = useApi<WorkerDashboardStats>();
  const { fetchGet: fetchAvailable, data: availableTasks, loading: availableLoading } = useApi<{ data: TaskSummary[]; meta: { total: number } }>();
  const { fetchGet: fetchActive, data: activeTasks, loading: activeLoading } = useApi<{ data: ActiveTaskSummary[] }>();
  const { fetchGet: fetchRecent, data: recentActivity, loading: recentLoading } = useApi<{ data: RecentActivity[] }>();

  useEffect(() => {
    fetchStats("/worker/stats");
    fetchAvailable("/tasks/available", { limit: 5 });
    fetchActive("/tasks/my");
    fetchRecent("/worker/activity", { limit: 5 });
  }, [fetchStats, fetchAvailable, fetchActive, fetchRecent]);

  const urgentTasks = (activeTasks?.data || []).filter((t) => {
    if (t.status !== "CLAIMED") return false;
    const time = getTimeRemaining(t.deadline);
    return time.urgent;
  });

  return (
    <motion.div className="space-y-8" variants={stagger} initial="hidden" animate="visible">
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Welcome back, {user?.name?.split(" ")[0] || "there"}
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Here&apos;s what&apos;s happening with your tasks
        </p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatsCard
              label="Available Tasks"
              value={formatNumber(stats?.availableTasks ?? 0)}
              icon={<ClipboardList className="h-5 w-5" />}
            />
            <StatsCard
              label="Active Tasks"
              value={formatNumber(stats?.activeTasks ?? 0)}
              icon={<Zap className="h-5 w-5" />}
            />
            <StatsCard
              label="Earned This Month"
              value={formatNumber(stats?.earnedThisMonth ?? 0)}
              suffix="PT"
              icon={<TrendingUp className="h-5 w-5" />}
            />
            <StatsCard
              label="Wallet Balance"
              value={formatNumber(stats?.walletBalance ?? 0)}
              suffix="PT"
              icon={<Wallet className="h-5 w-5" />}
            />
          </>
        )}
          </motion.div>

      <motion.div variants={item}>
      {urgentTasks.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-danger-500" />
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Action Needed
            </h2>
            <Badge variant="danger" size="sm">
              {urgentTasks.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {urgentTasks.map((task) => {
              const completed = task.actions.filter((a) => a.completed).length;
              const total = task.actions.length;
              return (
                <Card key={task.id} hover className="border-danger-200 dark:border-danger-800/50">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                        {task.campaignName}
                      </h3>
                      <DeadlineIndicator deadline={task.deadline} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", platformColors[task.platform] || "")}>
                        {task.platform}
                      </span>
                      <Badge variant={statusVariant[task.status] || "default"} size="sm">
                        {task.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      {completed}/{total} actions completed
                    </div>
                    <Link href="/worker/my-tasks">
                      <Button size="sm" variant="danger" className="w-full">
                        Complete Now
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
      </motion.div>

      <motion.div variants={item} className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <Card
            header={
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  Recommended Tasks
                </h2>
                <Link
                  href="/worker/tasks"
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
                >
                  Browse all
                </Link>
              </div>
            }
          >
            {availableLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-3">
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ) : (availableTasks?.data || []).length > 0 ? (
              <div className="space-y-1">
                {availableTasks!.data.slice(0, 5).map((task) => (
                  <Link key={task.id} href="/worker/tasks">
                    <div className="flex items-center justify-between gap-4 p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-neutral-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
                          {task.campaignName}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn("inline-flex items-center rounded-full px-1.5 py-0.5 text-2xs font-medium", platformColors[task.platform] || "")}>
                            {task.platform}
                          </span>
                          {task.deadline && <DeadlineIndicator deadline={task.deadline} />}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                          {formatNumber(task.rewardPerAction)} PT
                        </p>
                        <p className="text-2xs text-neutral-500 dark:text-neutral-400">
                          per action
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center py-8">
                No tasks available right now. Check back later!
              </p>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card
            header={
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  Recent Activity
                </h2>
                <Link
                  href="/worker/my-tasks"
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
                >
                  View all
                </Link>
              </div>
            }
          >
            {recentLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3">
                    <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                ))}
              </div>
            ) : (recentActivity?.data || []).length > 0 ? (
              <div className="space-y-1">
                {recentActivity!.data.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                    <div className={cn(
                      "p-1.5 rounded-lg shrink-0",
                      activity.status === "APPROVED"
                        ? "bg-success-50 dark:bg-success-900/20"
                        : activity.status === "REJECTED"
                          ? "bg-danger-50 dark:bg-danger-900/20"
                          : "bg-neutral-100 dark:bg-neutral-800"
                    )}>
                      {activity.status === "APPROVED" ? (
                        <CheckCircle className="h-4 w-4 text-success-600 dark:text-success-400" />
                      ) : activity.status === "REJECTED" ? (
                        <AlertTriangle className="h-4 w-4 text-danger-600 dark:text-danger-400" />
                      ) : (
                        <Clock className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                        {activity.campaignName}
                      </p>
                      <p className="text-2xs text-neutral-500 dark:text-neutral-400">
                        {formatRelativeTime(activity.submittedAt)}
                      </p>
                    </div>
                    <Badge variant={statusVariant[activity.status] || "default"} size="sm">
                      {activity.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center py-8">
                No recent activity yet
              </p>
            )}
          </Card>
        </div>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link href="/worker/tasks">
          <Card hover padding="md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
                <ClipboardList className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-white">Browse Tasks</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Find new tasks to complete</p>
              </div>
              <ArrowRight className="h-4 w-4 text-neutral-400 dark:text-neutral-500 shrink-0" />
            </div>
          </Card>
        </Link>
        <Link href="/worker/my-tasks">
          <Card hover padding="md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning-50 dark:bg-warning-900/20 rounded-xl">
                <Zap className="h-5 w-5 text-warning-600 dark:text-warning-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-white">My Tasks</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Manage active submissions</p>
              </div>
              <ArrowRight className="h-4 w-4 text-neutral-400 dark:text-neutral-500 shrink-0" />
            </div>
          </Card>
        </Link>
        <Link href="/worker/wallet">
          <Card hover padding="md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success-50 dark:bg-success-900/20 rounded-xl">
                <Wallet className="h-5 w-5 text-success-600 dark:text-success-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-white">Wallet</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">View earnings &amp; withdraw</p>
              </div>
              <ArrowRight className="h-4 w-4 text-neutral-400 dark:text-neutral-500 shrink-0" />
            </div>
          </Card>
        </Link>
      </motion.div>
    </motion.div>
  );
}
