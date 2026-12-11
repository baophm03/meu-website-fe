"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { Job } from "./types";

interface JobDeleteDialogProps {
  target: Job | null;
  onTargetChange: (target: Job | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function JobDeleteDialog({
  target,
  onTargetChange,
  onConfirm,
}: JobDeleteDialogProps) {
  const t = useTranslations("admin.jobs");
  return (
    <AdminDeleteDialog
      open={!!target}
      title={t("deleteTitle")}
      description={
        target ? (
          t.rich("deleteConfirm", { name: target.title, b: (chunks) => <strong>{chunks}</strong> })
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
