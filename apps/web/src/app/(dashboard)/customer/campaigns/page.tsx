"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { platformColors, statusVariant } from "@/lib/constants";
import { debounce, formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  Plus,
  Search,
  Megaphone,
  Users,
  DollarSign,
  Clock,
  TrendingUp,
  Wallet,
  Filter,
} from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
};

const cardItem = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: "tween" as const, duration: 0.35, ease: EASE_OUT } },
};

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

interface CampaignsResponse {
  data: Campaign[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "DRAFT", label: "Draft" },
  { key: "PAUSED", label: "Paused" },
  { key: "COMPLETED", label: "Completed" },
] as const;

export default function CampaignsPage() {
  const { fetchGet, data: campaignsData, loading } =
    useApi<CampaignsResponse>();
  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");

  const campaigns = useMemo(() => campaignsData?.data ?? [], [campaignsData]);

  const filteredCampaigns = useMemo(() => {
    let result = campaigns;
    if (activeStatus !== "all") {
      result = result.filter((c) => c.status === activeStatus);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.platform.toLowerCase().includes(q)
      );
    }
    return result;
  }, [campaigns, activeStatus, search]);

  const fetchCampaigns = useCallback((searchTerm?: string) => {
    const params: Record<string, string> = {};
    if (activeStatus !== "all") params.status = activeStatus;
    if (searchTerm?.trim()) params.search = searchTerm;
    fetchGet("/campaigns/mine", Object.keys(params).length ? params : undefined);
  }, [fetchGet, activeStatus]);

  const fetchCampaignsRef = useRef(fetchCampaigns);
  fetchCampaignsRef.current = fetchCampaigns;

  const debouncedFetch = useCallback(
    debounce((searchTerm: string) => {
      fetchCampaignsRef.current(searchTerm);
    }, 300),
    []
  );

  useEffect(() => {
    fetchCampaigns(search);
  }, [fetchCampaigns]);

  useEffect(() => {
    debouncedFetch(search);
  }, [search, debouncedFetch]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaigns"
        description="Manage and track all your social engagement campaigns"
        actions={
          <Link href="/customer/campaigns/new">
            <Button icon={<Plus className="h-4 w-4" />}>
              Create Campaign
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1 w-full sm:w-auto">
          <Tabs
            tabs={STATUS_FILTERS.map((f) => ({
              key: f.key,
              label: f.label,
            }))}
            activeKey={activeStatus}
            onChange={setActiveStatus}
            style="pill"
          />
        </div>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search campaigns..."
            icon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="sm"
          />
        </div>
      </div>

      {loading && campaigns.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredCampaigns.length > 0 ? (
        <motion.div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" variants={stagger} initial="hidden" animate="visible">
          {filteredCampaigns.map((campaign) => {
            const progress =
              campaign.workerNeeded > 0
                ? Math.round(
                    (campaign.workerCompleted / campaign.workerNeeded) * 100
                  )
                : 0;
            const budgetProgress =
              campaign.totalBudget > 0
                ? Math.round(
                    (campaign.spentBudget / campaign.totalBudget) * 100
                  )
                : 0;

            return (
              <motion.div key={campaign.id} variants={cardItem}>
              <Link
                href={`/customer/campaigns/${campaign.id}`}
                className="block"
              >
                <Card hover className="h-full flex flex-col group">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate pr-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {campaign.name}
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium ${
                          platformColors[campaign.platform] ?? ""
                        }`}
                      >
                        {campaign.platform}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <Badge
                      variant={statusVariant[campaign.status] ?? "default"}
                      size="sm"
                      dot
                    >
                      {campaign.status}
                    </Badge>
                  </div>

                  <div className="space-y-3 flex-1">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-neutral-500 dark:text-neutral-400">
                          Workers
                        </span>
                        <span className="font-medium text-neutral-700 dark:text-neutral-300">
                          {campaign.workerCompleted}/{campaign.workerNeeded}
                        </span>
                      </div>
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

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-neutral-500 dark:text-neutral-400">
                          Budget
                        </span>
                        <span className="font-medium text-neutral-700 dark:text-neutral-300">
                          {formatNumber(campaign.spentBudget)}/
                          {formatNumber(campaign.totalBudget)} PT
                        </span>
                      </div>
                      <ProgressBar
                        value={budgetProgress}
                        size="sm"
                        variant={
                          budgetProgress >= 90
                            ? "danger"
                            : budgetProgress >= 60
                              ? "warning"
                              : "default"
                        }
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>{campaign.rewardPerAction} PT/action</span>
                    </div>
                    <span className="text-xs text-neutral-400 dark:text-neutral-500">
                      {formatRelativeTime(campaign.createdAt)}
                    </span>
                  </div>
                </Card>
              </Link>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Megaphone className="h-10 w-10 text-neutral-300 dark:text-neutral-600 stroke-1" />}
          title={
            search || activeStatus !== "all"
              ? "No campaigns match your filters"
              : "No campaigns yet"
          }
          description={
            search || activeStatus !== "all"
              ? "Try adjusting your search or filter criteria."
              : "Create your first campaign to start driving social engagement."
          }
          action={
            !search && activeStatus === "all"
              ? {
                  label: "Create Campaign",
                  onClick: () =>
                    (window.location.href = "/customer/campaigns/new"),
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
