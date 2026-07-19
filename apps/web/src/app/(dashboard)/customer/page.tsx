"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { StatsCard } from "@/components/ui/stats-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/contexts/auth-context";
import { platformColors } from "@/lib/constants";
import { formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  Megaphone,
  Zap,
  DollarSign,
  Star,
  Plus,
  ArrowUpRight,
  Wallet,
  CheckSquare,
  Clock,
  TrendingUp,
  Users,
  ArrowRight,
  Sparkles,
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

interface DashboardStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpent: number;
  availablePoints: number;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  platform: string;
  rewardPerAction: number;
  workerNeeded: number;
  workerCompleted: number;
  spentBudget: number;
  totalBudget: number;
  createdAt: string;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <SkeletonCard className="h-64" />
    </div>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { fetchGet, data: stats, loading } = useApi<DashboardStats>();
  const { fetchGet: fetchCampaigns, data: campaignsData } = useApi<{
    data: Campaign[];
  }>();

  useEffect(() => {
    fetchGet("/customer/stats");
    fetchCampaigns("/campaigns/mine?limit=5");
  }, [fetchGet, fetchCampaigns]);

  const campaigns = campaignsData?.data ?? [];
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (loading && !stats) {
    return <DashboardSkeleton />;
  }

  return (
    <motion.div className="space-y-6 lg:space-y-8" variants={stagger} initial="hidden" animate="visible">
        <motion.div variants={item}>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Welcome back, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {today}
          </p>
        </motion.div>

        <motion.div variants={item} className="flex flex-wrap gap-3">
          <Link href="/customer/campaigns/new">
            <Button icon={<Plus className="h-4 w-4" />}>
              Create Campaign
            </Button>
          </Link>
          <Link href="/customer/campaigns">
            <Button variant="outline" icon={<Megaphone className="h-4 w-4" />}>
              View Campaigns
            </Button>
          </Link>
          <Link href="/customer/wallet">
            <Button variant="outline" icon={<Wallet className="h-4 w-4" />}>
              Wallet
            </Button>
          </Link>
        </motion.div>

        <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            label="Active Campaigns"
            value={stats?.activeCampaigns ?? 0}
            icon={<Zap className="h-5 w-5" />}
            description="Currently running"
          />
          <StatsCard
            label="Total Spent"
            value={formatNumber(stats?.totalSpent ?? 0)}
            prefix="PT "
            icon={<DollarSign className="h-5 w-5" />}
            description="Lifetime spend"
          />
          <StatsCard
            label="Available Balance"
            value={formatNumber(stats?.availablePoints ?? 0)}
            prefix="PT "
            icon={<Star className="h-5 w-5" />}
            description="Ready to use"
          />
          <StatsCard
            label="Total Campaigns"
            value={stats?.totalCampaigns ?? 0}
            icon={<Megaphone className="h-5 w-5" />}
            description="All time"
          />
        </motion.div>

        <motion.div variants={item} className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card
              padding="none"
              header={
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                    Recent Campaigns
                  </h2>
                  <Link
                    href="/customer/campaigns"
                    className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors cursor-pointer"
                  >
                    View all
                  </Link>
                </div>
              }
            >
              {loading ? (
                <div className="p-4 space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                  ))}
                </div>
              ) : campaigns.length > 0 ? (
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {campaigns.map((campaign) => {
                    const progress =
                      campaign.workerNeeded > 0
                        ? Math.round(
                            (campaign.workerCompleted / campaign.workerNeeded) *
                              100
                          )
                        : 0;

                    return (
                      <Link
                        key={campaign.id}
                        href={`/customer/campaigns/${campaign.id}`}
                        className="flex items-center gap-4 px-4 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-1.5">
                            <span className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                              {campaign.name}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium ${
                                platformColors[campaign.platform] ?? ""
                              }`}
                            >
                              {campaign.platform}
                            </span>
                            <Badge
                              variant={
                                campaign.status === "ACTIVE"
                                  ? "success"
                                  : campaign.status === "PAUSED"
                                    ? "warning"
                                    : campaign.status === "COMPLETED"
                                      ? "info"
                                      : "default"
                              }
                              size="sm"
                              dot
                            >
                              {campaign.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {campaign.workerCompleted}/{campaign.workerNeeded}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3.5 w-3.5" />
                              {campaign.spentBudget}/{campaign.totalBudget} PT
                            </span>
                            <span className="hidden sm:flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {formatRelativeTime(campaign.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div className="w-24 shrink-0 hidden sm:block">
                          <ProgressBar
                            value={progress}
                            size="sm"
                            variant={
                              progress >= 100
                                ? "success"
                                : progress >= 50
                                  ? "default"
                                  : "warning"
                            }
                          />
                        </div>
                        <ArrowRight className="h-4 w-4 text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  icon={<Megaphone className="h-8 w-8 text-neutral-400 stroke-1" />}
                  title="No campaigns yet"
                  description="Create your first campaign to start engaging with your audience."
                  action={{
                    label: "Create Campaign",
                    onClick: () =>
                      (window.location.href = "/customer/campaigns/new"),
                  }}
                />
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <Card
              padding="none"
              header={
                <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Quick Create
                </h2>
              }
            >
              <div className="p-4 space-y-4">
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Launch a new campaign in minutes. Choose a platform and
                  define your engagement goals.
                </p>
                <Link href="/customer/campaigns/new" className="block">
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 hover:border-primary-400 dark:hover:border-primary-600 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-all cursor-pointer group">
                    <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg group-hover:bg-primary-200 dark:group-hover:bg-primary-900/50 transition-colors">
                      <Sparkles className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-900 dark:text-white">
                        New Campaign
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Instagram, Twitter, TikTok & more
                      </p>
                    </div>
                    <Plus className="h-4 w-4 text-neutral-400 group-hover:text-primary-500 transition-colors ml-auto" />
                  </div>
                </Link>
              </div>
            </Card>

            <Card
              padding="none"
              header={
                <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Quick Actions
                </h2>
              }
            >
              <div className="p-2">
                <Link
                  href="/customer/campaigns"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <Megaphone className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Manage Campaigns
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-400 ml-auto" />
                </Link>
                <Link
                  href="/customer/templates"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <CheckSquare className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Templates
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-400 ml-auto" />
                </Link>
                <Link
                  href="/customer/wallet"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <Wallet className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Wallet & Billing
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-400 ml-auto" />
                </Link>
              </div>
            </Card>
          </div>
        </motion.div>
      </motion.div>
  );
}
