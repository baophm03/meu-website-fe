"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { Leader } from "./types";

interface LeaderDeleteDialogProps {
  target: Leader | null;
  onTargetChange: (target: Leader | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function LeaderDeleteDialog({
  target,
  onTargetChange,
  onConfirm,
}: LeaderDeleteDialogProps) {
  const t = useTranslations("admin.leaders");
  return (
    <AdminDeleteDialog
      open={!!target}
      title={t("deleteTitle")}
      description={
        target ? (
          t.rich("deleteConfirm", { name: target.name, b: (chunks) => <strong>{chunks}</strong> })
        ) : (
          ""
        )
      }
      onOpenChange={(open) => {
        if (!open) {
          onTargetChange(null);
        }
      }}
      onConfirm={() => void onConfirm()}
    />
  );
}
