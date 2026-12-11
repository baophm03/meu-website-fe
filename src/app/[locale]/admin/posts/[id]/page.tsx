"use client";

import {
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowLeft, Eye, Save, Upload, X } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { AdminImagePicker } from "@/components/admin/image-picker";
import { AdminPostContentEditor } from "@/components/admin/post-content-editor";
import { PostHistoryViewer } from "./_components/post-history-viewer";
import { AdminRichTextEditor } from "@/components/shared/rich-text-editor";
import { SafeImage } from "@/components/shared/safe-image";
import { Can } from "@casl/react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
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
  getGetApiV10PostQueryKey,
  getGetApiV10PostIdQueryKey,
  useGetApiV10PostId,
  usePostApiV10Post,
  usePutApiV10PostId,
} from "@/api/endpoints/post";
import {
  getGetApiV10PostTagPostIdQueryKey,
  getGetApiV10PostTagPostIdQueryOptions,
  useDeleteApiV10PostTagPostId,
  useGetApiV10PostTagPostId,
  usePostApiV10PostTagPostIdBulk,
} from "@/api/endpoints/post-tag";
import { useGetApiV10Tag } from "@/api/endpoints/tag";
import { useGetApiV10PageConfig } from "@/api/endpoints/page-config";
import type { PageConfig } from "@/api/models";
import {
  type CmsNewsItem,
  type CmsTagItem,
  type CmsPagedResult,
  type CmsRawPostItem,
  type CmsPivotItem,
  buildPostPayload,
  transformPost,
} from "@/utils/cms-transforms";
import { formatDateTime } from "@/utils/date";
import {
  cloneAdminNewsFormValues,
  type AdminMediaItem,
  type AdminNewsFormValues,
  slugifyAdminNews,
} from "@/utils/admin-news";
import {
  clearAdminPostDraft,
  cloneAdminPostDraftForm,
  hasAdminPostDraftContent,
  type AdminPostDraft,
  readAdminPostDraft,
  writeAdminPostDraft,
} from "@/utils/admin-post-draft";
import useProfileStore from "@/store/useProfileStore";
import {
  fieldClassName,
  POST_LANGUAGE_OPTIONS,
  readOnlyFieldClassName,
  SEARCH_TAG_VISIBLE_LIMIT,
  selectContentClassName,
  selectItemClassName,
  selectTriggerClassName,
} from "./_components/constants";
import { PageConfigMultiPicker } from "./_components/page-config-multi-picker";
import { FormSection } from "./_components/form-section";
import { NewsFormLoadingState } from "./_components/news-form-loading-state";
import { PostPreviewDialog } from "./_components/post-preview-dialog";
import {
  isUuid,
  toImageRef,
} from "./_components/utils";

