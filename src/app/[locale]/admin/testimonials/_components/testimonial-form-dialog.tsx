"use client";

import { useTranslations } from "next-intl";
import { AdminImageField } from "@/components/admin/image-field";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import type { TestimonialFormValues } from "./types";
import { fieldClassName } from "./utils";

interface TestimonialFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formValues: TestimonialFormValues;
  onFormValuesChange: React.Dispatch<React.SetStateAction<TestimonialFormValues>>;
  isSubmitting: boolean;
  onSubmit: () => void;
}

type TextField = Exclude<keyof TestimonialFormValues, "id" | "avatar_id" | "is_active">;

const LOCALE_FIELDS = {
  vi: {
    label: "languageVi",
    name: { key: "author_name", label: "viName", placeholder: "viNamePlaceholder", required: true },
    role: { key: "author_role", label: "viRole", placeholder: "viRolePlaceholder" },
    quote: { key: "quote", label: "viQuote", placeholder: "viQuotePlaceholder", required: true },
  },
  en: {
    label: "languageEn",
    name: { key: "author_name_en", label: "enName", placeholder: "enNamePlaceholder" },
    role: { key: "author_role_en", label: "enRole", placeholder: "enRolePlaceholder" },
    quote: { key: "quote_en", label: "enQuote", placeholder: "enQuotePlaceholder" },
  },
} as const satisfies Record<
  string,
  { label: string } & Record<
    "name" | "role" | "quote",
    { key: TextField; label: string; placeholder: string; required?: boolean }
  >
>;

export function TestimonialFormDialog({
  open,
  onOpenChange,
  formValues,
  onFormValuesChange,
  isSubmitting,
  onSubmit,
}: TestimonialFormDialogProps) {
  const t = useTranslations("admin.testimonials");
  const tWebsite = useTranslations("admin.website");
  const tCommon = useTranslations("admin.common");
  const setField = (key: TextField, value: string) =>
    onFormValuesChange((previous) => ({ ...previous, [key]: value }));

  const requiredMark = <span className="text-red-600">*</span>;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-[#063e8e]/15 bg-white text-gray-700 shadow-xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[#063e8e]">
            {formValues.id ? t("editTitle") : t("addTitle")}
          </DialogTitle>
          <DialogDescription className="text-gray-700">
            {t("formDesc")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <Tabs defaultValue="vi">
            <TabsList className="mb-4 h-auto rounded-2xl bg-[#eaf2ff] p-1.5">
              {Object.entries(LOCALE_FIELDS).map(([locale, config]) => (
                <TabsTrigger
                  key={locale}
                  value={locale}
                  className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-[#063e8e]"
                >
                  {tCommon(config.label)}
                </TabsTrigger>
              ))}
            </TabsList>

            {Object.entries(LOCALE_FIELDS).map(([locale, config]) => (
              <TabsContent key={locale} value={locale} className="space-y-4">
                {[config.name, config.role].map((field) => (
                  <div key={field.key}>
                    <Label className="mb-1.5 block text-gray-700">
                      {t(`fields.${field.label}`)} {"required" in field && field.required ? requiredMark : null}
                    </Label>
                    <Input
                      value={formValues[field.key]}
                      onChange={(event) => setField(field.key, event.target.value)}
                      placeholder={t(`fields.${field.placeholder}`)}
                      maxLength={255}
                      className={fieldClassName}
                    />
                  </div>
                ))}
                <div>
                  <Label className="mb-1.5 block text-gray-700">
                    {t(`fields.${config.quote.label}`)} {"required" in config.quote && config.quote.required ? requiredMark : null}
                  </Label>
                  <Textarea
                    value={formValues[config.quote.key]}
                    onChange={(event) => setField(config.quote.key, event.target.value)}
                    placeholder={t(`fields.${config.quote.placeholder}`)}
                    rows={5}
                    className={fieldClassName}
                  />
                </div>
              </TabsContent>
            ))}
          </Tabs>

          <AdminImageField
            label={t("avatar")}
            value={formValues.avatar_id}
            onChange={(avatarId) => onFormValuesChange((previous) => ({ ...previous, avatar_id: avatarId }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-gray-700">{t("rating")}</Label>
              <Input
                type="number"
                min={1}
                max={5}
                value={formValues.rating}
                onChange={(event) => setField("rating", event.target.value)}
                className={fieldClassName}
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-gray-700">{tWebsite("displayOrder")}</Label>
              <Input
                type="number"
                min={0}
                value={formValues.display_order}
                onChange={(event) => setField("display_order", event.target.value)}
                className={fieldClassName}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#063e8e]/15 px-4 py-3">
            <Label className="text-gray-700">{tWebsite("showOnWebsite")}</Label>
            <Switch
              checked={formValues.is_active}
              onCheckedChange={(checked) => onFormValuesChange((previous) => ({ ...previous, is_active: checked }))}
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
