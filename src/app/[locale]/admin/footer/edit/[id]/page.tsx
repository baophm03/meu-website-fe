"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ArrowLeft, Loader2, Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getGetApiV10FooterQueryKey,
  useGetApiV10FooterId,
  usePostApiV10Footer,
  usePutApiV10FooterId,
} from "@/api/endpoints/footer";
import type { Footer } from "@/api/models/footer";
import type { FooterMutate } from "@/api/models/footerMutate";
import { useFooterForm } from "../../_hooks/use-footer-form";
import { FooterEditor } from "../../_components/footer-editor";

const FOOTER_CREATE_ID = "00000000-0000-0000-0000-000000000000";

export default function FooterFormPage() {
  const t = useTranslations("admin.footer");
  const tCommon = useTranslations("admin.common");
  const uiLocale = useLocale();
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);
  const isEdit = id !== FOOTER_CREATE_ID;

  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  const {
    formData,
    setFormData,
    loadFromApi,
    addColumn,
    removeColumn,
    updateColumnTitle,
    addRow,
    removeRow,
    addElement,
    removeElement,
    updateElement,
    moveColumn,
    moveRow,
    moveElement,
    getSubmitData,
  } = useFooterForm();

  const { data: footerRes, isFetching } = useGetApiV10FooterId(id, {
    query: { enabled: isEdit },
  });
  const createFooter = usePostApiV10Footer();
  const updateFooter = usePutApiV10FooterId();

  const footer = (footerRes as { responseData?: Footer } | undefined)?.responseData ?? null;
  const loading = isEdit && isFetching;

  useEffect(() => {
    if (footer) {
      loadFromApi(footer);
    }
  }, [footer, loadFromApi]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = getSubmitData() as FooterMutate;
      if (isEdit) {
        await updateFooter.mutateAsync({ id, data: payload });
        toast.success(t("updated"));
      } else {
        await createFooter.mutateAsync({ data: payload });
        toast.success(t("created"));
      }
      await queryClient.invalidateQueries({ queryKey: getGetApiV10FooterQueryKey() });
      router.push("/admin/footer");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : isEdit
            ? t("updateFailed")
            : t("createFailed")
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-[#063e8e]" />
      </div>
    );
  }

  if (isEdit && !footer) {
    return (
      <Card>
        <div className="p-8 text-center text-slate-500">
          {t("notFound")}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between p-6">
          <div>
            <h1 className="text-2xl font-bold">{isEdit ? t("editTitle") : t("createTitle")}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {isEdit && footer ? (
                t.rich("meta", {
                  language: footer.language ?? "",
                  time: footer.created_at
                    ? new Date(footer.created_at).toLocaleString(uiLocale === "en" ? "en-US" : "vi-VN")
                    : "-",
                  lang: (chunks) => <span className="font-semibold uppercase">{chunks}</span>,
                })
              ) : (
                t("structureHint")
              )}
            </p>
          </div>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/footer")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {tCommon("back")}
          </Button>
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FooterEditor
          columns={formData.columns}
          language={formData.language}
          is_active={formData.is_active}
          onLanguageChange={(lang) => setFormData({ ...formData, language: lang })}
          onActiveChange={(v) => setFormData({ ...formData, is_active: v })}
          onAddColumn={addColumn}
          onRemoveColumn={removeColumn}
          onMoveColumn={moveColumn}
          onUpdateColumnTitle={updateColumnTitle}
          onAddRow={addRow}
          onRemoveRow={removeRow}
          onMoveRow={moveRow}
          onAddElement={addElement}
          onRemoveElement={removeElement}
          onMoveElement={moveElement}
          onUpdateElement={updateElement}
        />

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/footer")}>
            {tCommon("cancel")}
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
          >
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : isEdit ? (
              <Save className="mr-2 h-4 w-4" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            {isEdit ? t("update") : t("create")}
          </Button>
        </div>
      </form>
    </div>
  );
}
