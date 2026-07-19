"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { cn, debounce, formatNumber, formatDate } from "@/lib/utils";
import { platformColors, statusVariant } from "@/lib/constants";
import {
  Search,
  Megaphone,
  Users,
} from "lucide-react";

interface Campaign extends Record<string, unknown> {
  id: string;
  name: string;
  customerName: string;
  status: string;
  platform: string;
  taskType: string;
  rewardPerAction: number;
  workersAssigned: number;
  workersNeeded: number;
  createdAt: string;
  budget?: number;
  totalActions?: number;
}

interface CampaignsResponse {
  data: Campaign[];
  meta: { total: number };
}

const statusTabs = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "DRAFT", label: "Draft" },
  { key: "PAUSED", label: "Paused" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default function OwnerCampaignsPage() {
  const { fetchGet, data, loading } = useApi<CampaignsResponse>();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(
    null
  );

  const campaigns = data?.data ?? [];
  const totalCount = data?.meta?.total ?? campaigns.length;

  const fetchCampaigns = useCallback((searchTerm?: string) => {
    const params: Record<string, string> = {};
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (searchTerm) params.search = searchTerm;
    fetchGet("/owner/campaigns", params);
  }, [fetchGet, statusFilter]);

  const fetchCampaignsRef = useRef(fetchCampaigns);
  fetchCampaignsRef.current = fetchCampaigns;

  const debouncedFetch = useCallback(
    debounce((searchTerm: string) => {
      fetchCampaignsRef.current(searchTerm);
    }, 300),
    []
  );

  useEffect(() => {
    fetchCampaigns(search);
  }, [fetchCampaigns]);

  useEffect(() => {
    debouncedFetch(search);
  }, [search, debouncedFetch]);

  const columns = [
    {
      key: "name",
      label: "Campaign",
      render: (item: Campaign) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
            <Megaphone className="h-4 w-4 text-primary-600 dark:text-primary-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
              {item.name}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
              {item.customerName}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "platform",
      label: "Platform",
      render: (item: Campaign) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium",
            platformColors[item.platform] || ""
          )}
        >
          {item.platform}
        </span>
      ),
    },
    {
      key: "taskType",
      label: "Type",
      render: (item: Campaign) => (
        <span className="text-sm text-neutral-700 dark:text-neutral-300 capitalize">
          {item.taskType?.toLowerCase().replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: Campaign) => (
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
      key: "workers",
      label: "Workers",
      render: (item: Campaign) => (
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-neutral-400" />
          <span className="text-sm text-neutral-700 dark:text-neutral-300">
            {item.workersAssigned}/{item.workersNeeded}
          </span>
        </div>
      ),
    },
    {
      key: "rewardPerAction",
      label: "Reward",
      render: (item: Campaign) => (
        <span className="text-sm font-medium text-neutral-900 dark:text-white">
          {formatNumber(item.rewardPerAction)} PT
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (item: Campaign) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
  ];

  if (loading && !data) {
  return (
    <div className="space-y-6">
        <PageHeader title="Campaigns" description="Manage all platform campaigns" />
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
          title="Campaigns"
          description="View and manage all platform campaigns"
          breadcrumbs={[
            { label: "Dashboard", href: "/owner" },
            { label: "Campaigns" },
          ]}
          actions={
            <Badge variant="primary" size="md">
              {formatNumber(totalCount)} campaigns
            </Badge>
          }
        />

        <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          <Tabs
            tabs={statusTabs.map((t) => ({
              key: t.key,
              label: t.label,
            }))}
            activeKey={statusFilter}
            onChange={setStatusFilter}
            style="pill"
          />
          <div className="w-full sm:w-64">
            <Input
              placeholder="Search campaigns..."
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
            data={campaigns}
            loading={loading}
            rowKey={(item) => (item as Campaign).id}
            onRowClick={(item) => setSelectedCampaign(item as Campaign)}
            emptyMessage="No campaigns found"
            emptyIcon={<Megaphone className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
          />
        </Card>

        <Modal
          open={!!selectedCampaign}
          onClose={() => setSelectedCampaign(null)}
          title="Campaign Details"
          size="lg"
        >
          {selectedCampaign && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
                  <Megaphone className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {selectedCampaign.name}
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    by {selectedCampaign.customerName}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Platform
                  </p>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                      platformColors[selectedCampaign.platform] || ""
                    )}
                  >
                    {selectedCampaign.platform}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Status
                  </p>
                  <Badge
                    variant={statusVariant[selectedCampaign.status] || "default"}
                    dot
                  >
                    {selectedCampaign.status}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Task Type
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-white capitalize">
                    {selectedCampaign.taskType?.toLowerCase().replace(/_/g, " ")}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Reward Per Action
                  </p>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatNumber(selectedCampaign.rewardPerAction)} PT
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Workers
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-white">
                    {selectedCampaign.workersAssigned} / {selectedCampaign.workersNeeded}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Created
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-white">
                    {formatDate(selectedCampaign.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Modal>
    </div>
  );
}
