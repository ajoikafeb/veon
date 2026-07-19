"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { DataTable } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn, formatNumber, formatDate, truncate } from "@/lib/utils";
import { statusVariant } from "@/lib/constants";
import {
  CheckCircle,
  XCircle,
  Wallet,
  Search,
  Trash2,
  CheckSquare,
  AlertTriangle,
  ExternalLink,
  Copy,
} from "lucide-react";

interface Withdrawal extends Record<string, unknown> {
  id: string;
  workerId: string;
  workerName: string;
  amount: number;
  walletAddress: string;
  status: string;
  createdAt: string;
}

interface WithdrawalsResponse {
  data: Withdrawal[];
  meta: { total: number };
}

export default function OwnerWithdrawalsPage() {
  const { fetchGet, data, loading } = useApi<WithdrawalsResponse>();
  const { fetchPatch, loading: patchLoading } = useApi<unknown>();

  const [activeTab, setActiveTab] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [approveTarget, setApproveTarget] = useState<Withdrawal | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Withdrawal | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [bulkAction, setBulkAction] = useState<"approve" | "reject" | null>(
    null
  );

  const withdrawals = data?.data ?? [];
  const totalCount = data?.meta?.total ?? withdrawals.length;
  const pendingCount = withdrawals.filter(
    (w) => w.status === "PENDING"
  ).length;

  const fetchWithdrawals = useCallback(() => {
    const params: Record<string, string> = {};
    if (activeTab !== "ALL") params.status = activeTab;
    if (search) params.search = search;
    fetchGet("/owner/withdrawals", params);
  }, [fetchGet, activeTab, search]);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    const pendingItems = withdrawals.filter((w) => w.status === "PENDING");
    if (selectedIds.size === pendingItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingItems.map((w) => w.id)));
    }
  };

  const handleApprove = async (id: string) => {
    setActionLoading(true);
    try {
      await fetchPatch(`/owner/withdrawals/${id}/approve`);
      toast({
        type: "success",
        title: "Withdrawal approved",
        message: "The withdrawal has been processed.",
      });
      setApproveTarget(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      fetchWithdrawals();
    } catch {
      toast({
        type: "error",
        title: "Approval failed",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(true);
    try {
      await fetchPatch(`/owner/withdrawals/${id}/reject`, {
        reason: rejectReason || undefined,
      });
      toast({
        type: "success",
        title: "Withdrawal rejected",
        message: "The withdrawal has been rejected.",
      });
      setRejectTarget(null);
      setRejectReason("");
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      fetchWithdrawals();
    } catch {
      toast({
        type: "error",
        title: "Rejection failed",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkApprove = async () => {
    setActionLoading(true);
    const ids = Array.from(selectedIds);
    try {
      await Promise.all(
        ids.map((id) => fetchPatch(`/owner/withdrawals/${id}/approve`))
      );
      toast({
        type: "success",
        title: `${ids.length} withdrawal(s) approved`,
        message: "All selected withdrawals have been processed.",
      });
      setSelectedIds(new Set());
      setBulkAction(null);
      fetchWithdrawals();
    } catch {
      toast({
        type: "error",
        title: "Bulk approval failed",
        message: "Some withdrawals could not be processed.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkReject = async () => {
    setActionLoading(true);
    const ids = Array.from(selectedIds);
    try {
      await Promise.all(
        ids.map((id) => fetchPatch(`/owner/withdrawals/${id}/reject`))
      );
      toast({
        type: "success",
        title: `${ids.length} withdrawal(s) rejected`,
        message: "All selected withdrawals have been rejected.",
      });
      setSelectedIds(new Set());
      setBulkAction(null);
      fetchWithdrawals();
    } catch {
      toast({
        type: "error",
        title: "Bulk rejection failed",
        message: "Some withdrawals could not be rejected.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const allPendingSelected =
    withdrawals.filter((w) => w.status === "PENDING").length > 0 &&
    withdrawals.filter((w) => w.status === "PENDING").length ===
      selectedIds.size;

  const columns = [
    {
      key: "select",
      label: "",
      render: (item: Withdrawal) =>
        item.status === "PENDING" ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSelect(item.id);
            }}
            role="checkbox"
            aria-checked={selectedIds.has(item.id)}
            aria-label={`Select withdrawal for ${item.workerName}`}
            className={cn(
              "h-4 w-4 rounded border transition-colors cursor-pointer flex items-center justify-center",
              selectedIds.has(item.id)
                ? "bg-primary-600 border-primary-600 text-white"
                : "border-neutral-300 dark:border-neutral-600 hover:border-neutral-400 dark:hover:border-neutral-500"
            )}
          >
            {selectedIds.has(item.id) && (
              <CheckSquare className="h-3 w-3" />
            )}
          </button>
        ) : null,
    },
    {
      key: "workerName",
      label: "Worker",
      render: (item: Withdrawal) => (
        <div>
          <p className="text-sm font-medium text-neutral-900 dark:text-white">
            {item.workerName}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
            {truncate(item.walletAddress, 18)}
          </p>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (item: Withdrawal) => (
        <span className="text-sm font-semibold text-neutral-900 dark:text-white">
          {formatNumber(item.amount)} PT
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: Withdrawal) => (
        <Badge
          variant={statusVariant[item.status] || "default"}
          size="sm"
          dot
        >
          {item.status}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Requested",
      render: (item: Withdrawal) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: Withdrawal) =>
        item.status === "PENDING" ? (
          <div className="flex items-center gap-1">
            <Button
              size="xs"
              variant="success"
              onClick={(e) => {
                e.stopPropagation();
                setApproveTarget(item);
              }}
              className="gap-1"
            >
              <CheckCircle className="h-3 w-3" />
              Approve
            </Button>
            <Button
              size="xs"
              variant="danger"
              onClick={(e) => {
                e.stopPropagation();
                setRejectTarget(item);
              }}
              className="gap-1"
            >
              <XCircle className="h-3 w-3" />
              Reject
            </Button>
          </div>
        ) : (
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            {item.status === "APPROVED" ? "Processed" : "Resolved"}
          </span>
        ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Withdrawals"
          description="Manage worker withdrawal requests"
        />
        <SkeletonCard className="h-12" />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <PageHeader
          title="Withdrawals"
          description="Manage worker withdrawal requests"
          breadcrumbs={[
            { label: "Dashboard", href: "/owner" },
            { label: "Withdrawals" },
          ]}
          actions={
            pendingCount > 0 ? (
              <Badge variant="warning" size="md" dot>
                {pendingCount} pending
              </Badge>
            ) : undefined
          }
        />

        <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          <Tabs
            tabs={[
              { key: "PENDING", label: "Pending", count: pendingCount },
              { key: "ALL", label: "All" },
            ]}
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setSelectedIds(new Set());
            }}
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

        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl">
            <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
              {selectedIds.size} withdrawal(s) selected
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedIds(new Set())}
              >
                Clear
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setBulkAction("approve")}
                loading={bulkAction === "approve" && actionLoading}
                className="gap-1"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                Approve All
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => setBulkAction("reject")}
                loading={bulkAction === "reject" && actionLoading}
                className="gap-1"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject All
              </Button>
            </div>
          </div>
        )}

        <Card padding="none">
          <DataTable
            columns={columns}
            data={withdrawals}
            loading={loading}
            rowKey={(item) => (item as Withdrawal).id}
            emptyMessage="No withdrawals found"
            emptyIcon={
              <Wallet className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />
            }
          />
        </Card>

        {/* Approve Modal */}
        <Modal
          open={!!approveTarget}
          onClose={() => setApproveTarget(null)}
          title="Approve Withdrawal"
          size="sm"
          footer={
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setApproveTarget(null)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                size="sm"
                onClick={() => approveTarget && handleApprove(approveTarget.id)}
                loading={actionLoading}
                className="gap-1"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                Confirm Approve
              </Button>
            </div>
          }
        >
          {approveTarget && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-success-50 dark:bg-success-900/20 rounded-xl">
                <CheckCircle className="h-5 w-5 text-success-600 dark:text-success-400" />
                <p className="text-sm text-success-700 dark:text-success-300">
                  Confirm approval of this withdrawal request.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">
                    Worker
                  </span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    {approveTarget.workerName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">
                    Amount
                  </span>
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatNumber(approveTarget.amount)} PT
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">
                    Wallet
                  </span>
                  <span className="text-xs font-mono text-neutral-700 dark:text-neutral-300">
                    {truncate(approveTarget.walletAddress, 24)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Reject Modal */}
        <Modal
          open={!!rejectTarget}
          onClose={() => {
            setRejectTarget(null);
            setRejectReason("");
          }}
          title="Reject Withdrawal"
          size="sm"
          footer={
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason("");
                }}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => rejectTarget && handleReject(rejectTarget.id)}
                loading={actionLoading}
                className="gap-1"
              >
                <XCircle className="h-3.5 w-3.5" />
                Confirm Reject
              </Button>
            </div>
          }
        >
          {rejectTarget && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-danger-50 dark:bg-danger-900/20 rounded-xl">
                <AlertTriangle className="h-5 w-5 text-danger-600 dark:text-danger-400" />
                <p className="text-sm text-danger-700 dark:text-danger-300">
                  This action cannot be undone.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">
                    Worker
                  </span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    {rejectTarget.workerName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">
                    Amount
                  </span>
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatNumber(rejectTarget.amount)} PT
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Reason (optional)
                </label>
                <Textarea
                  placeholder="Provide a reason for rejection..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  size="sm"
                />
              </div>
            </div>
          )}
        </Modal>

        {/* Bulk Approve Confirmation */}
        <ConfirmationDialog
          open={bulkAction === "approve"}
          onClose={() => setBulkAction(null)}
          onConfirm={handleBulkApprove}
          title={`Approve ${selectedIds.size} withdrawal(s)?`}
          description="All selected withdrawals will be processed immediately."
          confirmLabel="Approve All"
          variant="default"
          loading={actionLoading}
        />

        {/* Bulk Reject Confirmation */}
        <ConfirmationDialog
          open={bulkAction === "reject"}
          onClose={() => setBulkAction(null)}
          onConfirm={handleBulkReject}
          title={`Reject ${selectedIds.size} withdrawal(s)?`}
          description="All selected withdrawals will be rejected. This action cannot be undone."
          confirmLabel="Reject All"
          variant="danger"
          loading={actionLoading}
        />
      </div>
  );
}
