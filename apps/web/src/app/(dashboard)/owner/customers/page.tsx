"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { Avatar } from "@/components/ui/avatar";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { cn, debounce, formatNumber, formatDate } from "@/lib/utils";
import {
  Search,
  Users,
  Megaphone,
  DollarSign,
  Wallet,
} from "lucide-react";

interface Customer extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  status: string;
  totalCampaigns: number;
  totalSpent: number;
  wallet: { availablePoint: number };
  createdAt: string;
  avatar?: string | null;
}

interface CustomersResponse {
  data: Customer[];
  meta: { total: number };
}

export default function OwnerCustomersPage() {
  const { fetchGet, data, loading } = useApi<CustomersResponse>();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );

  const customers = data?.data ?? [];
  const totalCount = data?.meta?.total ?? customers.length;

  const fetchCustomers = useCallback((searchTerm?: string) => {
    const params: Record<string, string> = {};
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (searchTerm) params.search = searchTerm;
    fetchGet("/owner/users", { ...params, role: "CUSTOMER" });
  }, [fetchGet, statusFilter]);

  const fetchCustomersRef = useRef(fetchCustomers);
  fetchCustomersRef.current = fetchCustomers;

  const debouncedFetch = useCallback(
    debounce((searchTerm: string) => {
      fetchCustomersRef.current(searchTerm);
    }, 300),
    []
  );

  useEffect(() => {
    fetchCustomers(search);
  }, [fetchCustomers]);

  useEffect(() => {
    debouncedFetch(search);
  }, [search, debouncedFetch]);

  const columns = [
    {
      key: "name",
      label: "Customer",
      render: (item: Customer) => (
        <div className="flex items-center gap-3">
          <Avatar name={item.name} src={item.avatar} size="sm" />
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
      key: "status",
      label: "Status",
      render: (item: Customer) => (
        <Badge
          variant={item.status === "BANNED" ? "danger" : "success"}
          size="sm"
          dot
        >
          {item.status === "BANNED" ? "Banned" : "Active"}
        </Badge>
      ),
    },
    {
      key: "totalCampaigns",
      label: "Campaigns",
      render: (item: Customer) => (
        <div className="flex items-center gap-1.5">
          <Megaphone className="h-3.5 w-3.5 text-neutral-400" />
          <span className="text-sm font-medium text-neutral-900 dark:text-white">
            {item.totalCampaigns ?? 0}
          </span>
        </div>
      ),
    },
    {
      key: "totalSpent",
      label: "Total Spent",
      render: (item: Customer) => (
        <span className="text-sm font-medium text-neutral-900 dark:text-white">
          {formatNumber(item.totalSpent ?? 0)} PT
        </span>
      ),
    },
    {
      key: "wallet",
      label: "Balance",
      render: (item: Customer) => (
        <span className="text-sm text-neutral-700 dark:text-neutral-300">
          {formatNumber(item.wallet?.availablePoint ?? 0)} PT
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (item: Customer) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Customers" description="View platform customers" />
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
          title="Customers"
          description="View platform customers"
          breadcrumbs={[
            { label: "Dashboard", href: "/owner" },
            { label: "Customers" },
          ]}
          actions={
            <Badge variant="primary" size="md">
              {formatNumber(totalCount)} customers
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
                    ? "All"
                    : status.charAt(0) + status.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card padding="none">
          <DataTable
            columns={columns}
            data={customers}
            loading={loading}
            rowKey={(item) => (item as Customer).id}
            onRowClick={(item) =>
              setSelectedCustomer(item as Customer)
            }
            emptyMessage="No customers found"
            emptyIcon={
              <Users className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />
            }
          />
        </Card>

        <Modal
          open={!!selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          title="Customer Details"
          size="md"
        >
          {selectedCustomer && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar
                  name={selectedCustomer.name}
                  src={selectedCustomer.avatar}
                  size="lg"
                />
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {selectedCustomer.name}
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Status
                  </p>
                  <Badge
                    variant={
                      selectedCustomer.status === "BANNED"
                        ? "danger"
                        : "success"
                    }
                    dot
                  >
                    {selectedCustomer.status === "BANNED"
                      ? "Banned"
                      : "Active"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Total Campaigns
                  </p>
                  <div className="flex items-center gap-1.5">
                    <Megaphone className="h-4 w-4 text-primary-500" />
                    <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                      {selectedCustomer.totalCampaigns ?? 0}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Total Spent
                  </p>
                  <div className="flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4 text-success-500" />
                    <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                      {formatNumber(selectedCustomer.totalSpent ?? 0)} PT
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Wallet Balance
                  </p>
                  <div className="flex items-center gap-1.5">
                    <Wallet className="h-4 w-4 text-warning-500" />
                    <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                      {formatNumber(
                        selectedCustomer.wallet?.availablePoint ?? 0
                      )}{" "}
                      PT
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    Joined
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-white">
                    {formatDate(selectedCustomer.createdAt)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    User ID
                  </p>
                  <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                    {selectedCustomer.id}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
  );
}
