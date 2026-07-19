"use client";

import { AlertTriangle } from "lucide-react";
import { Modal } from "./modal";
import { Button } from "./button";

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
  loading?: boolean;
}

export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}: ConfirmationDialogProps) {
  const iconBg = {
    danger: "bg-danger-50 dark:bg-danger-900/20",
    warning: "bg-warning-50 dark:bg-warning-900/20",
    default: "bg-neutral-100 dark:bg-neutral-800",
  };

  const iconColor = {
    danger: "text-danger-600 dark:text-danger-400",
    warning: "text-warning-600 dark:text-warning-400",
    default: "text-neutral-500 dark:text-neutral-400",
  };

  return (
    <Modal open={open} onClose={onClose} size="sm" showClose={false}>
      <div className="flex flex-col items-center text-center py-2">
        <div className={`p-3 rounded-2xl mb-4 ${iconBg[variant]}`}>
          <AlertTriangle className={`h-6 w-6 ${iconColor[variant]}`} />
        </div>
        <h3 className="text-base font-semibold text-neutral-900 dark:text-white">{title}</h3>
        {description && (
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400 max-w-xs">{description}</p>
        )}
      </div>
      <div className="flex items-center justify-end gap-2 mt-6">
        <Button variant="ghost" size="sm" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant={variant === "danger" ? "danger" : variant === "warning" ? "outline" : "primary"}
          size="sm"
          className={variant === "warning" ? "border-warning-300 text-warning-700 hover:bg-warning-50 dark:border-warning-700 dark:text-warning-300 dark:hover:bg-warning-900/20" : undefined}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
