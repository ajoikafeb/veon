"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Modal } from "@/components/ui/modal";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn, formatDate } from "@/lib/utils";
import { statusVariant } from "@/lib/constants";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Shield,
  AlertTriangle,
  ExternalLink,
  Clock,
  Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";

interface VerificationDetail {
  taskId: string;
  status: string;
  workerId: string;
  workerName: string;
  campaignTitle: string;
  platform: string;
  proofUrl: string;
  confidenceScore: number;
  riskScore: number;
  verificationMode: string;
  checkpoints: Array<{
    checkpoint: string;
    passed: boolean;
    details: string;
    score: number;
  }>;
  fraudSignals: Array<{
    type: string;
    severity: number;
    details: string;
  }>;
  riskFactors: Array<{
    factor: string;
    impact: number;
    description: string;
  }>;
  imageAnalysis: {
    perceptualHash: string;
    similarity: number;
    ocrText: string;
  } | null;
  createdAt: string;
  verifiedAt: string | null;
}

function SubmissionDetailContent() {
  const searchParams = useSearchParams();
  const taskId = searchParams.get("taskId");

  const { fetchGet, data, loading } = useApi<VerificationDetail>();
  const { fetchPost, loading: actionLoading } = useApi<unknown>();

  const [overrideAction, setOverrideAction] = useState<"approve" | "reject" | null>(null);
  const [overrideReason, setOverrideReason] = useState("");

  useEffect(() => {
    if (taskId) {
      fetchGet(`/admin/verification/submissions/${taskId}`);
    }
  }, [fetchGet, taskId]);

  const detail = data as VerificationDetail | null;

  const handleOverride = async () => {
    if (!taskId || !overrideAction) return;
    const endpoint = overrideAction === "approve"
      ? `/admin/verification/override/${taskId}/approve`
      : `/admin/verification/override/${taskId}/reject`;
    try {
      await fetchPost(endpoint, { reason: overrideReason });
      toast({ type: "success", title: "Override applied", message: "Decision has been overridden." });
      setOverrideAction(null);
      setOverrideReason("");
      fetchGet(`/admin/verification/submissions/${taskId}`);
    } catch {
      toast({ type: "error", title: "Failed", message: "Override could not be applied." });
    }
  };

  if (loading && !detail) {
    return (
      <div className="space-y-6">
        <PageHeader title="Submission Detail" description="Loading..." />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="space-y-6">
        <PageHeader title="Submission Detail" description="No data found" />
        <Card><p className="text-sm text-neutral-500">No verification data found for this task.</p></Card>
      </div>
    );
  }

  const passedCheckpoints = detail.checkpoints?.filter((c) => c.passed).length ?? 0;
  const totalCheckpoints = detail.checkpoints?.length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submission Detail"
        description={`Task ${taskId}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Submissions", href: "/owner/verification/submissions" },
          { label: "Detail" },
        ]}
        actions={
          <div className="flex gap-2">
            <Link href="/owner/verification/submissions">
              <Button size="sm" variant="ghost" className="gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</Button>
            </Link>
            <Button size="sm" variant="success" className="gap-1" onClick={() => setOverrideAction("approve")}>
              <CheckCircle className="h-3.5 w-3.5" /> Approve
            </Button>
            <Button size="sm" variant="danger" className="gap-1" onClick={() => setOverrideAction("reject")}>
              <XCircle className="h-3.5 w-3.5" /> Reject
            </Button>
          </div>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Status</p>
          <div className="mt-1"><Badge variant={statusVariant[detail.status] || "default"} dot>{detail.status}</Badge></div>
        </Card>
        <Card>
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Confidence</p>
          <p className={cn("text-2xl font-bold mt-1", (detail.confidenceScore ?? 0) >= 80 ? "text-success-600" : (detail.confidenceScore ?? 0) >= 50 ? "text-warning-600" : "text-danger-600")}>
            {detail.confidenceScore ?? 0}%
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Risk Score</p>
          <p className={cn("text-2xl font-bold mt-1", (detail.riskScore ?? 0) <= 30 ? "text-success-600" : (detail.riskScore ?? 0) <= 60 ? "text-warning-600" : "text-danger-600")}>
            {detail.riskScore ?? 0}%
          </p>
        </Card>
      </div>

      {/* Checkpoints */}
      <Card>
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">
          Verification Checkpoints ({passedCheckpoints}/{totalCheckpoints} passed)
        </h3>
        <div className="space-y-3">
          {detail.checkpoints?.map((cp, i) => (
            <div key={i} className={cn("flex items-center justify-between p-3 rounded-xl", cp.passed ? "bg-success-50 dark:bg-success-900/20" : "bg-danger-50 dark:bg-danger-900/20")}>
              <div className="flex items-center gap-3">
                {cp.passed ? <CheckCircle className="h-4 w-4 text-success-600 dark:text-success-400" /> : <XCircle className="h-4 w-4 text-danger-600 dark:text-danger-400" />}
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">{cp.checkpoint.replace(/_/g, " ")}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">{cp.details}</p>
                </div>
              </div>
              <span className="text-xs font-mono text-neutral-500">{cp.score}%</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Fraud Signals */}
      {detail.fraudSignals && detail.fraudSignals.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-danger-500" /> Fraud Signals Detected
          </h3>
          <div className="space-y-2">
            {detail.fraudSignals.map((fs, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-danger-50 dark:bg-danger-900/20 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-danger-700 dark:text-danger-300">{fs.type.replace(/_/g, " ")}</p>
                  <p className="text-xs text-danger-600 dark:text-danger-400">{fs.details}</p>
                </div>
                <Badge variant="danger" size="sm">Severity {fs.severity}/5</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Risk Factors */}
      {detail.riskFactors && detail.riskFactors.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Risk Factors</h3>
          <div className="space-y-2">
            {detail.riskFactors.map((rf, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-warning-50 dark:bg-warning-900/20 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-warning-700 dark:text-warning-300">{rf.factor.replace(/_/g, " ")}</p>
                  <p className="text-xs text-warning-600 dark:text-warning-400">{rf.description}</p>
                </div>
                <span className="text-xs font-semibold text-warning-700 dark:text-warning-300">+{rf.impact}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Image Analysis */}
      {detail.imageAnalysis && (
        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
            <ImageIcon className="h-4 w-4" /> Image Analysis
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Perceptual Hash</p>
              <p className="text-sm font-mono text-neutral-900 dark:text-white">{detail.imageAnalysis.perceptualHash || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Similarity Score</p>
              <p className="text-sm font-semibold text-neutral-900 dark:text-white">{detail.imageAnalysis.similarity}%</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">OCR Extracted Text</p>
              <p className="text-sm text-neutral-700 dark:text-neutral-300 truncate">{detail.imageAnalysis.ocrText || "None"}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Override Modal */}
      <Modal
        open={!!overrideAction}
        onClose={() => { setOverrideAction(null); setOverrideReason(""); }}
        title={overrideAction === "approve" ? "Manually Approve" : "Manually Reject"}
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setOverrideAction(null); setOverrideReason(""); }}>Cancel</Button>
            <Button variant={overrideAction === "approve" ? "success" : "danger"} size="sm" onClick={handleOverride} loading={actionLoading}>
              Confirm
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            Override the automated decision for this submission?
          </p>
          <Input placeholder="Reason for override..." value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} />
        </div>
      </Modal>
    </div>
  );
}

export default function SubmissionDetailPage() {
  return (
    <Suspense fallback={<div className="space-y-6"><SkeletonCard className="h-96" /></div>}>
      <SubmissionDetailContent />
    </Suspense>
  );
}
