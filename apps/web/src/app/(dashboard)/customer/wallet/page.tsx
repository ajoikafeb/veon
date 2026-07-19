"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/ui/stats-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { formatNumber, formatDate } from "@/lib/utils";
import {
  Wallet,
  Lock,
  TrendingUp,
  CreditCard,
  ArrowDownToLine,
  ArrowUpRight,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  Plus,
  History,
} from "lucide-react";

interface WalletData {
  availablePoint: number;
  lockedPoint: number;
  pendingWithdraw: number;
  lifetimeEarned: number;
}

interface Transaction extends Record<string, unknown> {
  id: string;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
  status: string;
}

const txTypeVariant: Record<
  string,
  "success" | "danger" | "warning" | "info" | "default"
> = {
  DEPOSIT: "success",
  CAMPAIGN_SPENT: "danger",
  CAMPAIGN_REFUND: "info",
  WITHDRAWAL: "warning",
  REWARD: "success",
  FEE: "danger",
};

const txStatusVariant: Record<
  string,
  "success" | "danger" | "warning" | "info" | "default"
> = {
  COMPLETED: "success",
  PENDING: "warning",
  FAILED: "danger",
  CANCELLED: "danger",
};

export default function CustomerWalletPage() {
  const { fetchGet, data: wallet, loading } = useApi<WalletData>();
  const { fetchGet: fetchTx, data: transactions } = useApi<Transaction[]>();
  const { fetchPost } = useApi<unknown>();
  const [depositAmount, setDepositAmount] = useState("");
  const [depositing, setDepositing] = useState(false);

  const fetchData = useCallback(() => {
    fetchGet("/wallet");
    fetchGet("/wallet/transactions");
  }, [fetchGet]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeposit = async () => {
    const amount = Number(depositAmount);
    if (!amount || amount <= 0) return;
    setDepositing(true);
    await fetchPost("/wallet/deposit", { amount });
    setDepositing(false);
    setDepositAmount("");
    fetchData();
  };

  const txColumns = [
    {
      key: "type",
      label: "Type",
      render: (item: Transaction) => (
        <Badge variant={txTypeVariant[item.type] ?? "default"} size="sm">
          {item.type.replace(/_/g, " ")}
        </Badge>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (item: Transaction) => (
        <span className="text-sm text-neutral-700 dark:text-neutral-300">
          {item.description || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (item: Transaction) => (
        <span
          className={`text-sm font-medium ${
            item.type === "DEPOSIT" || item.type === "CAMPAIGN_REFUND" || item.type === "REWARD"
              ? "text-success-600 dark:text-success-400"
              : "text-danger-600 dark:text-danger-400"
          }`}
        >
          {item.type === "DEPOSIT" || item.type === "CAMPAIGN_REFUND" || item.type === "REWARD"
            ? "+"
            : "-"}
          {formatNumber(item.amount)} PT
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: Transaction) => (
        <Badge variant={txStatusVariant[item.status] ?? "default"} size="sm" dot>
          {item.status}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (item: Transaction) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wallet"
        description="Manage your balance and transaction history"
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            label="Available Balance"
            value={formatNumber(wallet?.availablePoint ?? 0)}
            prefix="PT "
            icon={<Wallet className="h-5 w-5" />}
            description="Ready to spend on campaigns"
          />
          <StatsCard
            label="Locked Points"
            value={formatNumber(wallet?.lockedPoint ?? 0)}
            prefix="PT "
            icon={<Lock className="h-5 w-5" />}
            description="In active campaigns"
          />
          <StatsCard
            label="Lifetime Earned"
            value={formatNumber(wallet?.lifetimeEarned ?? 0)}
            prefix="PT "
            icon={<TrendingUp className="h-5 w-5" />}
            description="Total points earned"
          />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card
            header={
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                Deposit Points
              </h2>
            }
          >
            <div className="space-y-4">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Add points to your wallet to fund campaigns.
              </p>
              <Input
                label="Amount (PT)"
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="Enter amount"
                icon={<DollarSign className="h-4 w-4" />}
                min={1}
              />
              <Button
                onClick={handleDeposit}
                loading={depositing}
                disabled={!depositAmount || Number(depositAmount) <= 0}
                icon={<Plus className="h-4 w-4" />}
                className="w-full"
              >
                Deposit
              </Button>
              <div className="flex items-center gap-2 text-xs text-neutral-400 dark:text-neutral-500">
                <CreditCard className="h-3.5 w-3.5" />
                <span>Secure payment processing</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card
            padding="none"
            header={
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Transaction History
                </h2>
              </div>
            }
          >
            <DataTable<Transaction>
              columns={txColumns}
              data={transactions ?? []}
              loading={!transactions && loading}
              emptyMessage="No transactions yet"
              emptyIcon={<History className="h-10 w-10 text-neutral-300 dark:text-neutral-600 stroke-1" />}
              rowKey={(item) => item.id}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
