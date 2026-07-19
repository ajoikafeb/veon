"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn, formatDate } from "@/lib/utils";
import { Search, Plus, Trash2, UserCheck } from "lucide-react";

interface WhitelistItem extends Record<string, unknown> {
  id: string;
  targetType: string;
  targetValue: string;
  reason: string;
  description: string | null;
  expiresAt: string | null;
  createdAt: string;
}

interface WhitelistResponse {
  data: WhitelistItem[];
  meta: { total: number };
}

const targetTypeOptions = ["USER_ID", "WALLET", "SOCIAL_PROFILE"];
const reasonOptions = [
  "TRUSTED_USER", "VERIFIED_ACCOUNT", "MANUAL_APPROVAL", "HIGH_PERFORMER", "PARTNER",
];

export default function WhitelistPage() {
  const { fetchGet, data, loading } = useApi<WhitelistResponse>();
  const { fetchPost, loading: addLoading } = useApi<unknown>();
  const { fetchDelete, loading: removeLoading } = useApi<unknown>();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({ targetType: "USER_ID", targetValue: "", reason: "TRUSTED_USER", description: "" });
  const [removeTarget, setRemoveTarget] = useState<WhitelistItem | null>(null);

  const items = data?.data ?? [];

  const fetchItems = useCallback(() => {
    fetchGet("/admin/verification/whitelist");
  }, [fetchGet]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleAdd = async () => {
    if (!newItem.targetValue) return;
    try {
      await fetchPost("/admin/verification/whitelist", newItem);
      toast({ type: "success", title: "Added to whitelist", message: "Item has been whitelisted." });
      setShowAddModal(false);
      setNewItem({ targetType: "USER_ID", targetValue: "", reason: "TRUSTED_USER", description: "" });
      fetchItems();
    } catch {
      toast({ type: "error", title: "Failed", message: "Could not add to whitelist." });
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    try {
      await fetchDelete(`/admin/verification/whitelist/${removeTarget.targetType}/${encodeURIComponent(removeTarget.targetValue)}`);
      toast({ type: "success", title: "Removed", message: "Item removed from whitelist." });
      setRemoveTarget(null);
      fetchItems();
    } catch {
      toast({ type: "error", title: "Failed", message: "Could not remove item." });
    }
  };

  const columns = [
    {
      key: "targetType",
      label: "Type",
      render: (item: WhitelistItem) => <Badge variant="success" size="sm">{item.targetType}</Badge>,
    },
    {
      key: "targetValue",
      label: "Value",
      render: (item: WhitelistItem) => <span className="text-sm font-mono text-neutral-900 dark:text-white">{item.targetValue}</span>,
    },
    {
      key: "reason",
      label: "Reason",
      render: (item: WhitelistItem) => <span className="text-sm text-neutral-700 dark:text-neutral-300">{item.reason.replace(/_/g, " ")}</span>,
    },
    {
      key: "expiresAt",
      label: "Expires",
      render: (item: WhitelistItem) => <span className="text-sm text-neutral-500 dark:text-neutral-400">{item.expiresAt ? formatDate(item.expiresAt) : "Never"}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: WhitelistItem) => (
        <Button size="xs" variant="danger" className="gap-1" onClick={(e) => { e.stopPropagation(); setRemoveTarget(item); }}>
          <Trash2 className="h-3 w-3" /> Remove
        </Button>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Whitelist" description="Manage trusted accounts and IPs" />
        <SkeletonCard className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Whitelist"
        description="Manage trusted accounts and IPs"
        breadcrumbs={[
          { label: "Dashboard", href: "/owner" },
          { label: "Verification", href: "/owner/verification" },
          { label: "Whitelist" },
        ]}
        actions={
          <Button size="sm" variant="success" className="gap-1" onClick={() => setShowAddModal(true)}>
            <Plus className="h-3.5 w-3.5" /> Add to Whitelist
          </Button>
        }
      />

      <Card padding="none">
        <DataTable
          columns={columns}
          data={items}
          loading={loading}
          rowKey={(item) => (item as WhitelistItem).id}
          emptyMessage="No whitelisted items"
          emptyIcon={<UserCheck className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
        />
      </Card>

      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add to Whitelist"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button variant="success" size="sm" onClick={handleAdd} loading={addLoading}>Add to Whitelist</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Target Type</label>
            <select value={newItem.targetType} onChange={(e) => setNewItem({ ...newItem, targetType: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
              {targetTypeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Value</label>
            <Input placeholder="e.g. user ID or wallet address" value={newItem.targetValue} onChange={(e) => setNewItem({ ...newItem, targetValue: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Reason</label>
            <select value={newItem.reason} onChange={(e) => setNewItem({ ...newItem, reason: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
              {reasonOptions.map((r) => <option key={r} value={r}>{r.replace(/_/g, " ")}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Description (optional)</label>
            <Input placeholder="Notes..." value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        title="Remove from Whitelist"
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setRemoveTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleRemove} loading={removeLoading}>Remove</Button>
          </div>
        }
      >
        {removeTarget && (
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            Remove <strong>{removeTarget.targetValue}</strong> ({removeTarget.targetType}) from the whitelist?
          </p>
        )}
      </Modal>
    </div>
  );
}
