"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { platformColors, platforms } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";
import {
  Plus,
  Copy,
  FileText,
  Search,
  Hash,
  Zap,
  BarChart3,
} from "lucide-react";

interface Template {
  id: string;
  name: string;
  platform: string;
  taskType: string;
  description: string;
  rewardPerAction: number;
  isActive: boolean;
  usageCount: number;
  createdAt: string;
}

const taskTypes = [
  "LIKE",
  "COMMENT",
  "SHARE",
  "FOLLOW",
  "SUBSCRIBE",
  "VIEW",
  "POST",
  "STORY",
];

export default function TemplatesPage() {
  const { fetchGet, data: templates, loading } = useApi<Template[]>();
  const { fetchPost } = useApi<Template>();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    platform: "INSTAGRAM",
    taskType: "LIKE",
    description: "",
    rewardPerAction: 10,
  });

  const fetchTemplates = useCallback(() => {
    fetchGet(
      "/customer/templates",
      search ? { search } : undefined
    );
  }, [fetchGet, search]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleCreate = async () => {
    if (!newTemplate.name.trim()) return;
    setCreating(true);
    await fetchPost("/customer/templates", newTemplate);
    setCreating(false);
    setShowCreate(false);
    setNewTemplate({
      name: "",
      platform: "INSTAGRAM",
      taskType: "LIKE",
      description: "",
      rewardPerAction: 10,
    });
    fetchTemplates();
  };

  const handleClone = async (templateId: string) => {
    await fetchPost(`/customer/templates/${templateId}/clone`);
    fetchTemplates();
  };

  const filteredTemplates = templates?.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.platform.toLowerCase().includes(q) ||
      t.taskType.toLowerCase().includes(q)
    );
  }) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Templates"
        description="Reusable campaign templates to speed up creation"
        actions={
          <Button
            onClick={() => setShowCreate(true)}
            icon={<Plus className="h-4 w-4" />}
          >
            Create Template
          </Button>
        }
      />

      <div className="w-full sm:w-80">
        <Input
          placeholder="Search templates..."
          icon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="sm"
        />
      </div>

      {loading && filteredTemplates.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTemplates.map((template) => (
            <Card key={template.id} hover className="flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg shrink-0">
                    <FileText className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                    {template.name}
                  </h3>
                </div>
                <Badge
                  variant={template.isActive ? "success" : "default"}
                  size="sm"
                >
                  {template.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>

              {template.description && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3 line-clamp-2">
                  {template.description}
                </p>
              )}

              <div className="flex flex-wrap gap-1.5 mb-4">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium ${
                    platformColors[template.platform] ?? ""
                  }`}
                >
                  {template.platform}
                </span>
                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-medium bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                  {template.taskType}
                </span>
              </div>

              <div className="mt-auto pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5" />
                    {template.rewardPerAction} PT
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart3 className="h-3.5 w-3.5" />
                    {template.usageCount} uses
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  icon={<Copy className="h-3.5 w-3.5" />}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClone(template.id);
                  }}
                >
                  Clone
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FileText className="h-10 w-10 text-neutral-300 dark:text-neutral-600 stroke-1" />}
          title={search ? "No templates match your search" : "No templates yet"}
          description={
            search
              ? "Try adjusting your search terms."
              : "Create reusable templates to quickly launch campaigns."
          }
          action={
            !search
              ? {
                  label: "Create Template",
                  onClick: () => setShowCreate(true),
                }
              : undefined
          }
        />
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Template"
        description="Define a reusable template for your campaigns."
        size="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowCreate(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              loading={creating}
              disabled={!newTemplate.name.trim()}
            >
              Create Template
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Template Name"
            value={newTemplate.name}
            onChange={(e) =>
              setNewTemplate({ ...newTemplate, name: e.target.value })
            }
            placeholder="e.g., Instagram Like Campaign"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Platform
              </label>
              <select
                value={newTemplate.platform}
                onChange={(e) =>
                  setNewTemplate({
                    ...newTemplate,
                    platform: e.target.value,
                  })
                }
                className="block w-full h-9 px-3 text-sm border bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-neutral-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              >
                {platforms.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Task Type
              </label>
              <select
                value={newTemplate.taskType}
                onChange={(e) =>
                  setNewTemplate({
                    ...newTemplate,
                    taskType: e.target.value,
                  })
                }
                className="block w-full h-9 px-3 text-sm border bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-neutral-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              >
                {taskTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Description"
            value={newTemplate.description}
            onChange={(e) =>
              setNewTemplate({
                ...newTemplate,
                description: e.target.value,
              })
            }
            placeholder="Brief description of this template..."
          />

          <Input
            label="Reward per Action (PT)"
            type="number"
            value={newTemplate.rewardPerAction}
            onChange={(e) =>
              setNewTemplate({
                ...newTemplate,
                rewardPerAction: Number(e.target.value),
              })
            }
            min={1}
          />
        </div>
      </Modal>
    </div>
  );
}
