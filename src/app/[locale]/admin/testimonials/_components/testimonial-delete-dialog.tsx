"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { Testimonial } from "./types";

interface TestimonialDeleteDialogProps {
  target: Testimonial | null;
  onTargetChange: (target: Testimonial | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function TestimonialDeleteDialog({ target, onTargetChange, onConfirm }: TestimonialDeleteDialogProps) {
  const t = useTranslations("admin.testimonials");
  return (
    <AdminDeleteDialog
      open={!!target}
      title={t("deleteTitle")}
      description={
        target ? (
          t.rich("deleteConfirm", { name: target.author_name, b: (chunks) => <strong>{chunks}</strong> })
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
