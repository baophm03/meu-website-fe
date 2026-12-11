"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import { fieldClassName, normalizeKey } from "./utils";
import type { ContactInfoFormValues } from "./types";

interface ContactInfoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formValues: ContactInfoFormValues;
  onFormValuesChange: React.Dispatch<React.SetStateAction<ContactInfoFormValues>>;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function ContactInfoFormDialog({
  open,
  onOpenChange,
  formValues,
  onFormValuesChange,
  isSubmitting,
  onSubmit,
}: ContactInfoFormDialogProps) {
  const t = useTranslations("admin.website.contactInfo");
  const tWebsite = useTranslations("admin.website");
  const tCommon = useTranslations("admin.common");
  const normalized = normalizeKey(formValues.key);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-[#063e8e]/15 bg-white text-gray-700 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-[#063e8e]">
            {formValues.id ? t("editTitle") : t("addTitle")}
          </DialogTitle>
          <DialogDescription className="text-gray-700">
            {t.rich("formDesc", {
              code: (chunks) => <code className="rounded bg-[#063e8e]/[0.06] px-1">{chunks}</code>,
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="mb-1.5 block text-gray-700">
              {t("key")} <span className="text-red-600">*</span>
            </Label>
            <Input
              value={formValues.key}
              onChange={(event) =>
                onFormValuesChange((previous) => ({ ...previous, key: event.target.value }))
              }
              placeholder={t("keyPlaceholder")}
              disabled={!!formValues.id}
              className={fieldClassName}
            />
            {normalized ? (
              <p className="mt-1.5 text-xs text-gray-500">
                {t.rich("savedAs", {
                  key: normalized,
                  code: (chunks) => <code className="font-mono">{chunks}</code>,
                })}
              </p>
            ) : null}
          </div>

          <div>
            <Label className="mb-1.5 block text-gray-700">{t("value")}</Label>
            <Textarea
              value={formValues.value}
              onChange={(event) =>
                onFormValuesChange((previous) => ({ ...previous, value: event.target.value }))
              }
              placeholder={t("valuePlaceholder")}
              rows={3}
              className={fieldClassName}
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-gray-700">{tWebsite("displayOrder")}</Label>
            <Input
              type="number"
              value={formValues.display_order}
              onChange={(event) =>
                onFormValuesChange((previous) => ({ ...previous, display_order: event.target.value }))
              }
              className={fieldClassName}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#063e8e]/15 px-4 py-3">
            <Label className="text-gray-700">{tWebsite("showOnWebsite")}</Label>
            <Switch
              checked={formValues.is_active}
              onCheckedChange={(checked) =>
                onFormValuesChange((previous) => ({ ...previous, is_active: checked }))
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
            onClick={() => onOpenChange(false)}
          >
            {tCommon("cancel")}
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
            onClick={() => void onSubmit()}
          >
            {isSubmitting ? tCommon("saving") : formValues.id ? tCommon("update") : tWebsite("addNew")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
