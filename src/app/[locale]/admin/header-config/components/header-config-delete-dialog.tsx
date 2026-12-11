"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { HeaderConfigTreeItem } from "../types";

interface HeaderConfigDeleteDialogProps {
  target: HeaderConfigTreeItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function HeaderConfigDeleteDialog({
  target,
  open,
  onOpenChange,
  onConfirm,
}: HeaderConfigDeleteDialogProps) {
  const t = useTranslations("admin.headerConfig");
  return (
    <AdminDeleteDialog
      open={open}
      title={t("deleteTitle")}
      description={
        target
          ? t("deleteConfirm", { name: target.name })
          : ""
      }
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
    />
  );
}
