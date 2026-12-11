"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { Banner } from "./types";

interface BannerDeleteDialogProps {
  target: Banner | null;
  onTargetChange: (target: Banner | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function BannerDeleteDialog({ target, onTargetChange, onConfirm }: BannerDeleteDialogProps) {
  const t = useTranslations("admin.website.banner");
  return (
    <AdminDeleteDialog
      open={!!target}
      title={t("deleteTitle")}
      description={
        target ? (
          t.rich("deleteConfirm", {
            title: target.title ?? t("untitled"),
            b: (chunks) => <strong>{chunks}</strong>,
          })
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
