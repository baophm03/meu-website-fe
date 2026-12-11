"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { ContactManagementDetailDialog } from "@/components/admin/contact-management-detail-dialog";
import { Pagination } from "@/components/shared/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { NewsletterSubscription } from "@/api/models/newsletterSubscription";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetApiV10NewsletterSubscriptionQueryKey,
  useDeleteApiV10NewsletterSubscriptionId,
  useGetApiV10NewsletterSubscription,
  usePatchApiV10NewsletterSubscriptionId,
} from "@/api/endpoints/newsletter-subscription";
import { useState } from "react";
import { formatDateTime } from "@/utils/date";

type SeenFilter = "all" | "seen" | "unseen";

const PAGE_SIZE = 10;
const selectTriggerClassName =
  "h-10 w-full rounded-xl border-[#063e8e]/15 bg-white text-gray-700 sm:w-[180px]";
const selectContentClassName = "rounded-xl border-[#063e8e]/15 bg-white text-gray-700";
const selectItemClassName = "text-gray-700 focus:bg-[#063e8e]/10 focus:text-[#063e8e]";

function buildNewsletterFilters(search: string, seenFilter: SeenFilter) {
  const filters: string[] = [];
  const keyword = search.trim();

  if (keyword) {
    filters.push(`email@=${keyword}`);
  }

  if (seenFilter === "seen") {
    filters.push("is_seen==true");
  }

  if (seenFilter === "unseen") {
    filters.push("is_seen==false");
  }

  return filters.join(",");
}

