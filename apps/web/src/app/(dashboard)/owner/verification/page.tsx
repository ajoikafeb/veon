"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/ui/stats-card";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";
import {
  ShieldCheck,
  AlertTriangle,
  Ban,
  UserCheck,
  Eye,
  FileSearch,
  Image,
  Settings,
  TrendingUp,
  Clock,
} from "lucide-react";

interface VerificationStats {
  totalSubmissions: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  flaggedFraud: number;
  blacklistCount: number;
  whitelistCount: number;
}

export default function VerificationDashboardPage() {
  const { fetchGet, data, loading } = useApi<VerificationStats>();

  useEffect(() => {
    fetchGet("/admin/verification/submissions", { limit: 1 });
  }, [fetchGet]);

  const stats: VerificationStats = data
    ? {
        totalSubmissions: (data as any).meta?.total ?? 0,
        pendingReview: (data as any).meta?.pending ?? 0,
        approved: (data as any).meta?.approved ?? 0,
        rejected: (data as any).meta?.rejected ?? 0,
        flaggedFraud: (data as any).meta?.flagged ?? 0,
        blacklistCount: 0,
        whitelistCount: 0,
      }
    : {
        totalSubmissions: 0,
        pendingReview: 0,
        approved: 0,
        rejected: 0,
        flaggedFraud: 0,
        blacklistCount: 0,
        whitelistCount: 0,
      };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Verification Engine" description="Smart fraud detection and submission verification" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  const quickLinks = [
    { label: "Submissions", href: "/owner/verification/submissions", icon: FileSearch, color: "text-primary-600 dark:text-primary-400" },
    { label: "Fraud Signals", href: "/owner/verification/fraud", icon: AlertTriangle, color: "text-danger-600 dark:text-danger-400" },
    { label: "Blacklist", href: "/owner/verification/blacklist", icon: Ban, color: "text-warning-600 dark:text-warning-400" },
    { label: "Whitelist", href: "/owner/verification/whitelist", icon: UserCheck, color: "text-success-600 dark:text-success-400" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verification Engine"
        description="Smart fraud detection and submission verification"
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification" },
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Submissions"
          value={formatNumber(stats.totalSubmissions)}
          icon={<Eye className="h-5 w-5" />}
        />
        <StatsCard
          label="Pending Review"
          value={formatNumber(stats.pendingReview)}
          icon={<Clock className="h-5 w-5" />}
          description={stats.pendingReview > 0 ? "needs attention" : undefined}
        />
        <StatsCard
          label="Approved"
          value={formatNumber(stats.approved)}
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatsCard
          label="Flagged as Fraud"
          value={formatNumber(stats.flaggedFraud)}
          icon={<AlertTriangle className="h-5 w-5" />}
          description={stats.flaggedFraud > 0 ? "review needed" : undefined}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 transition-colors", link.color)}>
                  <link.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">{link.label}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Manage →</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Card padding="sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Quick Actions</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Common verification tasks</p>
          </div>
          <div className="flex gap-2">
            <Link href="/owner/verification/submissions">
              <Button size="sm" variant="primary" className="gap-1">
                <FileSearch className="h-3.5 w-3.5" />
                View Submissions
              </Button>
            </Link>
            <Link href="/owner/verification/fraud">
              <Button size="sm" variant="danger" className="gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                Fraud Signals
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
