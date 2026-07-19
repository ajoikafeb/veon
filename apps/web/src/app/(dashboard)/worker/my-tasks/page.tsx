"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Tabs } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { platformColors, statusVariant } from "@/lib/constants";
import { cn, formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  Send,
  Clock,
  ExternalLink,
  ListChecks,
  CheckCircle2,
  Hourglass,
  Inbox,
  CircleCheck,
} from "lucide-react";

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};

const cardItem = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: "tween" as const, duration: 0.35, ease: EASE_OUT } },
};

interface MyTask {
  id: string;
  campaignTaskId: string;
  campaignName: string;
  campaignId: string;
  platform: string;
  status: string;
  claimedAt: string;
  deadline?: string;
  actions: { actionId: string; name: string; description: string; completed: boolean }[];
  proofData?: { url?: string; notes?: string };
  reward?: number;
}

type TabKey = "active" | "submitted" | "completed";

function getTimeRemaining(deadline: string): { text: string; colorClass: string } {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (diffMs <= 0) return { text: "Overdue", colorClass: "text-danger-600 dark:text-danger-400" };
  if (hours < 6) return { text: `${hours}h left`, colorClass: "text-danger-600 dark:text-danger-400" };
  if (hours < 24) return { text: `${hours}h left`, colorClass: "text-warning-600 dark:text-warning-400" };
  if (days < 3) return { text: `${days}d left`, colorClass: "text-warning-600 dark:text-warning-400" };
  return { text: `${days}d left`, colorClass: "text-success-600 dark:text-success-400" };
}

