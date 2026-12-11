"use client";

import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalRoles: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalRoles,
  isLoading,
  onPageChange,
}: PaginationProps) {
  const t = useTranslations("admin.roles");
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        {t("pageInfo", {
          from: (currentPage - 1) * 10 + 1,
          to: Math.min(currentPage * 10, totalRoles),
          total: totalRoles,
        })}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1 || isLoading}
          className="rounded-xl border-[#063e8e]/15"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="px-3 text-sm font-medium text-[#163b73]">
          Trang {currentPage} / {Math.ceil(totalRoles / 10)}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= Math.ceil(totalRoles / 10) || isLoading}
          className="rounded-xl border-[#063e8e]/15"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
