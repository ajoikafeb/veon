"use client";

import { useEffect, useState, Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { Separator } from "@/components/ui/separator";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Settings,
  Save,
  Shield,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

interface CampaignVerificationSettings {
  campaignId: string;
  verificationMode: string;
  autoApprove: boolean;
  requireScreenshot: boolean;
  requireOcrMatch: boolean;
  requireTimestamp: boolean;
  confidenceThreshold: number;
  riskThreshold: number;
}

function CampaignSettingsContent() {
  const params = useParams();
  const campaignId = params.campaignId as string;

  const { fetchGet, data, loading } = useApi<CampaignVerificationSettings>();
  const { fetchPost, loading: saveLoading } = useApi<unknown>();

  const [settings, setSettings] = useState({
    verificationMode: "AUTOMATED",
    autoApprove: true,
    requireScreenshot: true,
    requireOcrMatch: false,
    requireTimestamp: false,
    confidenceThreshold: 70,
    riskThreshold: 50,
  });

  useEffect(() => {
    if (campaignId) {
      fetchGet(`/admin/verification/submissions`, { campaignId });
    }
  }, [fetchGet, campaignId]);

  useEffect(() => {
    if (data) {
      const d = data as any;
      if (d.verificationMode) {
        setSettings({
          verificationMode: d.verificationMode,
          autoApprove: d.autoApprove ?? true,
          requireScreenshot: d.requireScreenshot ?? true,
          requireOcrMatch: d.requireOcrMatch ?? false,
          requireTimestamp: d.requireTimestamp ?? false,
          confidenceThreshold: d.confidenceThreshold ?? 70,
          riskThreshold: d.riskThreshold ?? 50,
        });
      }
    }
  }, [data]);

  const handleSave = async () => {
    try {
      await fetchPost(`/campaigns/${campaignId}/verification-config`, settings);
      toast({ type: "success", title: "Settings saved", message: "Campaign verification settings updated." });
    } catch {
      toast({ type: "error", title: "Save failed", message: "Could not update settings." });
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Campaign Verification" description="Loading..." />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaign Verification Settings"
        description={`Configure verification for campaign ${campaignId}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Campaign Settings" },
        ]}
        actions={
          <div className="flex gap-2">
            <Link href="/owner/verification">
              <Button size="sm" variant="ghost" className="gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</Button>
            </Link>
            <Button size="sm" variant="primary" className="gap-1" onClick={handleSave} loading={saveLoading}>
              <Save className="h-3.5 w-3.5" /> Save Settings
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary-500" /> Verification Mode
          </h3>
          <div className="space-y-3">
            {["AUTOMATED", "MANUAL", "HYBRID"].map((mode) => (
              <button
                key={mode}
                onClick={() => setSettings({ ...settings, verificationMode: mode })}
                className={cn(
                  "w-full p-3 rounded-xl border text-left transition-colors cursor-pointer",
                  settings.verificationMode === mode
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                    : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600"
                )}
              >
                <div className="flex items-center gap-2">
                  <div className={cn("h-3 w-3 rounded-full", settings.verificationMode === mode ? "bg-primary-500" : "bg-neutral-300 dark:bg-neutral-600")} />
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">{mode}</span>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 ml-5">
                  {mode === "AUTOMATED" && "All submissions verified by AI pipeline automatically"}
                  {mode === "MANUAL" && "All submissions require manual admin review"}
                  {mode === "HYBRID" && "AI pre-screens, edge cases escalated to manual review"}
                </p>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Requirements</h3>
          <div className="space-y-4">
            {[
              { key: "autoApprove", label: "Auto-approve", desc: "Automatically approve high-confidence submissions" },
              { key: "requireScreenshot", label: "Require Screenshot", desc: "Workers must submit a screenshot as proof" },
              { key: "requireOcrMatch", label: "Require OCR Match", desc: "Screenshot text must match expected content" },
              { key: "requireTimestamp", label: "Require Timestamp", desc: "Proof must include a recent timestamp" },
            ].map((item, i) => (
              <div key={item.key}>
                {i > 0 && <Separator className="mb-4" />}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">{item.label}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.desc}</p>
                  </div>
                  <Toggle
                    checked={(settings as any)[item.key]}
                    onChange={(v) => setSettings({ ...settings, [item.key]: v })}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Thresholds</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Confidence Threshold: <span className="text-primary-600">{settings.confidenceThreshold}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.confidenceThreshold}
                onChange={(e) => setSettings({ ...settings, confidenceThreshold: Number(e.target.value) })}
                className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-neutral-400 mt-1">
                <span>0%</span>
                <span>Submissions above this are auto-approved</span>
                <span>100%</span>
              </div>
            </div>
            <Separator />
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Risk Threshold: <span className="text-danger-600">{settings.riskThreshold}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.riskThreshold}
                onChange={(e) => setSettings({ ...settings, riskThreshold: Number(e.target.value) })}
                className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-neutral-400 mt-1">
                <span>0%</span>
                <span>Submissions above this are flagged for review</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Preview</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
              <CheckCircle className="h-4 w-4 text-success-500" />
              <span className="text-sm text-neutral-700 dark:text-neutral-300">Confidence &ge; {settings.confidenceThreshold}% &rarr; Auto-approve</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
              <AlertTriangle className="h-4 w-4 text-warning-500" />
              <span className="text-sm text-neutral-700 dark:text-neutral-300">Risk &ge; {settings.riskThreshold}% &rarr; Flag for review</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
              <Shield className="h-4 w-4 text-primary-500" />
              <span className="text-sm text-neutral-700 dark:text-neutral-300">Mode: {settings.verificationMode}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function CampaignVerificationPage() {
  return (
    <Suspense fallback={<div className="space-y-6"><SkeletonCard className="h-96" /></div>}>
      <CampaignSettingsContent />
    </Suspense>
  );
}
