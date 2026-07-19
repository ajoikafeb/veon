"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn, formatDate, truncate, formatNumber } from "@/lib/utils";
import { statusVariant } from "@/lib/constants";
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  ShieldCheck,
  AlertTriangle,
  FileSearch,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

interface Submission extends Record<string, unknown> {
  id: string;
  taskId: string;
  workerId: string;
  workerName: string;
  campaignTitle: string;
  platform: string;
  status: string;
  confidenceScore: number;
  riskScore: number;
  proofUrl: string;
  createdAt: string;
}

interface SubmissionsResponse {
  data: Submission[];
  meta: { total: number; pending?: number; approved?: number; rejected?: number };
}

const statusFilterOptions = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
  { key: "FLAGGED", label: "Flagged" },
  { key: "UNDER_REVIEW", label: "Under Review" },
];

export default function SubmissionsExplorerPage() {
  const { fetchGet, data, loading } = useApi<SubmissionsResponse>();
  const { fetchPost, loading: actionLoading } = useApi<unknown>();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [overrideTarget, setOverrideTarget] = useState<{ submission: Submission; action: "approve" | "reject" } | null>(null);
  const [overrideReason, setOverrideReason] = useState("");

  const submissions = data?.data ?? [];
  const totalCount = data?.meta?.total ?? submissions.length;

  const fetchSubmissions = useCallback(() => {
    const params: Record<string, string> = {};
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (search) params.search = search;
    fetchGet("/admin/verification/submissions", params);
  }, [fetchGet, statusFilter, search]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleOverride = async () => {
    if (!overrideTarget) return;
    const endpoint = overrideTarget.action === "approve"
      ? `/admin/verification/override/${overrideTarget.submission.taskId}/approve`
      : `/admin/verification/override/${overrideTarget.submission.taskId}/reject`;
    try {
      await fetchPost(endpoint, { reason: overrideReason });
      toast({
        type: "success",
        title: overrideTarget.action === "approve" ? "Submission approved" : "Submission rejected",
        message: "The submission has been manually overridden.",
      });
      setOverrideTarget(null);
      setOverrideReason("");
      fetchSubmissions();
    } catch {
      toast({ type: "error", title: "Action failed", message: "Something went wrong." });
    }
  };

  const columns = [
    {
      key: "workerName",
      label: "Worker",
      render: (item: Submission) => (
        <div>
          <p className="text-sm font-medium text-neutral-900 dark:text-white">{item.workerName}</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">{truncate(item.workerId, 12)}</p>
        </div>
      ),
    },
    {
      key: "campaignTitle",
      label: "Campaign",
      render: (item: Submission) => (
        <span className="text-sm text-neutral-700 dark:text-neutral-300">{item.campaignTitle || "—"}</span>
      ),
    },
    {
      key: "platform",
      label: "Platform",
      render: (item: Submission) => (
        <Badge variant="info" size="sm">{item.platform}</Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: Submission) => (
        <Badge variant={statusVariant[item.status] || "default"} size="sm" dot>{item.status}</Badge>
      ),
    },
    {
      key: "confidenceScore",
      label: "Confidence",
      render: (item: Submission) => {
        const score = item.confidenceScore ?? 0;
        const color = score >= 80 ? "text-success-600 dark:text-success-400" : score >= 50 ? "text-warning-600 dark:text-warning-400" : "text-danger-600 dark:text-danger-400";
        return <span className={cn("text-sm font-semibold", color)}>{score}%</span>;
      },
    },
    {
      key: "riskScore",
      label: "Risk",
      render: (item: Submission) => {
        const score = item.riskScore ?? 0;
        const color = score <= 30 ? "text-success-600 dark:text-success-400" : score <= 60 ? "text-warning-600 dark:text-warning-400" : "text-danger-600 dark:text-danger-400";
        return <span className={cn("text-sm font-semibold", color)}>{score}%</span>;
      },
    },
    {
      key: "createdAt",
      label: "Submitted",
      render: (item: Submission) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">{formatDate(item.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: Submission) => (
        <div className="flex items-center gap-1">
          <Link href={`/owner/verification/submissions/detail?taskId=${item.taskId}`}>
            <Button size="xs" variant="ghost" className="gap-1">
              <Eye className="h-3 w-3" /> View
            </Button>
          </Link>
          <Link href={`/owner/verification/logs?taskId=${item.taskId}`}>
            <Button size="xs" variant="ghost" className="gap-1">
              <FileSearch className="h-3 w-3" /> Logs
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Submissions" description="Review and manage all verification submissions" />
        <SkeletonCard className="h-12" />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submissions"
        description="Review and manage all verification submissions"
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Submissions" },
        ]}
        actions={<Badge variant="primary" size="md">{formatNumber(totalCount)} submissions</Badge>}
      />

      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <Tabs
          tabs={statusFilterOptions.map((opt) => ({
            key: opt.key,
            label: opt.label,
            count: opt.key === "PENDING" ? (data as any)?.meta?.pending : undefined,
          }))}
          activeKey={statusFilter}
          onChange={setStatusFilter}
          style="pill"
        />
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search by worker name..."
            icon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="sm"
          />
        </div>
      </div>

      <Card padding="none">
        <DataTable
          columns={columns}
          data={submissions}
          loading={loading}
          rowKey={(item) => (item as Submission).id}
          onRowClick={(item) => setSelectedSubmission(item as Submission)}
          emptyMessage="No submissions found"
          emptyIcon={<FileSearch className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        open={!!selectedSubmission}
        onClose={() => setSelectedSubmission(null)}
        title="Submission Detail"
        size="lg"
        footer={
          selectedSubmission && (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedSubmission(null)}>Close</Button>
              <Button variant="success" size="sm" className="gap-1" onClick={() => { setOverrideTarget({ submission: selectedSubmission, action: "approve" }); setSelectedSubmission(null); }}>
                <CheckCircle className="h-3.5 w-3.5" /> Approve
              </Button>
              <Button variant="danger" size="sm" className="gap-1" onClick={() => { setOverrideTarget({ submission: selectedSubmission, action: "reject" }); setSelectedSubmission(null); }}>
                <XCircle className="h-3.5 w-3.5" /> Reject
              </Button>
            </div>
          )
        }
      >
        {selectedSubmission && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Worker</p>
                <p className="text-sm font-medium text-neutral-900 dark:text-white">{selectedSubmission.workerName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Platform</p>
                <Badge variant="info" size="sm">{selectedSubmission.platform}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Status</p>
                <Badge variant={statusVariant[selectedSubmission.status] || "default"} size="sm" dot>{selectedSubmission.status}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Campaign</p>
                <p className="text-sm text-neutral-900 dark:text-white">{selectedSubmission.campaignTitle || "—"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Confidence Score</p>
                <p className={cn("text-sm font-semibold", (selectedSubmission.confidenceScore ?? 0) >= 80 ? "text-success-600" : (selectedSubmission.confidenceScore ?? 0) >= 50 ? "text-warning-600" : "text-danger-600")}>
                  {selectedSubmission.confidenceScore ?? 0}%
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Risk Score</p>
                <p className={cn("text-sm font-semibold", (selectedSubmission.riskScore ?? 0) <= 30 ? "text-success-600" : (selectedSubmission.riskScore ?? 0) <= 60 ? "text-warning-600" : "text-danger-600")}>
                  {selectedSubmission.riskScore ?? 0}%
                </p>
              </div>
            </div>
            {selectedSubmission.proofUrl && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Proof URL</p>
                <a href={selectedSubmission.proofUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                  {truncate(selectedSubmission.proofUrl, 50)} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Override Modal */}
      <Modal
        open={!!overrideTarget}
        onClose={() => { setOverrideTarget(null); setOverrideReason(""); }}
        title={overrideTarget?.action === "approve" ? "Manually Approve" : "Manually Reject"}
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setOverrideTarget(null); setOverrideReason(""); }}>Cancel</Button>
            <Button
              variant={overrideTarget?.action === "approve" ? "success" : "danger"}
              size="sm"
              onClick={handleOverride}
              loading={actionLoading}
            >
              {overrideTarget?.action === "approve" ? "Confirm Approve" : "Confirm Reject"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className={cn("flex items-center gap-3 p-3 rounded-xl", overrideTarget?.action === "approve" ? "bg-success-50 dark:bg-success-900/20" : "bg-danger-50 dark:bg-danger-900/20")}>
            {overrideTarget?.action === "approve" ? (
              <ShieldCheck className="h-5 w-5 text-success-600 dark:text-success-400" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-danger-600 dark:text-danger-400" />
            )}
            <p className={cn("text-sm", overrideTarget?.action === "approve" ? "text-success-700 dark:text-success-300" : "text-danger-700 dark:text-danger-300")}>
              This will override the automated verification result.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Reason (required)</label>
            <input
              type="text"
              placeholder="Why are you overriding this decision?"
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
