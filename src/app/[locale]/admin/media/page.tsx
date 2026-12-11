"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { SafeImage } from "@/components/shared/safe-image";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import {
  type CmsFileItem,
  resolveCmsFileUrl,
} from "@/utils/file";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetApiV10FileQueryKey,
  useDeleteApiV10FileId,
  useGetApiV10File,
  usePostApiV10FileUpload,
} from "@/api/endpoints/file";
import { MediaCardSkeleton } from "./_components/media-card-skeleton";
import { MediaFormDialog } from "./_components/media-form-dialog";
import {
  type MediaFormValues,
  PAGE_SIZE,
} from "./_components/types";
import {
  formatFileSize,
  getFileSize,
  resolveApiError,
} from "./_components/utils";
import { formatDateTime } from "@/utils/date";

export default function AdminMediaPage() {
  const t = useTranslations("admin.media");
  const tCommon = useTranslations("admin.common");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsFileItem | null>(null);
  const [page, setPage] = useState(1);

  const keyword = search.trim();
  const filters = [
    "mime@=image",
    keyword ? `original@=${keyword}|path@=${keyword}` : "",
  ].filter(Boolean).join(",");

  const { data, isFetching } = useGetApiV10File({
    page,
    pageSize: PAGE_SIZE,
    sortField: "created_at",
    sortOrder: "desc",
    filters,
  });
  const uploadFile = usePostApiV10FileUpload();
  const deleteFile = useDeleteApiV10FileId();

  const pageData = (data?.responseData ?? {}) as unknown as {
    rows?: CmsFileItem[];
    count?: number;
  };
  const items = pageData.rows ?? [];
  const total = pageData.count ?? 0;
  const ready = !isFetching;

  const reload = () =>
    queryClient.invalidateQueries({ queryKey: getGetApiV10FileQueryKey() });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const openCreate = () => {
    setDialogOpen(true);
  };

  const handleSave = async (data: MediaFormValues) => {
    if (!data.file) return;

    setSaving(true);

    try {
      await uploadFile.mutateAsync({
        data: {
          file: data.file,
          original: data.name,
        },
      });
      toast.success(t("uploaded"));
      setDialogOpen(false);
      await reload();
    } catch (error) {
      toast.error(resolveApiError(error, t("uploadFailed")));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteFile.mutateAsync({ id: deleteTarget.id ?? "" });
      toast.success(t("deleted"));
      setDeleteTarget(null);
      await reload();
    } catch (error) {
      toast.error(resolveApiError(error, t("deleteFailed")));
    }
  };

  return (
    <div className="space-y-8">
      <AdminTableLayout
        searchValue={search}
        searchPlaceholder={t("searchPlaceholder")}
        actionLabel={t("upload")}
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            {t("total", { count: total })}
          </div>
        }
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onActionClick={openCreate}
      >
        <div className="bg-white p-4 sm:p-5">
          {!ready ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
              {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                <MediaCardSkeleton key={`media-loading-${index}`} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-dashed border-[#063e8e]/20 bg-[#fbfdff] text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#063e8e]/10 text-[#063e8e]">
                <ImageIcon className="h-8 w-8" />
              </div>
              <h2 className="mt-5 text-lg font-semibold text-slate-800">{t("empty")}</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {t("emptyHint")}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
              {items.map((item) => (
                <article
                  key={item.id ?? ""}
                  className="group overflow-hidden rounded-[28px] border border-[#063e8e]/10 bg-white shadow-[0_18px_45px_rgba(6,62,142,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(6,62,142,0.14)]"
                >
                  <div className="relative aspect-square overflow-hidden bg-[radial-gradient(circle_at_top,#dce9ff_0%,#f8fbff_55%,#ffffff_100%)]">
                    <SafeImage
                      src={resolveCmsFileUrl(item.path)}
                      alt={item.original ?? ""}
                      fill
                      className="object-contain p-4 transition duration-300 group-hover:scale-[1.03]"
                    />

                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,62,142,0)_15%,rgba(15,23,42,0.68)_100%)] opacity-0 transition duration-300 group-hover:opacity-100" />

                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 opacity-0 transition duration-300 group-hover:opacity-100">
                      <div className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur">
                        {(item.mime ?? "").split("/")[1]?.toUpperCase() || "IMG"}
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        onClick={() => setDeleteTarget(item)}
                        className="h-10 w-10 rounded-2xl bg-white text-red-600 shadow-lg hover:bg-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="space-y-1">
                      <h3 className="line-clamp-1 text-sm font-semibold text-slate-900">
                        {item.original}
                      </h3>
                      <p className="line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                        {item.path}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{formatFileSize(getFileSize(item))}</span>
                    </div>

                    <div className="border-t border-[#063e8e]/8 pt-3 text-xs text-slate-500">
                      {formatDateTime(item.created_at)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {totalPages > 1 ? (
          <div className="flex flex-col gap-3 border-t border-[#063e8e]/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-gray-700">
              {tCommon("pageRange", {
                from: (page - 1) * PAGE_SIZE + 1,
                to: Math.min(page * PAGE_SIZE, total),
                total,
                unit: t("unit"),
              })}
            </div>
            <Pagination
              page={page}
              pageCount={totalPages}
              onChangePage={setPage}
            />
          </div>
        ) : null}
      </AdminTableLayout>

      <MediaFormDialog
        open={dialogOpen}
        saving={saving}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title={t("deleteTitle")}
        description={
          t.rich("deleteConfirm", {
            name: deleteTarget?.original ?? "",
            b: (chunks) => <span className="font-semibold">{chunks}</span>,
          })
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
