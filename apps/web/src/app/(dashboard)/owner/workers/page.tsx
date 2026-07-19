"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { Avatar } from "@/components/ui/avatar";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { cn, debounce, formatNumber, formatDate } from "@/lib/utils";
import {
  Search,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";

interface Worker extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  tier: string;
  status: string;
  completedTasks: number;
  rejectedTasks: number;
  wallet: { availablePoint: number };
  createdAt: string;
  avatar?: string | null;
}

interface WorkersResponse {
  data: Worker[];
  meta: { total: number };
}

const tierVariant: Record<string, "default" | "primary" | "success" | "info" | "warning"> = {
  SUS: "default",
  BASIC: "primary",
  VERIFIED: "success",
  PREMIUM: "info",
  ELITE: "warning",
};

export default function OwnerWorkersPage() {
  const { fetchGet, data, loading } = useApi<WorkersResponse>();

  const [tierFilter, setTierFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  const workers = data?.data ?? [];
  const totalCount = data?.meta?.total ?? workers.length;

  const fetchWorkers = useCallback((searchTerm?: string) => {
    const params: Record<string, string> = {};
    if (tierFilter !== "ALL") params.tier = tierFilter;
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (searchTerm) params.search = searchTerm;
    fetchGet("/owner/users", { ...params, role: "WORKER" });
  }, [fetchGet, tierFilter, statusFilter]);

  const fetchWorkersRef = useRef(fetchWorkers);
  fetchWorkersRef.current = fetchWorkers;

  const debouncedFetch = useCallback(
    debounce((searchTerm: string) => {
      fetchWorkersRef.current(searchTerm);
    }, 300),
    []
  );

  useEffect(() => {
    fetchWorkers(search);
  }, [fetchWorkers]);

  useEffect(() => {
    debouncedFetch(search);
  }, [search, debouncedFetch]);

  const columns = [
    {
      key: "name",
      label: "Worker",
      render: (item: Worker) => (
        <div className="flex items-center gap-3">
          <Avatar name={item.name} src={item.avatar} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
              {item.name}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
              {item.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "tier",
      label: "Tier",
      render: (item: Worker) => (
        <Badge variant={tierVariant[item.tier] || "default"} size="sm">
          {item.tier}
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: Worker) => (
        <Badge
          variant={item.status === "BANNED" ? "danger" : "success"}
          size="sm"
          dot
        >
          {item.status === "BANNED" ? "Banned" : "Active"}
        </Badge>
      ),
    },
    {
      key: "completedTasks",
      label: "Completed",
      render: (item: Worker) => (
        <div className="flex items-center gap-1.5">
          <CheckCircle className="h-3.5 w-3.5 text-success-500" />
          <span className="text-sm font-medium text-neutral-900 dark:text-white">
            {item.completedTasks ?? 0}
          </span>
        </div>
      ),
    },
    {
      key: "rejectedTasks",
      label: "Rejected",
      render: (item: Worker) => (
        <div className="flex items-center gap-1.5">
          <XCircle className="h-3.5 w-3.5 text-danger-500" />
          <span className="text-sm font-medium text-neutral-900 dark:text-white">
            {item.rejectedTasks ?? 0}
          </span>
        </div>
      ),
    },
    {
      key: "wallet",
      label: "Balance",
      render: (item: Worker) => (
        <span className="text-sm font-medium text-neutral-900 dark:text-white">
          {formatNumber(item.wallet?.availablePoint ?? 0)} PT
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (item: Worker) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Workers" description="View and manage platform workers" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <PageHeader
          title="Workers"
          description="View and manage platform workers"
          breadcrumbs={[
            { label: "Dashboard", href: "/owner" },
            { label: "Workers" },
          ]}
          actions={
            <Badge variant="success" size="md">
              {formatNumber(totalCount)} workers
            </Badge>
          }
        />

        <Card padding="sm">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Search by name or email..."
                icon={<Search className="h-4 w-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="sm"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {["ALL", "BASIC", "VERIFIED", "PREMIUM", "ELITE"].map(
                (tier) => (
                  <button
                    key={tier}
                    onClick={() => setTierFilter(tier)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer",
                      tierFilter === tier
                        ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300"
                        : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                    )}
                  >
                    {tier === "ALL" ? "All Tiers" : tier}
                  </button>
                )
              )}
              <div className="w-px bg-neutral-200 dark:bg-neutral-700" />
              {["ALL", "ACTIVE", "BANNED"].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer",
                    statusFilter === status
                      ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300"
                      : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                  )}
                >
                  {status === "ALL"
                    ? "All Status"
                    : status.charAt(0) + status.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card padding="none">
          <DataTable
            columns={columns}
            data={workers}
            loading={loading}
            rowKey={(item) => (item as Worker).id}
            onRowClick={(item) => setSelectedWorker(item as Worker)}
            emptyMessage="No workers found"
            emptyIcon={<Users className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
          />
        </Card>

        <Modal
          open={!!selectedWorker}
          onClose={() => setSelectedWorker(null)}
          title="Worker Details"
          size="md"
        >
          {selectedWorker && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar
                  name={selectedWorker.name}
                  src={selectedWorker.avatar}
                  size="lg"
                />
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {selectedWorker.name}
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    {selectedWorker.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Tier
                  </p>
                  <Badge variant={tierVariant[selectedWorker.tier] || "default"}>
                    {selectedWorker.tier}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Status
                  </p>
                  <Badge
                    variant={
                      selectedWorker.status === "BANNED" ? "danger" : "success"
                    }
                    dot
                  >
                    {selectedWorker.status === "BANNED" ? "Banned" : "Active"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Completed Tasks
                  </p>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-success-500" />
                    <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                      {selectedWorker.completedTasks ?? 0}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Rejected Tasks
                  </p>
                  <div className="flex items-center gap-1.5">
                    <XCircle className="h-4 w-4 text-danger-500" />
                    <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                      {selectedWorker.rejectedTasks ?? 0}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Wallet Balance
                  </p>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatNumber(
                      selectedWorker.wallet?.availablePoint ?? 0
                    )}{" "}
                    PT
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Joined
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-white">
                    {formatDate(selectedWorker.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
  );
}
