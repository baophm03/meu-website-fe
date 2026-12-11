"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetApiV10TagQueryKey,
  useDeleteApiV10TagId,
  useGetApiV10Tag,
  usePatchApiV10TagId,
  usePostApiV10Tag,
} from "@/api/endpoints/tag";
import {
  type CmsTagItem,
  type CmsPagedResult,
} from "@/utils/cms-transforms";

import { TagDeleteDialog } from "./_components/tag-delete-dialog";
import { TagFormDialog } from "./_components/tag-form-dialog";
import { TagsTable } from "./_components/tags-table";
import { EMPTY_FORM, PAGE_SIZE, type TagFormValues } from "./_components/types";
import { slugifyTag } from "./_components/utils";

export default function AdminTagsPage() {
  const t = useTranslations("admin.tags");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<TagFormValues>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<CmsTagItem | null>(null);
  const [page, setPage] = useState(1);

  const keyword = search.trim();
  const { data, isFetching } = useGetApiV10Tag({
    page,
    pageSize: PAGE_SIZE,
    sortField: "name",
    sortOrder: "asc",
    filters: keyword ? `name@=${keyword}|slug@=${keyword}` : undefined,
  });
  const createTag = usePostApiV10Tag();
  const updateTag = usePatchApiV10TagId();
  const deleteTag = useDeleteApiV10TagId();

  const result = (data?.responseData ?? {}) as unknown as CmsPagedResult<CmsTagItem>;
  const items = result.rows ?? [];
  const total = result.count ?? 0;
  const isReady = !isFetching;

  const reload = () =>
    queryClient.invalidateQueries({ queryKey: getGetApiV10TagQueryKey() });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const openCreate = () => {
    setFormValues(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (item: CmsTagItem) => {
    setFormValues({
      id: item.id,
      name: item.name,
      slug: item.slug,
    });
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!formValues.name.trim()) {
      toast.error(t("nameRequired"));
      return;
    }

    const payload = {
      name: formValues.name.trim(),
      slug: formValues.slug.trim() || slugifyTag(formValues.name),
    };

    setIsSubmitting(true);

    try {
      if (formValues.id) {
        await updateTag.mutateAsync({
          id: formValues.id,
          data: {
            name: payload.name,
            slug: payload.slug,
          },
        });
        toast.success(t("updated"));
      } else {
        await createTag.mutateAsync({
          data: {
            name: payload.name,
            slug: payload.slug,
          },
        });
        toast.success(t("created"));
      }

      await reload();
      setFormOpen(false);
      setFormValues(EMPTY_FORM);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("saveFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isSubmitting) return;

    setIsSubmitting(true);

    try {
      await deleteTag.mutateAsync({ id: deleteTarget.id });
      toast.success(t("deleted"));
      setDeleteTarget(null);
      await reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("deleteFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <TagsTable
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        isReady={isReady}
        onActionClick={openCreate}
        items={items}
        total={total}
        page={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
      />

      <TagFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        formValues={formValues}
        onFormValuesChange={setFormValues}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />

      <TagDeleteDialog
        target={deleteTarget}
        onTargetChange={setDeleteTarget}
        isSubmitting={isSubmitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
