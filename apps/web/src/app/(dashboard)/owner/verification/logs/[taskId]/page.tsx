"use client";

import { useEffect, useState, Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/table";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { cn, formatDate } from "@/lib/utils";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

interface AuditEvent extends Record<string, unknown> {
  id: string;
  eventType: string;
  details: string;
  actorId: string | null;
  actorName: string | null;
  createdAt: string;
}

interface AuditLogsResponse {
  taskId: string;
  events: AuditEvent[];
}

const eventTypeVariant = {
  VERIFICATION_STARTED: "info",
  CHECKPOINT_PASSED: "success",
  CHECKPOINT_FAILED: "danger",
  FRAUD_SIGNAL_DETECTED: "warning",
  MANUAL_APPROVE: "success",
  MANUAL_REJECT: "danger",
  VERIFICATION_COMPLETED: "default",
  ACCOUNT_FROZEN: "danger",
} as const;

function LogsContent() {
  const params = useParams();
  const taskId = params.taskId as string;

  const { fetchGet, data, loading } = useApi<AuditLogsResponse>();

  useEffect(() => {
    if (taskId) {
      fetchGet(`/admin/verification/logs/${taskId}`);
    }
  }, [fetchGet, taskId]);

  const logs = (data as AuditLogsResponse | null)?.events ?? [];

  const columns = [
    {
      key: "eventType",
      label: "Event",
      render: (item: AuditEvent) => (
        <Badge variant={(eventTypeVariant as any)[item.eventType] || "default"} size="sm">
          {item.eventType.replace(/_/g, " ")}
        </Badge>
      ),
    },
    {
      key: "details",
      label: "Details",
      render: (item: AuditEvent) => (
        <span className="text-sm text-neutral-700 dark:text-neutral-300">{item.details || "—"}</span>
      ),
    },
    {
      key: "actorName",
      label: "Actor",
      render: (item: AuditEvent) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">{item.actorName || item.actorId || "System"}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Time",
      render: (item: AuditEvent) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">{formatDate(item.createdAt)}</span>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Verification Logs" description="Loading..." />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verification Logs"
        description={`Audit trail for task ${taskId}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Logs" },
        ]}
        actions={
          <Link href="/owner/verification/submissions">
            <Button size="sm" variant="ghost" className="gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</Button>
          </Link>
        }
      />

      <Card padding="none">
        <DataTable
          columns={columns}
          data={logs}
          loading={loading}
          rowKey={(item) => (item as AuditEvent).id}
          emptyMessage="No audit logs found"
          emptyIcon={<FileText className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
        />
      </Card>
    </div>
  );
}

export default function VerificationLogsPage() {
  return (
    <Suspense fallback={<div className="space-y-6"><SkeletonCard className="h-96" /></div>}>
      <LogsContent />
    </Suspense>
  );
}
