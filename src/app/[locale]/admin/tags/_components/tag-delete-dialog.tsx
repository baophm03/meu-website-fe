"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { CmsTagItem } from "./types";

interface TagDeleteDialogProps {
  target: CmsTagItem | null;
  onTargetChange: (target: CmsTagItem | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function TagDeleteDialog({
  target,
  onTargetChange,
  onConfirm,
}: TagDeleteDialogProps) {
  const t = useTranslations("admin.tags");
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
