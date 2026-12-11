"use client";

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
    label: "Tiếng Việt",
    name: { key: "author_name", label: "Tên khách hàng", placeholder: "vd: Nguyễn Minh Anh", required: true },
    role: { key: "author_role", label: "Chức vụ · Đơn vị", placeholder: "vd: Giám đốc vận hành · Doanh nghiệp bán lẻ" },
    quote: { key: "quote", label: "Nội dung đánh giá", placeholder: "Chia sẻ của khách hàng...", required: true },
  },
  en: {
    label: "English",
    name: { key: "author_name_en", label: "Client name", placeholder: "e.g. Minh Anh Nguyen" },
    role: { key: "author_role_en", label: "Role · Organization", placeholder: "e.g. Operations Director · Retail business" },
    quote: { key: "quote_en", label: "Testimonial", placeholder: "What the client says..." },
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
  const setField = (key: TextField, value: string) =>
    onFormValuesChange((previous) => ({ ...previous, [key]: value }));

  const requiredMark = <span className="text-red-600">*</span>;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-[#063e8e]/15 bg-white text-gray-700 shadow-xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[#063e8e]">
            {formValues.id ? "Chỉnh sửa đánh giá" : "Thêm đánh giá"}
          </DialogTitle>
          <DialogDescription className="text-gray-700">
            Nhận xét của khách hàng hiển thị ở mục &quot;What clients say about MeU&quot; trên trang chủ.
            Bản tiếng Anh để trống sẽ dùng nội dung tiếng Việt.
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
                  {config.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {Object.entries(LOCALE_FIELDS).map(([locale, config]) => (
              <TabsContent key={locale} value={locale} className="space-y-4">
                {[config.name, config.role].map((field) => (
                  <div key={field.key}>
                    <Label className="mb-1.5 block text-gray-700">
                      {field.label} {"required" in field && field.required ? requiredMark : null}
                    </Label>
                    <Input
                      value={formValues[field.key]}
                      onChange={(event) => setField(field.key, event.target.value)}
                      placeholder={field.placeholder}
                      maxLength={255}
                      className={fieldClassName}
                    />
                  </div>
                ))}
                <div>
                  <Label className="mb-1.5 block text-gray-700">
                    {config.quote.label} {"required" in config.quote && config.quote.required ? requiredMark : null}
                  </Label>
                  <Textarea
                    value={formValues[config.quote.key]}
                    onChange={(event) => setField(config.quote.key, event.target.value)}
                    placeholder={config.quote.placeholder}
                    rows={5}
                    className={fieldClassName}
                  />
                </div>
              </TabsContent>
            ))}
          </Tabs>

          <AdminImageField
            label="Ảnh đại diện (không bắt buộc)"
            value={formValues.avatar_id}
            onChange={(avatarId) => onFormValuesChange((previous) => ({ ...previous, avatar_id: avatarId }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-gray-700">Số sao (1 - 5)</Label>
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
              <Label className="mb-1.5 block text-gray-700">Thứ tự hiển thị</Label>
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
            <Label className="text-gray-700">Hiển thị trên website</Label>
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
            Hủy
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
            onClick={() => void onSubmit()}
          >
            {isSubmitting ? "Đang lưu..." : formValues.id ? "Cập nhật" : "Thêm mới"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