export default function AdminNewsDetailPage() {
  const t = useTranslations("admin.postForm");
  const tPosts = useTranslations("admin.posts");
  const tCommon = useTranslations("admin.common");
  const params = useParams();
  const newsId = String(params.id ?? "");

  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useProfileStore((state) => state.appUser?.id ?? null);
  const profileHydrated = useProfileStore((state) => state._hasHydrated);
  const isCreate = !newsId || newsId === "new";
  const [form, setForm] = useState<AdminNewsFormValues | null>(null);
  const backPath = `/admin/posts?language=${form?.language ?? "vi"}`;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftToRestore, setDraftToRestore] = useState<AdminPostDraft | null>(null);
  const [draftChecked, setDraftChecked] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const draftReadyRef = useRef(false);
  const draftSavedRef = useRef(false);
  const draftSaveTimeoutRef = useRef<number | null>(null);

  const { data: tagsData, isFetching: tagsFetching } = useGetApiV10Tag({
    page: 1,
    pageSize: 200,
    sortField: "name",
    sortOrder: "asc",
  });
  const { data: pageConfigsData, isFetching: pageConfigsFetching } = useGetApiV10PageConfig({
    page: 1,
    pageSize: 200,
    sortField: "name",
    sortOrder: "asc",
    filters: "is_active==true",
  });
  const { data: postData, isFetching: postFetching, isError: postError } = useGetApiV10PostId(
    newsId,
    { query: { enabled: !isCreate } },
  );
  const { data: postTagsData, isFetching: postTagsFetching } = useGetApiV10PostTagPostId(
    newsId,
    undefined,
    { query: { enabled: !isCreate } },
  );

  const createPost = usePostApiV10Post();
  const updatePost = usePutApiV10PostId();
  const bulkAddPostTags = usePostApiV10PostTagPostIdBulk();
  const deletePostTag = useDeleteApiV10PostTagPostId();

  const allTags = useMemo(
    () =>
      ((tagsData?.responseData ?? {}) as unknown as CmsPagedResult<CmsTagItem>).rows ?? [],
    [tagsData],
  );
  const allPageConfigs = useMemo(
    () =>
      ((pageConfigsData?.responseData ?? {}) as unknown as CmsPagedResult<PageConfig>).rows ?? [],
    [pageConfigsData],
  );

  const selectedPageConfigNames = useMemo(() => {
    const nameMap = new Map(
      allPageConfigs.map((item) => [item.id, item.name] as const),
    );

    return (form?.page_config_ids ?? [])
      .map((id) => nameMap.get(id))
      .filter((name): name is string => Boolean(name));
  }, [allPageConfigs, form?.page_config_ids]);

  const rawPost = (postData?.responseData ?? null) as CmsRawPostItem | null;
  const postTagIds = useMemo(() => {
    const rows =
      ((postTagsData?.responseData ?? {}) as unknown as CmsPagedResult<CmsPivotItem>).rows ?? [];
    return rows
      .map((item) => item.tag_id)
      .filter((value): value is string => Boolean(value));
  }, [postTagsData]);

  const currentItem = useMemo<CmsNewsItem | null>(() => {
    if (!rawPost?.id) return null;
    const tagIdSet = new Set(postTagIds);
    const tagMap = new Map<string, CmsTagItem[]>([
      [rawPost.id, allTags.filter((tag) => tagIdSet.has(tag.id))],
    ]);
    return transformPost(rawPost, tagMap);
  }, [allTags, postTagIds, rawPost]);

  const isLoadingInitialData =
    tagsFetching ||
    pageConfigsFetching ||
    (!isCreate && (postFetching || postTagsFetching || !postData || !postTagsData));
  const isMissingPost = !isCreate && !isLoadingInitialData && !currentItem;

  useEffect(() => {
    if (isLoadingInitialData || form !== null) return;

    if (isCreate) {
      const now = new Date().toISOString();
      const queryLanguage = new URLSearchParams(window.location.search).get("language");
      setForm({
        ...cloneAdminNewsFormValues(),
        language: queryLanguage === "en" ? "en" : "vi",
        created_at: now,
        updated_at: now,
      });
      return;
    }

    if (!currentItem) return;

    setForm(cloneAdminNewsFormValues(currentItem));
  }, [currentItem, form, isCreate, isLoadingInitialData]);

  useEffect(() => {
    if (postError) {
      toast.error(t("loadFailed"));
    }
  }, [postError, t]);

  useEffect(() => {
    if (
      !isCreate ||
      !profileHydrated ||
      !userId ||
      isLoadingInitialData ||
      draftChecked
    ) {
      return;
    }

    const draft = readAdminPostDraft(userId);
    draftReadyRef.current = true;
    setDraftChecked(true);

    if (draft && hasAdminPostDraftContent(draft.form)) {
      setDraftSavedAt(draft.savedAt);
      setDraftToRestore(draft);
    }
  }, [draftChecked, isCreate, isLoadingInitialData, profileHydrated, userId]);

  useEffect(() => {
    if (!isCreate || !form || !draftReadyRef.current || draftToRestore) return;

    const timeout = window.setTimeout(() => {
      draftSaveTimeoutRef.current = null;
      if (hasAdminPostDraftContent(form)) {
        const savedAt = writeAdminPostDraft(form, userId);
        if (savedAt) {
          draftSavedRef.current = true;
          setDraftSavedAt(savedAt);
        }
        return;
      }

      if (draftSavedRef.current) {
        clearAdminPostDraft(userId);
        draftSavedRef.current = false;
        setDraftSavedAt(null);
      }
    }, 800);
    draftSaveTimeoutRef.current = timeout;

    return () => {
      window.clearTimeout(timeout);
      if (draftSaveTimeoutRef.current === timeout) {
        draftSaveTimeoutRef.current = null;
      }
    };
  }, [draftToRestore, form, isCreate, userId]);

  const handleRestoreDraft = () => {
    if (!draftToRestore) return;

    setForm(cloneAdminPostDraftForm(draftToRestore.form));
    draftSavedRef.current = true;
    setDraftSavedAt(draftToRestore.savedAt);
    setDraftToRestore(null);
    toast.success(t("draftRestored"));
  };

  const handleDiscardDraft = () => {
    clearAdminPostDraft(userId);
    draftSavedRef.current = false;
    setDraftSavedAt(null);
    setDraftToRestore(null);
    toast.info(t("draftDiscarded"));
  };

  const syncPostTags = async (postId: string, tagIds: string[]) => {
    const response = await queryClient.fetchQuery(
      getGetApiV10PostTagPostIdQueryOptions(postId),
    );
    const result = (response.responseData ?? {}) as unknown as CmsPagedResult<CmsPivotItem>;
    const currentIds = new Set(
      (result.rows ?? [])
        .map((item) => item.tag_id)
        .filter((value): value is string => Boolean(value)),
    );
    const nextIds = new Set(tagIds.filter(Boolean));

    const toCreate = Array.from(nextIds).filter((id) => !currentIds.has(id));
    const toDelete = Array.from(currentIds).filter((id) => !nextIds.has(id));

    if (toCreate.length > 0) {
      await bulkAddPostTags.mutateAsync({ postId, data: { tag_ids: toCreate } });
    }

    await Promise.all(
      toDelete.map((tagId) =>
        deletePostTag.mutateAsync({ postId, params: { tag_id: tagId } }),
      ),
    );

    await queryClient.invalidateQueries({
      queryKey: getGetApiV10PostTagPostIdQueryKey(postId),
    });
  };


  const availableSearchTags = useMemo(() => {
    return allTags.map((item) => item.name);
  }, [allTags]);

  const selectedTagIds = useMemo(() => {
    const tagMap = new Map(
      allTags.map((item) => [item.name.trim().toLowerCase(), item.id] as const),
    );

    return form?.tagsearch_values
      .map((name) => tagMap.get(name.trim().toLowerCase()))
      .filter((value): value is string => Boolean(value)) ?? [];
  }, [allTags, form?.tagsearch_values]);

  const visibleSearchTags = useMemo(() => {
    if (!form) return [];

    const normalizedKeyword = tagSearch.trim().toLowerCase();
    const selectedNames = new Set(form.tagsearch_values);
    const selectedTags = availableSearchTags.filter((item) => selectedNames.has(item));
    const availableTags = availableSearchTags.filter((item) => !selectedNames.has(item));
    const matchedTags = normalizedKeyword
      ? availableTags.filter((item) => item.toLowerCase().includes(normalizedKeyword))
      : availableTags;

    return [
      ...selectedTags,
      ...matchedTags.slice(
        0,
        Math.max(SEARCH_TAG_VISIBLE_LIMIT - selectedTags.length, 0),
      ),
    ];
  }, [availableSearchTags, form, tagSearch]);

  const matchedSearchTagTotal = useMemo(() => {
    const normalizedKeyword = tagSearch.trim().toLowerCase();
    if (!normalizedKeyword) return availableSearchTags.length;

    return availableSearchTags.filter((item) =>
      item.toLowerCase().includes(normalizedKeyword),
    ).length;
  }, [availableSearchTags, tagSearch]);


  const handleField = <K extends keyof AdminNewsFormValues>(
    key: K,
    value: AdminNewsFormValues[K],
  ) => {
    setForm((current) => {
      if (!current) return current;
      return { ...current, [key]: value };
    });
  };

  const handleTitleChange = (value: string) => {
    setForm((current) => {
      if (!current) return current;

      return {
        ...current,
        title: value,
        slug: slugifyAdminNews(value),
      };
    });
  };

  const handleToggleSearchTag = (value: string, checked: boolean) => {
    setForm((current) => {
      if (!current) return current;

      return {
        ...current,
        tagsearch_values: checked
          ? [...current.tagsearch_values, value]
          : current.tagsearch_values.filter((item) => item !== value),
      };
    });
  };

  const handleThumbnailSelect = (item: AdminMediaItem) => {
    handleField("thumbnail", toImageRef(item));
  };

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
      language: form.language,
      title: form.title.trim(),
      slug: slugifyAdminNews(form.slug.trim()),
      summary: form.summary,
      tag_ids: selectedTagIds,
      page_config_ids: form.page_config_ids,
      is_featured: form.is_featured,
      thumbnail_id: form.thumbnail && isUuid(form.thumbnail.id) ? form.thumbnail.id : null,
      is_hidden: form.is_hidden,
      published_at: form.published_at || null,
      expired_at: form.expired_at || null,
      post_content: form.post_content.map((section, index) => ({
        ...section,
        position: index + 1,
      })),
    };

    const apiPayload = buildPostPayload(payload);

    setIsSubmitting(true);

    try {
      if (isCreate) {
        const response = await createPost.mutateAsync({ data: apiPayload });
        const created = (response.responseData ?? {}) as CmsRawPostItem;
        if (created.id) {
          await syncPostTags(created.id, payload.tag_ids);
        }
      } else if (newsId) {
        await updatePost.mutateAsync({ id: newsId, data: apiPayload });
        await syncPostTags(newsId, payload.tag_ids);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetApiV10PostQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getGetApiV10PostIdQueryKey(newsId) }),
      ]);

      if (isCreate) {
        if (draftSaveTimeoutRef.current !== null) {
          window.clearTimeout(draftSaveTimeoutRef.current);
          draftSaveTimeoutRef.current = null;
        }
        clearAdminPostDraft(userId);
        draftSavedRef.current = false;
        setDraftSavedAt(null);
      }

      toast.success(isCreate ? t("created") : t("updated"));
      router.push(backPath);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("saveFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingInitialData) {
    return <NewsFormLoadingState />;
  }

  if (isMissingPost && !isCreate) {
    return (
      <div className="rounded-2xl border border-[#063e8e]/15 bg-white px-6 py-12 text-center">
        <p className="text-lg font-semibold text-black">{t("notFound")}</p>
        <p className="mt-2 text-sm text-gray-700">
          {t("notFoundDesc")}
        </p>
        <Button
          asChild
          className="mt-5 bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
        >
          <Link href={backPath}>{t("backToList")}</Link>
        </Button>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="rounded-2xl border border-[#063e8e]/15 bg-white px-6 py-12 text-center text-sm text-gray-700">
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
            <div>
              <Label className="mb-1.5 block text-gray-700">{tCommon("createdAt")}</Label>
              <Input
                value={
                  form.created_at ? formatDateTime(form.created_at) : ""
                }
                readOnly
                className={readOnlyFieldClassName}
              />
            </div>

            <div>
              <Label className="mb-1.5 block text-gray-700">{tCommon("updatedAt")}</Label>
              <Input
                value={
                  form.updated_at ? formatDateTime(form.updated_at) : ""
                }
                readOnly
                className={readOnlyFieldClassName}
              />
            </div>

            <div className="md:col-span-2">
              <Label className="mb-1.5 block text-gray-700">
                {t("language")} <span className="text-red-600">*</span>
              </Label>
              <Select
                value={form.language}
                onValueChange={(value) =>
                  handleField("language", value === "en" ? "en" : "vi")
                }
              >
                <SelectTrigger className={selectTriggerClassName}>
                  <SelectValue placeholder={t("languagePlaceholder")} />
                </SelectTrigger>
                <SelectContent className={selectContentClassName}>
                  {POST_LANGUAGE_OPTIONS.map((option) => (
                    <SelectItem
                      key={option}
                      value={option}
                      className={selectItemClassName}
                    >
                      {tPosts(`languageOption.${option}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1.5 text-xs text-gray-500">
                {t("languageHint")}
              </p>
            </div>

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
                placeholder={t("slugPlaceholder")}
                className={fieldClassName}
              />
            </div>
          </div>
        </FormSection>

        <FormSection title={t("mediaSection")}>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
            <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] p-4">
              <div className="space-y-3">
                <div>
                  <Label className="block text-gray-700">{t("thumbnail")}</Label>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-[#063e8e]/15 bg-white">
                  <div className="relative aspect-[16/11]">
                    {form.thumbnail ? (
                      <SafeImage
                        src={form.thumbnail.url}
                        alt={form.thumbnail.alt || form.thumbnail.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-700">
                        {t("noThumbnail")}
                      </div>
                    )}
                  </div>

                  {form.thumbnail ? (
                    <button
                      type="button"
                      onClick={() => handleField("thumbnail", null)}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-gray-700 shadow-sm transition hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPickerOpen(true)}
                  className="w-full border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {form.thumbnail ? t("changeThumbnail") : t("chooseThumbnail")}
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-[#063e8e]/15 bg-white p-4">
              <div className="space-y-4">
                <PageConfigMultiPicker
                  values={form.page_config_ids}
                  options={allPageConfigs}
                  onChange={(values) => handleField("page_config_ids", values)}
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label className="mb-1.5 block text-gray-700">{t("publishedAt")}</Label>
                    <Input
                      type="datetime-local"
                      value={form.published_at}
                      onChange={(event) =>
                        handleField("published_at", event.target.value)
                      }
                      className={fieldClassName}
                    />
                  </div>

                  <div>
                    <Label className="mb-1.5 block text-gray-700">{t("expiredAt")}</Label>
                    <Input
                      type="datetime-local"
                      value={form.expired_at}
                      onChange={(event) =>
                        handleField("expired_at", event.target.value)
                      }
                      className={fieldClassName}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#063e8e]/[0.04] px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {t("visibility")}
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#063e8e]">
                        {form.is_hidden ? tCommon("hidden") : tCommon("visible")}
                      </p>
                    </div>
                    <Switch
                      checked={!form.is_hidden}
                      onCheckedChange={(checked) => handleField("is_hidden", !checked)}
                    />
                  </div>
                </div>

                {/* <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] px-4 py-3">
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
                </div> */}

              </div>
            </div>

            <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] p-4 xl:col-span-2">
              <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div className="min-w-0 flex-1">
                  <Label className="mb-1.5 block text-gray-700">{t("searchTags")}</Label>
                  <Input
                    value={tagSearch}
                    onChange={(event) => setTagSearch(event.target.value)}
                    placeholder={t("searchTagsPlaceholder")}
                    className={fieldClassName}
                  />
                </div>
                <div className="rounded-lg border border-[#063e8e]/10 bg-white px-3 py-2 text-sm text-gray-700">
                  {t("tagsSelected", { count: form.tagsearch_values.length })}
                </div>
              </div>
              {availableSearchTags.length > 0 ? (
                <>
                  {visibleSearchTags.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto rounded-xl border border-[#063e8e]/10 bg-white p-2">
                      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                        {visibleSearchTags.map((item) => (
                          <label
                            key={item}
                            className="flex items-center gap-3 rounded-lg border border-[#063e8e]/10 bg-white px-3 py-2"
                          >
                            <Checkbox
                              checked={form.tagsearch_values.includes(item)}
                              onCheckedChange={(checked) =>
                                handleToggleSearchTag(item, checked === true)
                              }
                              className="border-[#063e8e]/30 data-[state=checked]:border-[#063e8e] data-[state=checked]:bg-[#063e8e]"
                            />
                            <span className="min-w-0 truncate text-sm text-gray-700">
                              {item}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-[#063e8e]/20 bg-white px-3 py-2 text-sm text-gray-700">
                      {t("noTagMatch")}
                    </p>
                  )}
                  {matchedSearchTagTotal > visibleSearchTags.length ? (
                    <p className="mt-2 text-sm text-gray-700">
                      {t("tagsShowing", { shown: visibleSearchTags.length, total: matchedSearchTagTotal })}
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="rounded-lg border border-dashed border-[#063e8e]/20 bg-white px-3 py-2 text-sm text-gray-700">
                  {t("noTags")}
                </p>
              )}
            </div>
          </div>
        </FormSection>

        <FormSection title={t("summary")}>
          <AdminRichTextEditor
            value={form.summary}
            onChange={(value) => handleField("summary", value)}
            placeholder={t("summaryPlaceholder")}
            minHeight={180}
          />
        </FormSection>

        <FormSection
          title={t("content")}
          description={t("contentDesc")}
        >
          <AdminPostContentEditor
            sections={form.post_content}
            onChange={(sections) => handleField("post_content", sections)}
          />
        </FormSection>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {isCreate ? (
            <p className="mr-auto text-sm text-gray-500">
              {draftSavedAt
                ? t("draftSavedAt", { time: formatDateTime(draftSavedAt) })
                : t("draftAuto")}
            </p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => setPreviewOpen(true)}
            className="border-[#063e8e]/15 bg-white text-[#063e8e] hover:bg-[#063e8e]/10"
          >
            <Eye className="mr-2 h-4 w-4" />
            {t("preview")}
          </Button>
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
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting
              ? tCommon("saving")
              : isCreate
                ? t("savePost")
                : t("updatePost")}
          </Button>
        </div>
      </form>

      <AdminImagePicker
        open={pickerOpen}
        selectedId={form.thumbnail?.id}
        onOpenChange={setPickerOpen}
        onSelect={handleThumbnailSelect}
      />

      <PostPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        form={form}
        pageConfigNames={selectedPageConfigNames}
      />

      <AlertDialog open={Boolean(draftToRestore)}>
        <AlertDialogContent className="border-[#063e8e]/15 bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-black">
              {t("restoreTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-700">
              {t.rich("restoreDesc", {
                time: draftToRestore ? formatDateTime(draftToRestore.savedAt) : "",
                hl: (chunks) => <span className="font-semibold text-[#063e8e]">{chunks}</span>,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={handleDiscardDraft}
              className="border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
            >
              {tCommon("no")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRestoreDraft}
              className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
            >
              {tCommon("yes")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {!isCreate && newsId && (
        <Can I="READ" a="POSTS">
          <PostHistoryViewer postId={newsId} />
        </Can>
      )}
    </div>
  );
}
