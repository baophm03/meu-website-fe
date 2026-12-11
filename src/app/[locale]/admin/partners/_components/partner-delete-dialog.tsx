"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { Partner } from "./types";

interface PartnerDeleteDialogProps {
  target: Partner | null;
  onTargetChange: (target: Partner | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function PartnerDeleteDialog({
  target,
  onTargetChange,
  onConfirm,
}: PartnerDeleteDialogProps) {
  const t = useTranslations("admin.partners");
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
