"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteApiV10TestimonialId,
  getGetApiV10TestimonialQueryKey,
  postApiV10Testimonial,
  putApiV10TestimonialId,
} from "@/api/endpoints/testimonial";
import type { GetApiV10TestimonialParams } from "@/api/models/getApiV10TestimonialParams";
import type { TestimonialCreate } from "@/api/models/testimonialCreate";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { TestimonialDeleteDialog } from "./_components/testimonial-delete-dialog";
import { TestimonialFormDialog } from "./_components/testimonial-form-dialog";
import { TestimonialsTable } from "./_components/testimonials-table";
import {
  EMPTY_TESTIMONIAL_FORM,
  PAGE_SIZE,
  type Testimonial,
  type TestimonialFormValues,
} from "./_components/types";
import { buildTestimonialFilters, fetchTestimonials } from "./_components/utils";

const toFormValues = (item: Testimonial): TestimonialFormValues => ({
  id: item.id,
  quote: item.quote,
  quote_en: item.quote_en ?? "",
  author_name: item.author_name,
  author_name_en: item.author_name_en ?? "",
  author_role: item.author_role ?? "",
  author_role_en: item.author_role_en ?? "",
  avatar_id: item.avatar?.id ?? null,
  rating: String(item.rating ?? 5),
  display_order: String(item.display_order ?? 0),
  is_active: item.is_active,
});

const buildPayload = (values: TestimonialFormValues): { payload?: TestimonialCreate; error?: string } => {
  const rating = Number.parseInt(values.rating, 10);
  const displayOrder = Number.parseInt(values.display_order, 10);
  if (!values.author_name.trim()) return { error: "Vui lòng nhập tên khách hàng" };
  if (!values.quote.trim()) return { error: "Vui lòng nhập nội dung đánh giá" };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Số sao phải từ 1 đến 5" };
  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    return { error: "Thứ tự hiển thị phải là số nguyên không âm" };
  }

  return {
    payload: {
      quote: values.quote.trim(),
      quote_en: values.quote_en.trim() || null,
      author_name: values.author_name.trim(),
      author_name_en: values.author_name_en.trim() || null,
      author_role: values.author_role.trim() || null,
      author_role_en: values.author_role_en.trim() || null,
      avatar_id: values.avatar_id,
      rating,
      display_order: displayOrder,
      is_active: values.is_active,
    },
  };
};

export default function AdminTestimonialsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<TestimonialFormValues>(EMPTY_TESTIMONIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const queryParams = useMemo<GetApiV10TestimonialParams>(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      sortField: "display_order",
      sortOrder: "asc",
      filters: buildTestimonialFilters(debouncedSearch),
    }),
    [page, debouncedSearch],
  );

  const { data, isFetching } = useQuery({
    queryKey: getGetApiV10TestimonialQueryKey(queryParams),
    queryFn: () => fetchTestimonials(queryParams),
    placeholderData: (previous) => previous,
  });

  const items = data?.rows ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const reload = useCallback(
    () => queryClient.invalidateQueries({ queryKey: getGetApiV10TestimonialQueryKey() }),
    [queryClient],
  );

  const openCreate = () => {
    setFormValues(EMPTY_TESTIMONIAL_FORM);
    setFormOpen(true);
  };

  const openEdit = (item: Testimonial) => {
    setFormValues(toFormValues(item));
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    const { payload, error } = buildPayload(formValues);
    if (!payload) {
      toast.error(error);
      return;
    }

    setIsSubmitting(true);
    try {
      if (formValues.id) {
        await putApiV10TestimonialId(formValues.id, payload);
        toast.success("Cập nhật đánh giá thành công");
      } else {
        await postApiV10Testimonial(payload);
        toast.success("Thêm đánh giá thành công");
      }
      await reload();
      setFormOpen(false);
      setFormValues(EMPTY_TESTIMONIAL_FORM);
    } catch (submitError) {
      toast.error(submitError instanceof Error ? submitError.message : "Không thể lưu đánh giá");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await deleteApiV10TestimonialId(deleteTarget.id);
      toast.success("Xóa đánh giá thành công");
      setDeleteTarget(null);
      await reload();
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Không thể xóa đánh giá");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="rounded-[30px] border-[#063e8e]/10 shadow-sm">
      <CardHeader className="pb-5">
        <CardTitle className="text-2xl text-[#163b73]">Quản lý đánh giá khách hàng</CardTitle>
        <CardDescription className="mt-2 text-sm text-slate-600">
          Nhận xét hiển thị ở mục &quot;What clients say about MeU&quot; trên trang chủ, sắp xếp theo thứ tự hiển thị.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 px-4 sm:px-6">
        <TestimonialsTable
          search={search}
          onSearchChange={setSearch}
          isReady={!isFetching}
          onActionClick={openCreate}
          items={items}
          total={total}
          page={page}
          totalPages={totalPages}
          onPageChange={(next) => next >= 1 && next <= totalPages && setPage(next)}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />

        <TestimonialFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          formValues={formValues}
          onFormValuesChange={setFormValues}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />

        <TestimonialDeleteDialog
          target={deleteTarget}
          onTargetChange={setDeleteTarget}
          isSubmitting={isSubmitting}
          onConfirm={handleDelete}
        />
      </CardContent>
    </Card>
  );
}
