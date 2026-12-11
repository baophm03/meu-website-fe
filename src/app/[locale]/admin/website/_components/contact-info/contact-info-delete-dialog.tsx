"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { ContactInfo } from "./types";

interface ContactInfoDeleteDialogProps {
  target: ContactInfo | null;
  onTargetChange: (target: ContactInfo | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function ContactInfoDeleteDialog({
  target,
  onTargetChange,
  onConfirm,
}: ContactInfoDeleteDialogProps) {
  const t = useTranslations("admin.website.contactInfo");
  return (
    <AdminDeleteDialog
      open={!!target}
      title={t("deleteTitle")}
      description={
        target ? (
          t.rich("deleteConfirm", {
            key: target.key,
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
