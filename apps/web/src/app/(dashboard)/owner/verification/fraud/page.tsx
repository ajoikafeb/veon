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
import {
  Search,
  AlertTriangle,
  Ban,
  Eye,
  Shield,
  Zap,
} from "lucide-react";
import Link from "next/link";

interface FraudSignal extends Record<string, unknown> {
  id: string;
  type: string;
  severity: number;
  workerId: string;
  workerName: string;
  taskId: string;
  details: string;
  detectedAt: string;
}

interface FraudResponse {
  data: FraudSignal[];
  meta: { total: number };
}

const signalTypeOptions = [
  { key: "ALL", label: "All Types" },
  { key: "DUPLICATE_SCREENSHOT", label: "Duplicate Screenshot" },
  { key: "DUPLICATE_URL", label: "Duplicate URL" },
  { key: "DUPLICATE_COMMENT", label: "Duplicate Comment" },
  { key: "IP_CONCENTRATION", label: "IP Concentration" },
  { key: "DEVICE_FINGERPRINT", label: "Device Fingerprint" },
  { key: "SOCIAL_ACCOUNT_REUSE", label: "Account Reuse" },
  { key: "WALLET_REUSE", label: "Wallet Reuse" },
  { key: "BEHAVIORAL_ANOMALY", label: "Behavioral Anomaly" },
  { key: "VPN_PROXY_TOR", label: "VPN/Proxy/TOR" },
];

const severityVariant: Record<number, "danger" | "warning" | "info" | "default"> = {
  0: "default",
  1: "info",
  2: "warning",
  3: "warning",
  4: "danger",
  5: "danger",
};

export default function FraudExplorerPage() {
  const { fetchGet, data, loading } = useApi<FraudResponse>();
  const { fetchPost, loading: actionLoading } = useApi<unknown>();

  const [typeFilter, setTypeFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedSignal, setSelectedSignal] = useState<FraudSignal | null>(null);
  const [freezeTarget, setFreezeTarget] = useState<FraudSignal | null>(null);

  const signals = data?.data ?? [];
  const totalCount = data?.meta?.total ?? signals.length;

  const fetchSignals = useCallback(() => {
    const params: Record<string, string> = {};
    if (typeFilter !== "ALL") params.signalType = typeFilter;
    if (search) params.search = search;
    fetchGet("/admin/verification/fraud", params);
  }, [fetchGet, typeFilter, search]);

  useEffect(() => {
    fetchSignals();
  }, [fetchSignals]);

  const handleFreeze = async () => {
    if (!freezeTarget) return;
    try {
      await fetchPost(`/admin/verification/freeze/${freezeTarget.workerId}`, { reason: "Automated fraud detection: " + freezeTarget.type });
      toast({ type: "success", title: "Account frozen", message: "The worker account has been frozen." });
      setFreezeTarget(null);
      fetchSignals();
    } catch {
      toast({ type: "error", title: "Freeze failed", message: "Something went wrong." });
    }
  };

  const columns = [
    {
      key: "type",
      label: "Signal Type",
      render: (item: FraudSignal) => (
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-warning-500" />
          <span className="text-sm font-medium text-neutral-900 dark:text-white">
            {item.type.replace(/_/g, " ")}
          </span>
        </div>
      ),
    },
    {
      key: "workerName",
      label: "Worker",
      render: (item: FraudSignal) => (
        <div>
          <p className="text-sm font-medium text-neutral-900 dark:text-white">{item.workerName || "Unknown"}</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">{truncate(item.workerId, 12)}</p>
        </div>
      ),
    },
    {
      key: "severity",
      label: "Severity",
      render: (item: FraudSignal) => (
        <Badge variant={severityVariant[item.severity] || "default"} size="sm">
          {item.severity}/5
        </Badge>
      ),
    },
    {
      key: "details",
      label: "Details",
      render: (item: FraudSignal) => (
        <span className="text-sm text-neutral-600 dark:text-neutral-400 truncate max-w-[200px] block">
          {item.details || "—"}
        </span>
      ),
    },
    {
      key: "detectedAt",
      label: "Detected",
      render: (item: FraudSignal) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">{formatDate(item.detectedAt)}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: FraudSignal) => (
        <div className="flex items-center gap-1">
          <Link href={`/owner/verification/submissions?taskId=${item.taskId}`}>
            <Button size="xs" variant="ghost" className="gap-1"><Eye className="h-3 w-3" /> View</Button>
          </Link>
          <Button size="xs" variant="danger" className="gap-1" onClick={(e) => { e.stopPropagation(); setFreezeTarget(item); }}>
            <Ban className="h-3 w-3" /> Freeze
          </Button>
        </div>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Fraud Signals" description="Monitor and investigate detected fraud signals" />
        <SkeletonCard className="h-12" />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fraud Signals"
        description="Monitor and investigate detected fraud signals"
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Fraud Signals" },
        ]}
        actions={<Badge variant="danger" size="md">{formatNumber(totalCount)} signals</Badge>}
      />

      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {signalTypeOptions.slice(0, 5).map((opt) => (
            <button
              key={opt.key}
              onClick={() => setTypeFilter(opt.key)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer",
                typeFilter === opt.key
                  ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300"
                  : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search signals..."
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
          data={signals}
          loading={loading}
          rowKey={(item) => (item as FraudSignal).id}
          onRowClick={(item) => setSelectedSignal(item as FraudSignal)}
          emptyMessage="No fraud signals found"
          emptyIcon={<Shield className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
        />
      </Card>

      <Modal
        open={!!selectedSignal}
        onClose={() => setSelectedSignal(null)}
        title="Fraud Signal Detail"
        size="md"
      >
        {selectedSignal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase">Signal Type</p>
                <p className="text-sm font-medium text-neutral-900 dark:text-white">{selectedSignal.type.replace(/_/g, " ")}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase">Severity</p>
                <Badge variant={severityVariant[selectedSignal.severity] || "default"}>{selectedSignal.severity}/5</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase">Worker</p>
                <p className="text-sm text-neutral-900 dark:text-white">{selectedSignal.workerName || selectedSignal.workerId}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase">Detected At</p>
                <p className="text-sm text-neutral-900 dark:text-white">{formatDate(selectedSignal.detectedAt)}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase">Details</p>
              <p className="text-sm text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800 p-3 rounded-xl">{selectedSignal.details || "No additional details"}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!freezeTarget}
        onClose={() => setFreezeTarget(null)}
        title="Freeze Worker Account"
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setFreezeTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleFreeze} loading={actionLoading}>Freeze Account</Button>
          </div>
        }
      >
        {freezeTarget && (
          <div className="space-y-3">
            <p className="text-sm text-neutral-700 dark:text-neutral-300">
              This will freeze the worker account <strong>{freezeTarget.workerName || freezeTarget.workerId}</strong> due to fraud signal: <strong>{freezeTarget.type.replace(/_/g, " ")}</strong>.
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">The worker will be unable to submit new tasks until unfrozen.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