export default function MyTasksPage() {
  const { fetchGet, data: response, loading } = useApi<{ data: MyTask[] }>();
  const { fetchPost, loading: submitting } = useApi<unknown>();
  const [activeTab, setActiveTab] = useState<TabKey>("active");
  const [checkedActions, setCheckedActions] = useState<Record<string, Set<string>>>({});
  const [proofModalTask, setProofModalTask] = useState<MyTask | null>(null);
  const [proofUrl, setProofUrl] = useState("");
  const [proofNotes, setProofNotes] = useState("");

  useEffect(() => {
    fetchGet("/tasks/my");
  }, [fetchGet]);

  const allTasks = response?.data || [];

  const taskCounts = useMemo(() => ({
    active: allTasks.filter((t) => t.status === "CLAIMED").length,
    submitted: allTasks.filter((t) => t.status === "SUBMITTED").length,
    completed: allTasks.filter((t) => t.status === "APPROVED" || t.status === "REJECTED").length,
  }), [allTasks]);

  const displayTasks = useMemo(() => {
    switch (activeTab) {
      case "active":
        return allTasks.filter((t) => t.status === "CLAIMED");
      case "submitted":
        return allTasks.filter((t) => t.status === "SUBMITTED");
      case "completed":
        return allTasks.filter((t) => t.status === "APPROVED" || t.status === "REJECTED");
      default:
        return [];
    }
  }, [allTasks, activeTab]);

  const toggleAction = useCallback((taskId: string, actionId: string) => {
    setCheckedActions((prev) => {
      const taskChecks = new Set(prev[taskId] || []);
      if (taskChecks.has(actionId)) {
        taskChecks.delete(actionId);
      } else {
        taskChecks.add(actionId);
      }
      return { ...prev, [taskId]: taskChecks };
    });
  }, []);

  const isAllChecked = useCallback(
    (task: MyTask) => {
      const checks = checkedActions[task.id];
      if (!checks) return false;
      return task.actions.every((a) => checks.has(a.actionId));
    },
    [checkedActions]
  );

  const handleOpenProofModal = (task: MyTask) => {
    setProofModalTask(task);
    setProofUrl(task.proofData?.url || "");
    setProofNotes(task.proofData?.notes || "");
  };

  const handleSubmitProof = async () => {
    if (!proofModalTask || !proofUrl) return;
    const result = await fetchPost("/tasks/submit", {
      campaignTaskId: proofModalTask.campaignTaskId,
      proofData: { url: proofUrl, notes: proofNotes },
    });
    if (result !== null) {
      toast({ title: "Proof submitted!", message: "Your submission is now under review", type: "success" });
      setProofModalTask(null);
      setProofUrl("");
      setProofNotes("");
      fetchGet("/tasks/my");
    } else {
      toast({ title: "Failed to submit proof", type: "error" });
    }
  };

  const tabs = [
    { key: "active" as TabKey, label: "Active", count: taskCounts.active },
    { key: "submitted" as TabKey, label: "Submitted", count: taskCounts.submitted },
    { key: "completed" as TabKey, label: "Completed", count: taskCounts.completed },
  ];

  const emptyMessages: Record<TabKey, { icon: React.ReactNode; title: string; description: string }> = {
    active: {
      icon: <ListChecks className="h-8 w-8 text-neutral-400 dark:text-neutral-500" />,
      title: "No active tasks",
      description: "Claim tasks from the Available Tasks page to get started",
    },
    submitted: {
      icon: <Hourglass className="h-8 w-8 text-neutral-400 dark:text-neutral-500" />,
      title: "No submitted tasks",
      description: "Tasks you submit for review will appear here",
    },
    completed: {
      icon: <CircleCheck className="h-8 w-8 text-neutral-400 dark:text-neutral-500" />,
      title: "No completed tasks",
      description: "Completed and reviewed tasks will appear here",
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
          My Tasks
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Manage your claimed tasks and track submissions
        </p>
      </div>

      <Tabs
        tabs={tabs}
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as TabKey)}
        style="underline"
      />

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : displayTasks.length > 0 ? (
        <motion.div className="space-y-4" variants={stagger} initial="hidden" animate="visible">
          {displayTasks.map((task) => {
            const checks = checkedActions[task.id] || new Set<string>();
            const allDone = isAllChecked(task);
            const completedCount = task.actions.filter((a) => a.completed || checks.has(a.actionId)).length;
            const totalCount = task.actions.length;
            const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

            return (
              <motion.div key={task.id} variants={cardItem}>
              <Card>
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                        {task.campaignName}
                      </h3>
                      <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium shrink-0", platformColors[task.platform] || "")}>
                        {task.platform}
                      </span>
                      <Badge variant={statusVariant[task.status] || "default"} size="sm">
                        {task.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {task.reward && (
                        <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                          {formatNumber(task.reward)} PT
                        </span>
                      )}
                      {task.deadline && task.status === "CLAIMED" && (
                        <span className={cn("flex items-center gap-1 text-xs font-medium", getTimeRemaining(task.deadline).colorClass)}>
                          <Clock className="h-3 w-3" />
                          {getTimeRemaining(task.deadline).text}
                        </span>
                      )}
                      {task.status === "CLAIMED" && (
                        <Button
                          size="sm"
                          disabled={!allDone}
                          onClick={() => handleOpenProofModal(task)}
                          icon={<Send className="h-3.5 w-3.5" />}
                        >
                          Submit Proof
                        </Button>
                      )}
                      {task.proofData?.url && task.status !== "CLAIMED" && (
                        <a href={task.proofData.url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="ghost" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                            View Proof
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>

                  {task.actions && task.actions.length > 0 && (
                    <div className="space-y-1.5">
                      {task.actions.map((action) => {
                        const isChecked = action.completed || checks.has(action.actionId);
                        return (
                          <button
                            key={action.actionId}
                            onClick={() =>
                              task.status === "CLAIMED" && toggleAction(task.id, action.actionId)
                            }
                            disabled={task.status !== "CLAIMED" || action.completed}
                            className={cn(
                              "w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all duration-150",
                              task.status === "CLAIMED" && !action.completed
                                ? isChecked
                                  ? "bg-success-50 dark:bg-success-900/10 border border-success-200 dark:border-success-800"
                                  : "bg-neutral-50 dark:bg-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700"
                                : "bg-neutral-50 dark:bg-neutral-800/50 border border-transparent",
                              "disabled:cursor-default"
                            )}
                          >
                            <div
                              className={cn(
                                "h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all duration-150",
                                isChecked
                                  ? "bg-success-500 border-success-500"
                                  : "border-neutral-300 dark:border-neutral-600"
                              )}
                            >
                              {isChecked && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={cn(
                                "text-sm font-medium",
                                isChecked
                                  ? "text-success-700 dark:text-success-300 line-through"
                                  : "text-neutral-900 dark:text-white"
                              )}>
                                {action.name}
                              </p>
                              {action.description && (
                                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                                  {action.description}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {task.status === "CLAIMED" && totalCount > 0 && (
                    <div className="space-y-1.5">
                      <ProgressBar
                        value={completedCount}
                        max={totalCount}
                        variant={allDone ? "success" : "default"}
                        size="sm"
                        showLabel
                        label={`${completedCount}/${totalCount} actions completed`}
                      />
                    </div>
                  )}
                </div>
              </Card>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState
          icon={emptyMessages[activeTab].icon}
          title={emptyMessages[activeTab].title}
          description={emptyMessages[activeTab].description}
          action={
            activeTab === "active"
              ? { label: "Browse tasks", onClick: () => window.location.href = "/worker/tasks" }
              : undefined
          }
        />
      )}

      <Modal
        open={!!proofModalTask}
        onClose={() => {
          setProofModalTask(null);
          setProofUrl("");
          setProofNotes("");
        }}
        title="Submit Proof"
        description="Provide evidence of your completed work"
        footer={
          <div className="flex gap-3">
            <Button
              onClick={handleSubmitProof}
              loading={submitting}
              disabled={!proofUrl}
              className="flex-1"
            >
              Submit Proof
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setProofModalTask(null);
                setProofUrl("");
                setProofNotes("");
              }}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        }
      >
        {proofModalTask && (
          <div className="space-y-4">
            <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-lg p-4">
              <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                {proofModalTask.campaignName}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium", platformColors[proofModalTask.platform] || "")}>
                  {proofModalTask.platform}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {proofModalTask.actions.length} actions completed
                </span>
              </div>
            </div>

            <Input
              label="Proof URL"
              type="url"
              placeholder="https://..."
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              icon={<ExternalLink className="h-4 w-4" />}
            />

            <Textarea
              label="Notes (optional)"
              placeholder="Add any additional context about your submission..."
              value={proofNotes}
              onChange={(e) => setProofNotes(e.target.value)}
              rows={3}
            />

            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Provide a URL to your completed work (screenshot, post link, etc.)
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
