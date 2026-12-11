"use client";

import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { Testimonial } from "./types";

interface TestimonialDeleteDialogProps {
  target: Testimonial | null;
  onTargetChange: (target: Testimonial | null) => void;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function TestimonialDeleteDialog({ target, onTargetChange, onConfirm }: TestimonialDeleteDialogProps) {
  return (
    <AdminDeleteDialog
      open={!!target}
      title="Xóa đánh giá"
      description={
        target ? (
          <>
            Bạn có chắc chắn muốn xóa đánh giá của <strong>{target.author_name}</strong>?
          </>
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
