"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { Avatar } from "@/components/ui/avatar";
import { StatsCard } from "@/components/ui/stats-card";
import { Separator } from "@/components/ui/separator";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useApi } from "@/hooks/use-api";
import { platformColors, statusVariant } from "@/lib/constants";
import { cn, formatNumber, formatDate, formatCurrency } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Target,
  DollarSign,
  BarChart3,
  Filter,
  Pause,
  Play,
  X,
  ExternalLink,
  Eye,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

interface CampaignDetail {
  id: string;
  name: string;
  description: string;
  status: string;
  platform: string;
  taskType: string;
  rewardPerAction: number;
  totalBudget: number;
  spent: number;
  workersNeeded: number;
  workersAssigned: number;
  progress: number;
  createdAt: string;
  publishedAt?: string;
  endDate?: string;
  actions?: Array<{ id: string; name: string; description: string }>;
  stats: {
    total: number;
    available: number;
    claimed: number;
    submitted: number;
    approved: number;
    rejected: number;
  };
}

interface Submission {
  id: string;
  campaignTaskId: string;
  workerName: string;
  workerAvatar: string | null;
  actionsCompleted: number;
  totalActions: number;
  proofUrl: string;
  status: string;
  submittedAt: string;
  reviewNote?: string;
}

const STATUS_TABS = [
  { key: "ALL", label: "All" },
  { key: "SUBMITTED", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
];

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { fetchGet: fetchCampaign, data: campaign, loading: campaignLoading } =
    useApi<CampaignDetail>();
  const { fetchGet: fetchSubmissions, data: submissions, loading: subsLoading } =
    useApi<Submission[]>();
  const { fetchPost } = useApi<unknown>();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [statusTab, setStatusTab] = useState("ALL");
  const [reviewModal, setReviewModal] = useState<{
    submission: Submission;
    approve: boolean;
  } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [bulkReviewing, setBulkReviewing] = useState(false);
  const [showPauseDialog, setShowPauseDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchCampaign(`/campaigns/${id}`);
    fetchSubmissions(`/tasks/campaign/${id}`);
  }, [id, fetchCampaign, fetchSubmissions]);

  const refreshSubmissions = useCallback(() => {
    fetchSubmissions(`/tasks/campaign/${id}`);
  }, [id, fetchSubmissions]);

  const handleReview = async (submissionId: string, approved: boolean, note?: string) => {
    setReviewing(true);
    await fetchPost(`/tasks/review?campaignTaskId=${submissionId}`, {
      approved,
      note: note || "",
    });
    setReviewing(false);
    setReviewModal(null);
    setReviewNote("");
    refreshSubmissions();
  };

  const handleBulkReview = async (approved: boolean) => {
    setBulkReviewing(true);
    await Promise.allSettled(
      Array.from(selectedIds).map((subId) =>
        fetchPost(`/tasks/review?campaignTaskId=${subId}`, {
          approved,
          note: "",
        })
      )
    );
    setBulkReviewing(false);
    setSelectedIds(new Set());
    refreshSubmissions();
  };

  const handlePauseResume = async () => {
    setActionLoading(true);
    const action = campaign?.status === "PAUSED" ? "resume" : "pause";
    await fetchPost(`/campaigns/${id}/${action}`);
    setActionLoading(false);
    setShowPauseDialog(false);
    fetchCampaign(`/campaigns/${id}`);
  };

  const handleCancel = async () => {
    setActionLoading(true);
    await fetchPost(`/campaigns/${id}/cancel`);
    setActionLoading(false);
    setShowCancelDialog(false);
    fetchCampaign(`/campaigns/${id}`);
  };

  const toggleSelect = (subId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(subId)) next.delete(subId);
      else next.add(subId);
      return next;
    });
  };

  const allSubmissions = (submissions as Submission[]) || [];
  const filteredSubmissions =
    statusTab === "ALL"
      ? allSubmissions
      : allSubmissions.filter((s) => s.status === statusTab);

  const pendingCount = allSubmissions.filter((s) => s.status === "SUBMITTED").length;
  const approvedCount = allSubmissions.filter((s) => s.status === "APPROVED").length;
  const rejectedCount = allSubmissions.filter((s) => s.status === "REJECTED").length;

  const canPauseResume = campaign?.status === "ACTIVE" || campaign?.status === "PAUSED";
  const canCancel = campaign?.status !== "COMPLETED" && campaign?.status !== "CANCELLED";

  const columns = useMemo(
    () => [
      {
        key: "select",
        label: "",
        render: (item: Submission) =>
          item.status === "SUBMITTED" ? (
            <input
              type="checkbox"
              checked={selectedIds.has(item.id)}
              onChange={() => toggleSelect(item.id)}
              className="h-4 w-4 rounded border-neutral-300 dark:border-neutral-600 text-primary-600 focus:ring-primary-500 cursor-pointer"
            />
          ) : null,
      },
      {
        key: "workerName",
        label: "Worker",
        render: (item: Submission) => (
          <div className="flex items-center gap-2.5">
            <Avatar src={item.workerAvatar} name={item.workerName} size="sm" />
            <span className="font-medium text-neutral-900 dark:text-white">{item.workerName}</span>
          </div>
        ),
      },
      {
        key: "actionsCompleted",
        label: "Actions Done",
        render: (item: Submission) => (
          <span className="text-neutral-700 dark:text-neutral-300">
            {item.actionsCompleted}/{item.totalActions}
          </span>
        ),
      },
      {
        key: "proofUrl",
        label: "Proof",
        render: (item: Submission) =>
          item.proofUrl ? (
            <a
              href={item.proofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View
            </a>
          ) : (
            <span className="text-sm text-neutral-400 dark:text-neutral-500">—</span>
          ),
      },
      {
        key: "status",
        label: "Status",
        render: (item: Submission) => (
          <Badge variant={statusVariant[item.status] || "default"} size="sm">
            {item.status?.replace(/_/g, " ")}
          </Badge>
        ),
      },
      {
        key: "actions",
        label: "",
        className: "text-right",
        render: (item: Submission) =>
          item.status === "SUBMITTED" ? (
            <div className="flex gap-1.5 justify-end">
              <Button
                size="xs"
                onClick={() => setReviewModal({ submission: item, approve: true })}
                className="gap-1"
              >
                <CheckCircle className="h-3 w-3" />
                Approve
              </Button>
              <Button
                size="xs"
                variant="danger"
                onClick={() => setReviewModal({ submission: item, approve: false })}
                className="gap-1"
              >
                <XCircle className="h-3 w-3" />
                Reject
              </Button>
            </div>
          ) : item.status === "APPROVED" || item.status === "REJECTED" ? (
            <span className="text-xs text-neutral-500 dark:text-neutral-400 italic">
              {item.reviewNote || "Reviewed"}
            </span>
          ) : null,
      },
    ],
    [selectedIds]
  );

  const stat = campaign?.stats || {
    total: allSubmissions.length,
    available: 0,
    claimed: 0,
    submitted: pendingCount,
    approved: approvedCount,
    rejected: rejectedCount,
  };

  return (
    <>
    <div className="space-y-6">
        <div className="flex items-start gap-4">
          <Link
            href="/customer/campaigns"
            aria-label="Back to campaigns"
            className="mt-1 p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-neutral-500" />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight lg:text-2xl">
                {campaignLoading ? (
                  <span className="inline-block h-8 w-48 bg-neutral-100 dark:bg-neutral-800 rounded animate-pulse" />
                ) : (
                  campaign?.name || "Campaign"
                )}
              </h1>
              {campaign?.platform && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    platformColors[campaign.platform] || ""
                  )}
                >
                  {campaign.platform}
                </span>
              )}
              {campaign?.status && (
                <Badge variant={statusVariant[campaign.status] || "default"}>
                  {campaign.status}
                </Badge>
              )}
            </div>
            {campaign?.description && (
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-2xl">
                {campaign.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canPauseResume && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPauseDialog(true)}
                className="gap-1.5"
              >
                {campaign?.status === "PAUSED" ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                )}
              </Button>
            )}
            {canCancel && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setShowCancelDialog(true)}
                className="gap-1.5"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatsCard
            label="Total Tasks"
            value={stat.total}
            icon={<BarChart3 className="h-5 w-5" />}
          />
          <StatsCard
            label="Submitted"
            value={stat.submitted}
            icon={<Clock className="h-5 w-5" />}
          />
          <StatsCard
            label="Approved"
            value={stat.approved}
            icon={<CheckCircle className="h-5 w-5" />}
          />
          <StatsCard
            label="Rejected"
            value={stat.rejected}
            icon={<XCircle className="h-5 w-5" />}
          />
          <StatsCard
            label="Budget Used"
            value={campaign?.spent || 0}
            suffix="PT"
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatsCard
            label="Per Action"
            value={campaign?.rewardPerAction || 0}
            suffix="PT"
            icon={<Target className="h-5 w-5" />}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Card padding="sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
                <Users className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Workers</p>
                <p className="text-lg font-bold text-neutral-900 dark:text-white">
                  {campaign?.workersAssigned || 0}
                  <span className="text-sm font-medium text-neutral-400 dark:text-neutral-500">
                    /{campaign?.workersNeeded || 0}
                  </span>
                </p>
              </div>
            </div>
          </Card>
          <Card padding="sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-warning-50 dark:bg-warning-900/20 rounded-xl">
                <DollarSign className="h-5 w-5 text-warning-600 dark:text-warning-400" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Budget</p>
                <p className="text-lg font-bold text-neutral-900 dark:text-white">
                  {campaign?.spent || 0}
                  <span className="text-sm font-medium text-neutral-400 dark:text-neutral-500">
                    /{campaign?.totalBudget || 0} PT
                  </span>
                </p>
              </div>
            </div>
          </Card>
          <Card padding="sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-info-50 dark:bg-info-900/20 rounded-xl">
                <TrendingUp className="h-5 w-5 text-info-600 dark:text-info-400" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Completion</p>
                <p className="text-lg font-bold text-neutral-900 dark:text-white">
                  {campaign?.progress || 0}%
                </p>
              </div>
            </div>
          </Card>
        </div>

        {campaign?.actions && campaign.actions.length > 0 && (
          <Card>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">
              Configured Actions
            </h3>
            <div className="space-y-2">
              {campaign.actions.map((action) => (
                <div
                  key={action.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50"
                >
                  <div className="h-7 w-7 rounded-md bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <CheckCircle className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">
                      {action.name}
                    </p>
                    {action.description && (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                        {action.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {campaign?.description && (
          <Card>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-2">
              Description
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {campaign.description}
            </p>
          </Card>
        )}

        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          {campaign?.createdAt && (
            <div className="text-neutral-500 dark:text-neutral-400">
              <span className="text-xs uppercase tracking-wider font-medium">Created</span>
              <p className="text-neutral-900 dark:text-white mt-0.5 font-medium">
                {formatDate(campaign.createdAt)}
              </p>
            </div>
          )}
          {campaign?.publishedAt && (
            <div className="text-neutral-500 dark:text-neutral-400">
              <span className="text-xs uppercase tracking-wider font-medium">Published</span>
              <p className="text-neutral-900 dark:text-white mt-0.5 font-medium">
                {formatDate(campaign.publishedAt)}
              </p>
            </div>
          )}
          {campaign?.endDate && (
            <div className="text-neutral-500 dark:text-neutral-400">
              <span className="text-xs uppercase tracking-wider font-medium">End Date</span>
              <p className="text-neutral-900 dark:text-white mt-0.5 font-medium">
                {formatDate(campaign.endDate)}
              </p>
            </div>
          )}
        </div>

        <Card
          header={
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                Submissions
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                {selectedIds.size > 0 && (
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      onClick={() => handleBulkReview(true)}
                      loading={bulkReviewing}
                      className="gap-1"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      Approve ({selectedIds.size})
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleBulkReview(false)}
                      loading={bulkReviewing}
                      className="gap-1"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject ({selectedIds.size})
                    </Button>
                  </div>
                )}
                {pendingCount > 0 && (
                  <button
                    onClick={() => {
                      if (selectedIds.size === pendingCount) {
                        setSelectedIds(new Set());
                      } else {
                        setSelectedIds(
                          new Set(
                            allSubmissions
                              .filter((s) => s.status === "SUBMITTED")
                              .map((s) => s.id)
                          )
                        );
                      }
                    }}
                    className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {selectedIds.size === pendingCount
                      ? "Deselect all"
                      : "Select all pending"}
                  </button>
                )}
              </div>
            </div>
          }
          padding="none"
        >
          <div className="px-4 pt-3">
            <Tabs
              tabs={STATUS_TABS.map((tab) => ({
                key: tab.key,
                label: tab.label,
                count:
                  tab.key === "ALL"
                    ? allSubmissions.length
                    : tab.key === "SUBMITTED"
                    ? pendingCount
                    : tab.key === "APPROVED"
                    ? approvedCount
                    : rejectedCount,
              }))}
              activeKey={statusTab}
              onChange={setStatusTab}
            />
          </div>
          <div className="pb-2">
            <DataTable
              columns={columns as any}
              data={filteredSubmissions as any}
              loading={subsLoading}
              emptyMessage="No submissions found"
              rowKey={(item: any) => item.id}
            />
          </div>
        </Card>
      </div>

      <Modal
        open={!!reviewModal}
        onClose={() => {
          setReviewModal(null);
          setReviewNote("");
        }}
        title={reviewModal?.approve ? "Approve Submission" : "Reject Submission"}
        size="sm"
      >
        {reviewModal && (
          <div className="space-y-4">
            <div className="bg-neutral-50 dark:bg-neutral-800 rounded-lg p-4">
              <div className="flex items-center gap-2.5">
                <Avatar
                  src={reviewModal.submission.workerAvatar}
                  name={reviewModal.submission.workerName}
                  size="sm"
                />
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">
                    {reviewModal.submission.workerName}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {reviewModal.submission.actionsCompleted}/{reviewModal.submission.totalActions}{" "}
                    actions completed
                  </p>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Review Note (optional)
              </label>
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Add a note for the worker..."
                rows={3}
                className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                onClick={() =>
                  handleReview(
                    reviewModal.submission.campaignTaskId,
                    reviewModal.approve,
                    reviewNote
                  )
                }
                loading={reviewing}
                variant={reviewModal.approve ? "primary" : "danger"}
                className="flex-1"
              >
                {reviewModal.approve ? "Approve" : "Reject"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setReviewModal(null);
                  setReviewNote("");
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={showPauseDialog}
        onClose={() => setShowPauseDialog(false)}
        onConfirm={handlePauseResume}
        title={campaign?.status === "PAUSED" ? "Resume Campaign" : "Pause Campaign"}
        description={
          campaign?.status === "PAUSED"
            ? "This will make the campaign visible to workers again."
            : "This will temporarily hide the campaign from workers."
        }
        confirmLabel={campaign?.status === "PAUSED" ? "Resume" : "Pause"}
        variant="warning"
        loading={actionLoading}
      />

      <ConfirmationDialog
        open={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={handleCancel}
        title="Cancel Campaign"
        description="This action cannot be undone. All assigned workers will be released."
        confirmLabel="Cancel Campaign"
        variant="danger"
        loading={actionLoading}
      />
    </>
  );
}