export default function AdminNewsletterEmailsPage() {
  const t = useTranslations("admin.newsletter");
  const tCommon = useTranslations("admin.common");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [seenFilter, setSeenFilter] = useState<SeenFilter>("all");
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState<NewsletterSubscription | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscription | null>(null);

  const { data, isFetching } = useGetApiV10NewsletterSubscription({
    page,
    pageSize: PAGE_SIZE,
    sortField: "created_at",
    sortOrder: "desc",
    filters: buildNewsletterFilters(search, seenFilter),
  });
  const markSeen = usePatchApiV10NewsletterSubscriptionId();
  const deleteSubscription = useDeleteApiV10NewsletterSubscriptionId();

  const pageData = (data?.responseData ?? {}) as unknown as {
    rows?: NewsletterSubscription[];
    count?: number;
  };
  const items = pageData.rows ?? [];
  const totalItems = pageData.count ?? 0;
  const ready = !isFetching;

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSeenFilterChange = (value: SeenFilter) => {
    setSeenFilter(value);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteSubscription.mutateAsync({ id: deleteTarget.id });
      toast.success(t("deleted"));
      setDeleteTarget(null);
      await queryClient.invalidateQueries({
        queryKey: getGetApiV10NewsletterSubscriptionQueryKey(),
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("deleteFailed"));
    }
  };

  const handleViewDetail = async (item: NewsletterSubscription) => {
    setDetailTarget(item);

    if (item.is_seen) return;

    try {
      await markSeen.mutateAsync({ id: item.id, data: { is_seen: true } });
      const seenAt = new Date().toISOString();
      setDetailTarget({ ...item, is_seen: true, seen_at: item.seen_at ?? seenAt });
      await queryClient.invalidateQueries({
        queryKey: getGetApiV10NewsletterSubscriptionQueryKey(),
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("seenFailed"));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-800">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
        >
          <path
            fillRule="evenodd"
            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.5 5.25a.75.75 0 0 0-.75.75v6a.75.75 0 0 0 1.5 0v-6a.75.75 0 0 0-.75-.75Zm0 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
            clipRule="evenodd"
          />
        </svg>
        <div className="text-sm">
          <p className="font-semibold">{t("warningTitle")}</p>
          <p className="mt-0.5 text-red-700">
            {t("warning")}
          </p>
        </div>
      </div>

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder={t("searchPlaceholder")}
        filters={
          <Select value={seenFilter} onValueChange={(value) => handleSeenFilterChange(value as SeenFilter)}>
            <SelectTrigger className={selectTriggerClassName}>
              <SelectValue placeholder={tCommon("status")} />
            </SelectTrigger>
            <SelectContent className={selectContentClassName}>
              <SelectItem value="all" className={selectItemClassName}>
                {tCommon("allStatuses")}
              </SelectItem>
              <SelectItem value="unseen" className={selectItemClassName}>
                {t("unseen")}
              </SelectItem>
              <SelectItem value="seen" className={selectItemClassName}>
                {t("seen")}
              </SelectItem>
            </SelectContent>
          </Select>
        }
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            {t("total", { count: totalItems })}
          </div>
        }
        onSearchChange={handleSearchChange}
      >
        <Table>
          <TableHeader>
            <TableRow className="border-0 bg-[#063e8e] hover:bg-[#063e8e]">
              <TableHead className="w-16 py-4 text-center text-white">{tCommon("index")}</TableHead>
              <TableHead className="py-4 text-center text-white">{t("columns.email")}</TableHead>
              <TableHead className="w-[190px] py-4 text-center text-white">{t("columns.sentAt")}</TableHead>
              <TableHead className="w-[130px] py-4 text-center text-white">{tCommon("status")}</TableHead>
              <TableHead className="w-[130px] py-4 text-center text-white">{tCommon("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!ready ? (
              Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={`loading-${index}`}>
                  <TableCell colSpan={5} className="px-4 py-4">
                    <div className="h-10 animate-pulse rounded-xl bg-[#063e8e]/10" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-16 text-center text-gray-400">
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              items.map((item, index) => (
                <TableRow
                  key={item.id}
                  className={index % 2 === 0 ? "bg-white" : "bg-[#063e8e]/3"}
                >
                  <TableCell className="py-3 text-center text-sm text-gray-500">
                    {(page - 1) * PAGE_SIZE + index + 1}
                  </TableCell>
                  <TableCell className="py-3 text-sm font-medium text-gray-800">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#063e8e]/10 text-[#063e8e]">
                        <Mail className="h-4 w-4" />
                      </div>
                      <span>{item.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-center text-sm text-gray-700">
                    {formatDateTime(item.created_at)}
                  </TableCell>
                  <TableCell className="py-3 text-center">
                    <span
                      className={
                        item.is_seen
                          ? "inline-flex rounded-full bg-[#edf7ee] px-3 py-1 text-xs font-semibold text-[#16803d]"
                          : "inline-flex rounded-full bg-[#fff4e5] px-3 py-1 text-xs font-semibold text-[#c7760d]"
                      }
                    >
                      {item.is_seen ? t("seen") : t("unseen")}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 text-center">
                    <AdminRowActions
                      actions={[
                        { kind: "view", label: t("view"), onClick: () => void handleViewDetail(item) },
                        { kind: "delete", label: t("delete"), onClick: () => setDeleteTarget(item) },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </AdminTableLayout>

      {totalPages > 1 ? (
        <div className="flex justify-center">
          <Pagination
            pageCount={totalPages}
            page={page}
            onChangePage={setPage}
            onGoToPreviousPage={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
            onGoToNextPage={() => setPage((currentPage) => Math.min(totalPages, currentPage + 1))}
          />
        </div>
      ) : null}

      <ContactManagementDetailDialog
        open={!!detailTarget}
        title={t("detailTitle")}
        description={t("detailDesc")}
        badge={null}
        sections={
          detailTarget
            ? [
              {
                title: t("detailSection"),
                fields: [
                  { label: t("columns.email"), value: detailTarget.email },
                  { label: t("columns.sentAt"), value: formatDateTime(detailTarget.created_at) },
                  { label: tCommon("status"), value: detailTarget.is_seen ? t("seen") : t("unseen") },
                  {
                    label: t("seenAt"),
                    value: detailTarget.seen_at ? formatDateTime(detailTarget.seen_at) : t("unseen"),
                  },
                ],
              },
            ]
            : []
        }
        onOpenChange={(open) => !open && setDetailTarget(null)}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title={t("deleteTitle")}
        description={
          t.rich("deleteConfirm", {
            email: deleteTarget?.email ?? "",
            b: (chunks) => <span className="font-semibold">{chunks}</span>,
          })
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
