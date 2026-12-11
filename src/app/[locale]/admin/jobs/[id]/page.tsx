"use client";

import { type FormEvent, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { AdminRichTextEditor } from "@/components/shared/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetApiV10JobQueryKey,
  useGetApiV10JobId,
  usePostApiV10Job,
  usePutApiV10JobId,
} from "@/api/endpoints/job";
import type { Job } from "@/api/models/job";
import { formatDateTime } from "@/utils/date";

import { FormSection } from "./_components/form-section";
import {
  EMPLOYMENT_TYPES,
  fieldClassName,
  readOnlyFieldClassName,
  slugifyJob,
  toDateTimeLocalValue,
} from "../_components/utils";
import { EMPTY_FORM, type JobFormValues } from "../_components/types";

export default function AdminJobDetailPage() {
  const t = useTranslations("admin.jobs.form");
  const tCommon = useTranslations("admin.common");
  const params = useParams();
  const jobId = String(params.id ?? "");
  const isCreate = !jobId || jobId === "new";
  const backPath = "/admin/jobs";

  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<JobFormValues | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: jobData, isFetching: jobFetching } = useGetApiV10JobId(jobId, {
    query: { enabled: !isCreate },
  });

  const createJob = usePostApiV10Job();
  const updateJob = usePutApiV10JobId();

  useEffect(() => {
    if (isCreate) {
      setForm({ ...EMPTY_FORM, published_at: toDateTimeLocalValue(new Date().toISOString()) });
      return;
    }
    const job = (jobData?.responseData ?? null) as Job | null;
    if (!job) return;
    setForm({
      id: job.id,
      title: job.title,
      slug: job.slug,
      summary: job.summary ?? "",
      description: job.description ?? "",
      department: job.department ?? "",
      location: job.location ?? "",
      employment_type: job.employment_type ?? "",
      apply_url: job.apply_url ?? "",
      apply_deadline: job.apply_deadline ? job.apply_deadline.slice(0, 10) : "",
      published_at: toDateTimeLocalValue(job.published_at),
      is_active: job.is_active,
      is_featured: job.is_featured,
      created_at: job.created_at,
      updated_at: job.updated_at,
    });
  }, [isCreate, jobData]);

  const handleField = <K extends keyof JobFormValues>(key: K, value: JobFormValues[K]) =>
    setForm((previous) => (previous ? { ...previous, [key]: value } : previous));

  const handleTitleChange = (value: string) =>
    setForm((previous) =>
      previous
        ? { ...previous, title: value, slug: previous.id ? previous.slug : slugifyJob(value) }
        : previous,
    );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form || isSubmitting) return;

    if (!form.title.trim()) {
      toast.error(t("titleRequired"));
      return;
    }
    if (!form.slug.trim()) {
      toast.error(t("slugRequired"));
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      summary: form.summary.trim() || null,
      description: form.description.trim() || null,
      department: form.department.trim() || null,
      location: form.location.trim() || null,
      employment_type: form.employment_type || null,
      apply_url: form.apply_url.trim() || null,
      apply_deadline: form.apply_deadline || null,
      is_active: form.is_active,
      is_featured: form.is_featured,
      published_at: form.published_at ? new Date(form.published_at).toISOString() : null,
    };

    setIsSubmitting(true);

    try {
      if (isCreate) {
        await createJob.mutateAsync({ data: payload });
        toast.success(t("created"));
      } else {
        await updateJob.mutateAsync({ id: jobId, data: payload });
        toast.success(t("updated"));
      }
      await queryClient.invalidateQueries({ queryKey: getGetApiV10JobQueryKey() });
      router.push(backPath);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("saveFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!form || (!isCreate && jobFetching)) {
    return (
      <div className="flex items-center justify-center rounded-3xl border border-[#063e8e]/10 bg-white/70 px-6 py-16 text-sm text-gray-700">
        {tCommon("loadingData")}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          asChild
          className="border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
        >
          <Link href={backPath}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection title={isCreate ? t("createTitle") : t("editTitle")}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {!isCreate ? (
              <>
                <div>
                  <Label className="mb-1.5 block text-gray-700">{tCommon("createdAt")}</Label>
                  <Input
                    value={form.created_at ? formatDateTime(form.created_at) : ""}
                    readOnly
                    className={readOnlyFieldClassName}
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-gray-700">{tCommon("updatedAt")}</Label>
                  <Input
                    value={form.updated_at ? formatDateTime(form.updated_at) : ""}
                    readOnly
                    className={readOnlyFieldClassName}
                  />
                </div>
              </>
            ) : null}

            <div className="md:col-span-2">
              <Label className="mb-1.5 block text-gray-700">
                {t("title")} <span className="text-red-600">*</span>
              </Label>
              <Input
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder={t("titlePlaceholder")}
                className={fieldClassName}
              />
            </div>

            <div className="md:col-span-2">
              <Label className="mb-1.5 block text-gray-700">
                {t("slug")} <span className="text-red-600">*</span>
              </Label>
              <Input
                value={form.slug}
                onChange={(event) => handleField("slug", event.target.value)}
                placeholder="senior-backend-engineer-node-js"
                className={fieldClassName}
              />
            </div>
          </div>
        </FormSection>

        <FormSection title={t("info")}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("department")}</Label>
              <Input
                value={form.department}
                onChange={(event) => handleField("department", event.target.value)}
                placeholder={t("departmentPlaceholder")}
                className={fieldClassName}
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("location")}</Label>
              <Input
                value={form.location}
                onChange={(event) => handleField("location", event.target.value)}
                placeholder={t("locationPlaceholder")}
                className={fieldClassName}
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("type")}</Label>
              <Select
                value={form.employment_type}
                onValueChange={(value) => handleField("employment_type", value)}
              >
                <SelectTrigger className={fieldClassName}>
                  <SelectValue placeholder={t("typePlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {EMPLOYMENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("deadline")}</Label>
              <Input
                type="date"
                value={form.apply_deadline}
                onChange={(event) => handleField("apply_deadline", event.target.value)}
                className={fieldClassName}
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("applyLink")}</Label>
              <Input
                value={form.apply_url}
                onChange={(event) => handleField("apply_url", event.target.value)}
                placeholder={t("applyLinkPlaceholder")}
                className={fieldClassName}
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("postedAt")}</Label>
              <Input
                type="datetime-local"
                value={form.published_at}
                onChange={(event) => handleField("published_at", event.target.value)}
                className={fieldClassName}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-[#063e8e]/[0.04] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">{t("status")}</p>
                  <p className="mt-1 text-sm font-medium text-[#063e8e]">
                    {form.is_active ? t("open") : t("closed")}
                  </p>
                </div>
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(checked) => handleField("is_active", checked)}
                />
              </div>
            </div>
            <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">{t("featured")}</p>
                  <p className="mt-1 text-sm text-gray-700">
                    {t("featuredHint")}
                  </p>
                </div>
                <Switch
                  checked={form.is_featured}
                  onCheckedChange={(checked) => handleField("is_featured", checked)}
                />
              </div>
            </div>
          </div>
        </FormSection>

        <FormSection title={t("summary")}>
          <AdminRichTextEditor
            value={form.summary}
            onChange={(value) => handleField("summary", value)}
            placeholder={t("summaryPlaceholder")}
            minHeight={160}
          />
        </FormSection>

        <FormSection
          title={t("description")}
          description={t("descriptionHint")}
        >
          <AdminRichTextEditor
            value={form.description}
            onChange={(value) => handleField("description", value)}
            placeholder={t("descriptionPlaceholder")}
            minHeight={320}
          />
        </FormSection>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            asChild
            className="border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
          >
            <Link href={backPath}>{tCommon("cancel")}</Link>
          </Button>
          <Button
            className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? tCommon("saving") : isCreate ? t("create") : tCommon("update")}
          </Button>
        </div>
      </form>
    </div>
  );
}
