"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { platformColors } from "@/lib/constants";
import { cn, formatNumber } from "@/lib/utils";
import {
  Search,
  Megaphone,
  Clock,
  DollarSign,
  Check,
  Users,
  ShieldCheck,
  RefreshCw,
  SlidersHorizontal,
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

interface CampaignTask {
  id: string;
  campaignId: string;
  campaignName: string;
  platform: string;
  actionType: string;
  rewardPerAction: number;
  deadline: string;
  workersNeeded: number;
  workersClaimed: number;
  actions: { id: string; name: string; description: string }[];
  workerRequirements?: {
    minTier?: string;
    minReputation?: number;
    trustedOnly?: boolean;
    countryCode?: string;
  };
}

type SortOption = "reward" | "deadline" | "newest";
const PLATFORMS = ["ALL", "INSTAGRAM", "TWITTER", "TIKTOK", "YOUTUBE", "FACEBOOK"] as const;
const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "reward", label: "Highest Reward" },
  { value: "deadline", label: "Deadline" },
];

function getTimeLeft(deadline: string): string {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();
  if (diffMs <= 0) return "Expired";
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d left`;
  return `${hours}h left`;
}

function getDeadlineColor(deadline: string): string {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 0) return "text-danger-600 dark:text-danger-400";
  if (hours < 6) return "text-danger-600 dark:text-danger-400";
  if (hours < 24) return "text-warning-600 dark:text-warning-400";
  return "text-neutral-500 dark:text-neutral-400";
}

export default function AvailableTasksPage() {
  const { fetchGet, data: response, loading } = useApi<{ data: CampaignTask[]; meta: { total: number } }>();
  const { fetchPost, loading: claiming } = useApi<unknown>();
  const [platformFilter, setPlatformFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [search, setSearch] = useState("");
  const [selectedTask, setSelectedTask] = useState<CampaignTask | null>(null);

  const fetchData = () => {
    const params: Record<string, unknown> = {};
    if (platformFilter !== "ALL") params.platform = platformFilter;
    if (search) params.search = search;
    params.sort = sortBy;
    fetchGet("/tasks/available", params);
  };

  useEffect(() => {
    fetchData();
  }, [fetchGet, platformFilter, sortBy, search]);

  const tasks = response?.data || [];

  const sortedTasks = [...tasks].sort((a, b) => {
    switch (sortBy) {
      case "reward":
        return b.rewardPerAction - a.rewardPerAction;
      case "deadline":
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      default:
        return 0;
    }
  });

  const handleClaim = async () => {
    if (!selectedTask) return;
    const result = await fetchPost("/tasks/claim", { campaignTaskId: selectedTask.id });
    if (result !== null) {
      toast({ title: "Task claimed!", message: `You've claimed "${selectedTask.campaignName}"`, type: "success" });
      setSelectedTask(null);
      fetchData();
    } else {
      toast({ title: "Failed to claim task", type: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Available Tasks
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Browse and claim tasks matching your tier
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<RefreshCw className="h-4 w-4" />}
          onClick={fetchData}
          loading={loading}
        >
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="h-4 w-4" />}
            className="sm:max-w-xs"
          />
          <div className="flex items-center gap-1.5 ml-auto">
            <SlidersHorizontal className="h-4 w-4 text-neutral-400 dark:text-neutral-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-transparent border-none focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              onClick={() => setPlatformFilter(p)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer",
                platformFilter === p
                  ? "bg-primary-600 text-white shadow-xs"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700"
              )}
            >
              {p === "ALL" ? "All Platforms" : p.charAt(0) + p.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : sortedTasks.length > 0 ? (
        <motion.div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" variants={stagger} initial="hidden" animate="visible">
          {sortedTasks.map((task) => {
            const spotsLeft = task.workersNeeded - task.workersClaimed;
            const isFull = spotsLeft <= 0;
            return (
              <motion.div key={task.id} variants={cardItem}>
              <Card hover className="flex flex-col">
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-white line-clamp-2">
                        {task.campaignName}
                      </h3>
                      <span className={cn("mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium", platformColors[task.platform] || "")}>
                        {task.platform}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                        {formatNumber(task.rewardPerAction)}
                      </p>
                      <p className="text-2xs text-neutral-500 dark:text-neutral-400 font-medium">PT / action</p>
                    </div>
                  </div>

                  {task.actions && task.actions.length > 0 && (
                    <div className="space-y-1.5">
                      {task.actions.slice(0, 3).map((action) => (
                        <div key={action.id} className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                          <Check className="h-3 w-3 text-success-500 shrink-0" />
                          <span className="truncate">{action.name}</span>
                        </div>
                      ))}
                      {task.actions.length > 3 && (
                        <p className="text-2xs text-neutral-400 dark:text-neutral-500 pl-5">
                          +{task.actions.length - 3} more actions
                        </p>
                      )}
                    </div>
                  )}

                  {task.workerRequirements && (task.workerRequirements.minTier || task.workerRequirements.minReputation) && (
                    <div className="flex flex-wrap gap-1.5">
                      {task.workerRequirements.minTier && task.workerRequirements.minTier !== "none" && (
                        <span className="inline-flex items-center gap-1 text-2xs text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 rounded-full px-2 py-0.5">
                          <ShieldCheck className="h-3 w-3" />
                          {task.workerRequirements.minTier}+
                        </span>
                      )}
                      {task.workerRequirements.minReputation && task.workerRequirements.minReputation > 0 && (
                        <span className="text-2xs text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 rounded-full px-2 py-0.5">
                          Rep {task.workerRequirements.minReputation}+
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-3 text-2xs text-neutral-500 dark:text-neutral-400">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {spotsLeft > 0 ? `${spotsLeft} spots left` : "Full"}
                    </span>
                    {task.deadline && (
                      <span className={cn("flex items-center gap-1 font-medium", getDeadlineColor(task.deadline))}>
                        <Clock className="h-3 w-3" />
                        {getTimeLeft(task.deadline)}
                      </span>
                    )}
                  </div>
                  <Button
                    size="xs"
                    onClick={() => setSelectedTask(task)}
                    disabled={isFull}
                  >
                    Claim
                  </Button>
                </div>
              </Card>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Megaphone className="h-8 w-8 text-neutral-400 dark:text-neutral-500" />}
          title="No tasks available right now"
          description={search ? "Try adjusting your search or filters" : "Check back later for new tasks"}
          action={search ? { label: "Clear search", onClick: () => { setSearch(""); setPlatformFilter("ALL"); } } : undefined}
        />
      )}

      <Modal
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.campaignName}
        description="Review task details before claiming"
        size="lg"
        footer={
          selectedTask && (
            <div className="flex gap-3">
              <Button
                onClick={handleClaim}
                loading={claiming}
                disabled={selectedTask.workersClaimed >= selectedTask.workersNeeded}
                className="flex-1"
              >
                Claim Task
              </Button>
              <Button
                variant="outline"
                onClick={() => setSelectedTask(null)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          )
        }
      >
        {selectedTask && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", platformColors[selectedTask.platform] || "")}>
                {selectedTask.platform}
              </span>
              <div className="flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold">
                <DollarSign className="h-4 w-4" />
                {formatNumber(selectedTask.rewardPerAction)} PT per action
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-lg p-3">
                <p className="text-2xs text-neutral-500 dark:text-neutral-400 font-medium">Spots</p>
                <p className="mt-1 font-semibold text-neutral-900 dark:text-white">
                  {selectedTask.workersClaimed}/{selectedTask.workersNeeded} claimed
                </p>
              </div>
              {selectedTask.deadline && (
                <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-lg p-3">
                  <p className="text-2xs text-neutral-500 dark:text-neutral-400 font-medium">Deadline</p>
                  <p className="mt-1 font-semibold text-neutral-900 dark:text-white">
                    {new Date(selectedTask.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
              )}
            </div>

            {selectedTask.actions && selectedTask.actions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2.5">
                  Required Actions ({selectedTask.actions.length})
                </p>
                <div className="space-y-2">
                  {selectedTask.actions.map((action, i) => (
                    <div key={action.id} className="flex items-start gap-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg p-3">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-2xs font-bold mt-0.5">
                        {i + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-900 dark:text-white">{action.name}</p>
                        {action.description && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{action.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedTask.workerRequirements && (selectedTask.workerRequirements.minTier || selectedTask.workerRequirements.minReputation || selectedTask.workerRequirements.trustedOnly) && (
              <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-lg p-4">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Requirements</p>
                <div className="flex flex-wrap gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                  {selectedTask.workerRequirements.minTier && selectedTask.workerRequirements.minTier !== "none" && (
                    <span>Min tier: {selectedTask.workerRequirements.minTier}</span>
                  )}
                  {selectedTask.workerRequirements.minReputation && selectedTask.workerRequirements.minReputation > 0 && (
                    <span>Min reputation: {selectedTask.workerRequirements.minReputation}</span>
                  )}
                  {selectedTask.workerRequirements.trustedOnly && <span>Trusted workers only</span>}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
