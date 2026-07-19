"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn, debounce, formatNumber, formatDate } from "@/lib/utils";
import {
  Search,
  UserCheck,
  Users,
  Ban,
} from "lucide-react";

interface User extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  role: string;
  tier: string | null;
  status: string;
  createdAt: string;
  wallet: { availablePoint: number };
}

interface UsersResponse {
  data: User[];
  meta: { total: number };
}

const roleVariant: Record<string, "primary" | "success" | "warning" | "default"> = {
  CUSTOMER: "primary",
  WORKER: "success",
  OWNER: "warning",
};

const roleLabel: Record<string, string> = {
  CUSTOMER: "Customer",
  WORKER: "Worker",
  OWNER: "Owner",
};

export default function OwnerUsersPage() {
  const { fetchGet, data, loading } = useApi<UsersResponse>();
  const { fetchPatch, loading: patchLoading } = useApi<unknown>();

  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [banTarget, setBanTarget] = useState<User | null>(null);
  const [banLoading, setBanLoading] = useState(false);

  const users = data?.data ?? [];
  const totalCount = data?.meta?.total ?? users.length;

  const fetchUsers = useCallback((searchTerm?: string) => {
    const params: Record<string, string> = {};
    if (roleFilter !== "ALL") params.role = roleFilter;
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (searchTerm) params.search = searchTerm;
    fetchGet("/owner/users", params);
  }, [fetchGet, roleFilter, statusFilter]);

  const fetchUsersRef = useRef(fetchUsers);
  fetchUsersRef.current = fetchUsers;

  const debouncedFetch = useCallback(
    debounce((searchTerm: string) => {
      fetchUsersRef.current(searchTerm);
    }, 300),
    []
  );

  useEffect(() => {
    fetchUsers(search);
  }, [fetchUsers]);

  useEffect(() => {
    debouncedFetch(search);
  }, [search, debouncedFetch]);

  const handleBan = async () => {
    if (!banTarget) return;
    setBanLoading(true);
    try {
      const isBanned = banTarget.status === "BANNED";
      await fetchPatch(
        `/owner/users/${banTarget.id}/${isBanned ? "unban" : "ban"}`
      );
      toast({
        type: "success",
        title: isBanned ? "User unbanned" : "User banned",
        message: `${banTarget.name} has been ${isBanned ? "unbanned" : "banned"}.`,
      });
      setBanTarget(null);
      fetchGet("/owner/users", {
        ...(roleFilter !== "ALL" && { role: roleFilter }),
        ...(statusFilter !== "ALL" && { status: statusFilter }),
        ...(search && { search }),
      });
    } catch {
      toast({
        type: "error",
        title: "Action failed",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setBanLoading(false);
    }
  };

  const columns = [
    {
      key: "name",
      label: "User",
      render: (item: User) => (
        <div className="flex items-center gap-3">
          <Avatar name={item.name} src={null} size="sm" />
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
      key: "role",
      label: "Role",
      render: (item: User) => (
        <Badge variant={roleVariant[item.role] || "default"} size="sm">
          {roleLabel[item.role] || item.role}
        </Badge>
      ),
    },
    {
      key: "tier",
      label: "Tier",
      render: (item: User) =>
        item.tier ? (
          <Badge variant="info" size="sm">
            {item.tier}
          </Badge>
        ) : (
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            —
          </span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: User) => {
        const isBanned = item.status === "BANNED";
        return (
          <Badge variant={isBanned ? "danger" : "success"} size="sm" dot>
            {isBanned ? "Banned" : "Active"}
          </Badge>
        );
      },
    },
    {
      key: "wallet",
      label: "Balance",
      render: (item: User) => (
        <span className="text-sm text-neutral-900 dark:text-white font-medium">
          {formatNumber(item.wallet?.availablePoint ?? 0)} PT
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (item: User) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: User) => (
        <div className="flex items-center gap-1">
          <Button
            size="xs"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedUser(item);
            }}
          >
            View
          </Button>
          <Button
            size="xs"
            variant={item.status === "BANNED" ? "ghost" : "danger"}
            onClick={(e) => {
              e.stopPropagation();
              setBanTarget(item);
            }}
            className="gap-1"
          >
            {item.status === "BANNED" ? (
              <>
                <UserCheck className="h-3 w-3" />
                Unban
              </>
            ) : (
              <>
                <Ban className="h-3 w-3" />
                Ban
              </>
            )}
          </Button>
        </div>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Users" description="Manage platform users" />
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
          title="Users"
          description="Manage platform users"
          breadcrumbs={[
            { label: "Dashboard", href: "/owner" },
            { label: "Users" },
          ]}
          actions={
            <Badge variant="primary" size="md">
              {formatNumber(totalCount)} users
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
              {["ALL", "CUSTOMER", "WORKER", "OWNER"].map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer",
                    roleFilter === role
                      ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300"
                      : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                  )}
                >
                  {role === "ALL" ? "All Roles" : roleLabel[role] || role}
                </button>
              ))}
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
            data={users}
            loading={loading}
            rowKey={(item) => (item as User).id}
            onRowClick={(item) => setSelectedUser(item as User)}
            emptyMessage="No users found"
            emptyIcon={<Users className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
          />
        </Card>

        <Modal
          open={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title="User Details"
          size="md"
        >
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar name={selectedUser.name} size="lg" />
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {selectedUser.name}
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    {selectedUser.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Role
                  </p>
                  <Badge
                    variant={roleVariant[selectedUser.role] || "default"}
                  >
                    {roleLabel[selectedUser.role] || selectedUser.role}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Tier
                  </p>
                  <Badge variant="info">
                    {selectedUser.tier || "Unverified"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Status
                  </p>
                  <Badge
                    variant={
                      selectedUser.status === "BANNED" ? "danger" : "success"
                    }
                    dot
                  >
                    {selectedUser.status === "BANNED" ? "Banned" : "Active"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Wallet Balance
                  </p>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatNumber(selectedUser.wallet?.availablePoint ?? 0)} PT
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Joined
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-white">
                    {formatDate(selectedUser.createdAt)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    User ID
                  </p>
                  <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                    {selectedUser.id}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Modal>

        <ConfirmationDialog
          open={!!banTarget}
          onClose={() => setBanTarget(null)}
          onConfirm={handleBan}
          title={
            banTarget?.status === "BANNED"
              ? `Unban ${banTarget?.name}?`
              : `Ban ${banTarget?.name}?`
          }
          description={
            banTarget?.status === "BANNED"
              ? "This user will regain full access to the platform."
              : "This user will be restricted from accessing the platform. You can unban them later."
          }
          confirmLabel={
            banTarget?.status === "BANNED" ? "Unban User" : "Ban User"
          }
          variant={banTarget?.status === "BANNED" ? "warning" : "danger"}
          loading={banLoading}
        />
      </div>
  );
}
