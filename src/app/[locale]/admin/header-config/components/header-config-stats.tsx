"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FolderTree } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/admin-stats-grid";

interface HeaderConfigStatsProps {
  total: number;
  root: number;
  nested: number;
}

export function HeaderConfigStats({
  total,
  root,
  nested,
}: HeaderConfigStatsProps) {
  const t = useTranslations("admin.headerConfig");
  return (
    <AdminStatsGrid
      items={[
        {
          label: t("stats.total"),
          value: total,
          icon: <FolderTree className="h-4 w-4 text-[#063e8e]" />,
        },
        {
          label: t("stats.root"),
          value: root,
          icon: <FolderTree className="h-4 w-4 text-[#063e8e]" />,
        },
        {
          label: t("stats.nested"),
          value: nested,
          icon: <FolderTree className="h-4 w-4 text-[#063e8e]" />,
        },
      ]}
    />
  );
}
