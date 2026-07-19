"use client";

import { useEffect, useState } from "react";
import { StatsCard } from "@/components/ui/stats-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DataTable } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/components/ui/toast";
import { cn, formatNumber, formatDate } from "@/lib/utils";
import {
  Wallet,
  Lock,
  Clock,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpRight,
  ArrowDownLeft,
  Info,
  Inbox,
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

const typeIcon: Record<string, typeof ArrowUpRight> = {
  EARNED: ArrowUpRight,
  WITHDRAWAL: ArrowDownToLine,
  BONUS: TrendingUp,
  PENALTY: ArrowDownLeft,
};

const typeColor: Record<string, string> = {
  EARNED: "text-success-600 dark:text-success-400",
  WITHDRAWAL: "text-danger-600 dark:text-danger-400",
  BONUS: "text-primary-600 dark:text-primary-400",
  PENALTY: "text-warning-600 dark:text-warning-400",
};

const typeBg: Record<string, string> = {
  EARNED: "bg-success-50 dark:bg-success-900/20",
  WITHDRAWAL: "bg-danger-50 dark:bg-danger-900/20",
  BONUS: "bg-primary-50 dark:bg-primary-900/20",
  PENALTY: "bg-warning-50 dark:bg-warning-900/20",
};

const statusVariant: Record<string, "success" | "warning" | "danger" | "info" | "default"> = {
  COMPLETED: "success",
  PENDING: "warning",
  FAILED: "danger",
  PROCESSING: "info",
};

export default function WorkerWalletPage() {
  const { fetchGet, data: wallet, loading: walletLoading } = useApi<WalletData>();
  const { fetchGet: fetchTx, data: txResponse, loading: txLoading } = useApi<{ data: Transaction[] }>();
  const { fetchPost, loading: withdrawing } = useApi<unknown>();
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [walletAddress, setWalletAddress] = useState("");

  useEffect(() => {
    fetchGet("/wallet");
    fetchTx("/wallet/transactions");
  }, [fetchGet, fetchTx]);

  const handleWithdraw = async () => {
    if (!withdrawAmount || !walletAddress) return;
    const amount = Number(withdrawAmount);
    if (amount <= 0 || amount > (wallet?.availablePoint ?? 0)) {
      toast({ title: "Invalid amount", message: "Amount exceeds available balance", type: "error" });
      return;
    }
    const result = await fetchPost("/withdraw", { amount, walletAddress });
    if (result !== null) {
      toast({ title: "Withdrawal submitted", message: `${formatNumber(amount)} PT withdrawal is being processed`, type: "success" });
      setShowWithdraw(false);
      setWithdrawAmount("");
      setWalletAddress("");
      fetchGet("/wallet");
      fetchTx("/wallet/transactions");
    } else {
      toast({ title: "Withdrawal failed", type: "error" });
    }
  };

  const transactions = txResponse?.data || [];

  const columns = [
    {
      key: "type",
      label: "Type",
      render: (item: Transaction) => {
        const Icon = typeIcon[item.type] || ArrowUpRight;
        return (
          <div className="flex items-center gap-2">
            <div className={cn("p-1 rounded-md", typeBg[item.type] || "bg-neutral-100 dark:bg-neutral-800")}>
              <Icon className={cn("h-3.5 w-3.5", typeColor[item.type] || "text-neutral-500")} />
            </div>
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              {item.type}
            </span>
          </div>
        );
      },
    },
    {
      key: "amount",
      label: "Amount",
      render: (item: Transaction) => {
        const isPositive = item.type === "EARNED" || item.type === "BONUS";
        return (
          <span className={cn(
            "text-sm font-semibold",
            isPositive
              ? "text-success-600 dark:text-success-400"
              : "text-danger-600 dark:text-danger-400"
          )}>
            {isPositive ? "+" : "-"}{formatNumber(item.amount)} PT
          </span>
        );
      },
    },
    {
      key: "description",
      label: "Description",
      render: (item: Transaction) => (
        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          {item.description}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: Transaction) => (
        <Badge variant={statusVariant[item.status] || "default"} size="sm">
          {item.status}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      render: (item: Transaction) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
  ];

  const available = wallet?.availablePoint ?? 0;
  const canWithdraw = available > 0 && !withdrawing;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Wallet
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Manage your earnings and withdrawals
          </p>
        </div>
        <Button
          onClick={() => setShowWithdraw(true)}
          disabled={!canWithdraw}
          icon={<ArrowDownToLine className="h-4 w-4" />}
        >
          Withdraw
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {walletLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatsCard
              label="Available Balance"
              value={formatNumber(available)}
              suffix="PT"
              icon={<Wallet className="h-5 w-5" />}
              description="Ready to withdraw"
            />
            <StatsCard
              label="Locked"
              value={formatNumber(wallet?.lockedPoint ?? 0)}
              suffix="PT"
              icon={<Lock className="h-5 w-5" />}
              description="Pending task completion"
            />
            <StatsCard
              label="Pending Withdraw"
              value={formatNumber(wallet?.pendingWithdraw ?? 0)}
              suffix="PT"
              icon={<Clock className="h-5 w-5" />}
              description="Processing withdrawals"
            />
            <StatsCard
              label="Lifetime Earned"
              value={formatNumber(wallet?.lifetimeEarned ?? 0)}
              suffix="PT"
              icon={<TrendingUp className="h-5 w-5" />}
              description="All-time earnings"
            />
          </>
        )}
      </div>

      <Card
        header={
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Transaction History
            </h2>
            {transactions.length > 0 && (
              <span className="text-2xs text-neutral-500 dark:text-neutral-400 font-medium">
                {transactions.length} transactions
              </span>
            )}
          </div>
        }
      >
        <DataTable<Transaction>
          columns={columns}
          data={transactions}
          loading={txLoading}
          emptyMessage="No transactions yet"
          emptyIcon={<Wallet className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />}
          rowKey={(item) => item.id}
        />
      </Card>

      <Modal
        open={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        title="Withdraw Points"
        description="Convert your earned points to cryptocurrency"
        footer={
          <div className="flex gap-3">
            <Button
              onClick={handleWithdraw}
              loading={withdrawing}
              disabled={!withdrawAmount || !walletAddress || Number(withdrawAmount) > available}
              className="flex-1"
            >
              Withdraw
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowWithdraw(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
                Available Balance
              </p>
              <p className="text-xl font-bold text-neutral-900 dark:text-white mt-0.5">
                {formatNumber(available)} PT
              </p>
            </div>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setWithdrawAmount(String(available))}
            >
              Max
            </Button>
          </div>

          <Input
            label="Amount (PT)"
            type="number"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            placeholder="0"
            min={1}
            max={available}
            error={withdrawAmount && Number(withdrawAmount) > available ? "Amount exceeds available balance" : undefined}
          />

          <Input
            label="Wallet Address"
            value={walletAddress}
            onChange={(e) => setWalletAddress(e.target.value)}
            placeholder="0x..."
          />

          <div className="flex items-start gap-2 bg-primary-50 dark:bg-primary-900/10 rounded-lg p-3">
            <Info className="h-4 w-4 text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" />
            <p className="text-xs text-primary-700 dark:text-primary-300">
              Withdrawals are processed within 24-48 hours. A small network fee may apply.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
