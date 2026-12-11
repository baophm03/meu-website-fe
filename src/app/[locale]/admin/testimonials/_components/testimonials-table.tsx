"use client";

import { MessageSquareQuote, PencilLine, Plus, Star, Trash2 } from "lucide-react";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/pagination";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { resolveCmsFileUrl } from "@/utils/file";

import type { Testimonial } from "./types";
import { initialsOf } from "./utils";

interface TestimonialsTableProps {
  search: string;
  onSearchChange: (value: string) => void;
  isReady: boolean;
  onActionClick: () => void;
  items: Testimonial[];
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onEdit: (item: Testimonial) => void;
  onDelete: (item: Testimonial) => void;
}

export function TestimonialsTable({
  search,
  onSearchChange,
  isReady,
  onActionClick,
  items,
  total,
  page,
  totalPages,
  onPageChange,
  onEdit,
  onDelete,
}: TestimonialsTableProps) {
  const t = useTranslations("admin.testimonials");
  const tCommon = useTranslations("admin.common");
  return (
    <AdminTableLayout
      contentClassName=""
      searchValue={search}
      searchPlaceholder={t("searchPlaceholder")}
      actionLabel={t("add")}
      actionIcon={<Plus className="mr-2 h-4 w-4" />}
      actionDisabled={!isReady}
      actionMeta={
        <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
          {t("total", { count: total })}
        </div>
      }
      onSearchChange={onSearchChange}
      onActionClick={onActionClick}
    >
      <div className="space-y-6">
        {!isReady ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-64 w-full rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#063e8e]/20 bg-white px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf2ff]">
              <MessageSquareQuote className="h-6 w-6 text-[#063e8e]" />
            </div>
            <p className="text-sm font-semibold text-[#163b73]">{t("empty")}</p>
            <p className="text-sm text-gray-700">{t("emptyHint")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-[#063e8e]/10 bg-white p-5 shadow-sm transition hover:border-[#063e8e]/25 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-0.5 text-amber-400" aria-label={`${item.rating} sao`}>
                    {Array.from({ length: 5 }, (_, star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className={star < item.rating ? "h-4 w-4 fill-current" : "h-4 w-4 text-slate-200"}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {!item.is_active ? (
                      <Badge className="border border-red-200 bg-red-50 text-red-600 hover:bg-red-50">{t("hidden")}</Badge>
                    ) : null}
                    <span className="rounded-lg bg-[#eaf2ff] px-2.5 py-1 text-sm font-bold tabular-nums text-[#063e8e]">
                      #{item.display_order}
                    </span>
                  </div>
                </div>

                <p className="mt-4 line-clamp-4 flex-1 text-sm leading-6 text-slate-600">“{item.quote}”</p>

                <div className="mt-5 flex items-center gap-3 border-t border-[#063e8e]/10 pt-4">
                  <div className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-sky-400 to-blue-700 text-sm font-semibold text-white">
                    {item.avatar?.path ? (
                      <SafeImage
                        src={resolveCmsFileUrl(item.avatar.path)}
                        alt={item.author_name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      initialsOf(item.author_name)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#163b73]">{item.author_name}</p>
                    <p className="truncate text-xs text-slate-500">{item.author_role || "—"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon"
                      title={tCommon("edit")}
                      aria-label={t("edit")}
                      className="h-9 w-9 border border-[#063e8e]/15 bg-white text-[#063e8e] hover:border-[#063e8e]/25 hover:bg-[#063e8e]/10"
                      onClick={() => onEdit(item)}
                    >
                      <PencilLine className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      title={tCommon("delete")}
                      aria-label={t("delete")}
                      className="h-9 w-9 border border-red-100 bg-white text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onDelete(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#063e8e]/10 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-700">
              {t("pageInfo", { page, totalPages, total })}
            </p>
            <Pagination pageCount={totalPages} page={page} onChangePage={onPageChange} />
          </div>
        ) : null}
      </div>
    </AdminTableLayout>
  );
}
