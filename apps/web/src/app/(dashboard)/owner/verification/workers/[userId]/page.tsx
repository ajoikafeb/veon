"use client";

import { useEffect, useState, Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { cn, formatDate } from "@/lib/utils";
import { statusVariant } from "@/lib/constants";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";

interface TimelineEvent {
  id: string;
  taskId: string;
  status: string;
  campaignTitle: string;
  platform: string;
  confidenceScore: number;
  riskScore: number;
  createdAt: string;
  verifiedAt: string | null;
  fraudSignals: Array<{ type: string; severity: number }>;
}

interface WorkerTimeline {
  userId: string;
  userName: string;
  totalSubmissions: number;
  approvedCount: number;
  rejectedCount: number;
  flaggedCount: number;
  averageConfidence: number;
  averageRisk: number;
  events: TimelineEvent[];
}

function WorkerTimelineContent() {
  const params = useParams();
  const userId = params.userId as string;

  const { fetchGet, data, loading } = useApi<WorkerTimeline>();

  useEffect(() => {
    if (userId) {
      fetchGet(`/admin/verification/workers/${userId}/timeline`);
    }
  }, [fetchGet, userId]);

  const timeline = data as WorkerTimeline | null;

  if (loading && !timeline) {
    return (
      <div className="space-y-6">
        <PageHeader title="Worker Timeline" description="Loading..." />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  if (!timeline) {
    return (
      <div className="space-y-6">
        <PageHeader title="Worker Timeline" description="No data found" />
        <Card><p className="text-sm text-neutral-500">No timeline data found for this worker.</p></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Worker: ${timeline.userName || userId}`}
        description="Verification history and timeline"
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Worker Timeline" },
        ]}
        actions={
          <Link href="/owner/verification/submissions">
            <Button size="sm" variant="ghost" className="gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Total</p>
          <p className="text-2xl font-bold text-neutral-900 dark:text-white">{timeline.totalSubmissions}</p>
        </Card>
        <Card>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Approved</p>
          <p className="text-2xl font-bold text-success-600">{timeline.approvedCount}</p>
        </Card>
        <Card>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Rejected</p>
          <p className="text-2xl font-bold text-danger-600">{timeline.rejectedCount}</p>
        </Card>
        <Card>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Flagged</p>
          <p className="text-2xl font-bold text-warning-600">{timeline.flaggedCount}</p>
        </Card>
        <Card>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Avg Confidence</p>
          <p className={cn("text-2xl font-bold", timeline.averageConfidence >= 80 ? "text-success-600" : timeline.averageConfidence >= 50 ? "text-warning-600" : "text-danger-600")}>
            {Math.round(timeline.averageConfidence)}%
          </p>
        </Card>
      </div>

      <Card>
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Submission History</h3>
        <div className="space-y-4">
          {timeline.events?.map((event, i) => (
            <div key={event.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={cn("h-8 w-8 rounded-full flex items-center justify-center",
                  event.status === "APPROVED" ? "bg-success-100 dark:bg-success-900/30" :
                  event.status === "REJECTED" ? "bg-danger-100 dark:bg-danger-900/30" :
                  event.status === "FLAGGED" ? "bg-warning-100 dark:bg-warning-900/30" :
                  "bg-neutral-100 dark:bg-neutral-800"
                )}>
                  {event.status === "APPROVED" ? <CheckCircle className="h-4 w-4 text-success-600" /> :
                   event.status === "REJECTED" ? <XCircle className="h-4 w-4 text-danger-600" /> :
                   event.status === "FLAGGED" ? <AlertTriangle className="h-4 w-4 text-warning-600" /> :
                   <Clock className="h-4 w-4 text-neutral-500" />}
                </div>
                {i < (timeline.events?.length ?? 0) - 1 && <div className="w-px h-full bg-neutral-200 dark:bg-neutral-700 mt-1" />}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[event.status] || "default"} size="sm">{event.status}</Badge>
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">{event.platform}</span>
                  <span className="text-xs text-neutral-400 dark:text-neutral-500">{formatDate(event.createdAt)}</span>
                </div>
                <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-1">{event.campaignTitle || "Unknown campaign"}</p>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-xs text-neutral-500">Confidence: <strong>{event.confidenceScore}%</strong></span>
                  <span className="text-xs text-neutral-500">Risk: <strong>{event.riskScore}%</strong></span>
                  {event.fraudSignals && event.fraudSignals.length > 0 && (
                    <span className="text-xs text-danger-500 font-medium">{event.fraudSignals.length} fraud signal(s)</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function WorkerTimelinePage() {
  return (
    <Suspense fallback={<div className="space-y-6"><SkeletonCard className="h-96" /></div>}>
      <WorkerTimelineContent />
    </Suspense>
  );
}
