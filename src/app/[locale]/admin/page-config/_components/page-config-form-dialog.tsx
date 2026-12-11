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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import { fieldClassName, type PageConfigFormValues } from "./types";

const selectTriggerClassName =
	"rounded-xl border-[#063e8e]/15 bg-white text-gray-700 data-[placeholder]:text-gray-700 focus:ring-[#063e8e]/30";

const selectContentClassName = "border-[#063e8e]/15 bg-white text-gray-700";

const selectItemClassName = "text-gray-700 focus:bg-[#063e8e]/10 focus:text-[#063e8e]";

interface PageConfigFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	formValues: PageConfigFormValues;
	onFormValuesChange: React.Dispatch<React.SetStateAction<PageConfigFormValues>>;
	isSubmitting: boolean;
	onSubmit: () => void;
}

export function PageConfigFormDialog({
	open,
	onOpenChange,
	formValues,
	onFormValuesChange,
	isSubmitting,
	onSubmit,
}: PageConfigFormDialogProps) {
	const t = useTranslations("admin.pageConfig");
	const tCommon = useTranslations("admin.common");
	const setField = <K extends keyof PageConfigFormValues>(key: K, value: PageConfigFormValues[K]) =>
		onFormValuesChange((previous) => ({ ...previous, [key]: value }));
	const isEditing = Boolean(formValues.id);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="rounded-3xl border-[#063e8e]/15 bg-white text-gray-700 shadow-xl sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle className="text-[#063e8e]">
						{formValues.id ? t("editTitle") : t("addTitle")}
					</DialogTitle>
					<DialogDescription className="text-gray-700">
						{t("formDesc")}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-6 py-2 md:grid-cols-2">
					{/* Cột 1: thông tin nhận diện trang */}
					<div className="space-y-4">
						<div>
							<Label className="mb-1.5 block text-gray-700">
								{t("nameVi")} <span className="text-red-600">*</span>
							</Label>
							<Input
								value={formValues.name}
								onChange={(event) => setField("name", event.target.value)}
								placeholder={t("nameViPlaceholder")}
								className={fieldClassName}
							/>
						</div>

						<div>
							<Label className="mb-1.5 block text-gray-700">{t("nameEn")}</Label>
							<Input
								value={formValues.name_en}
								onChange={(event) => setField("name_en", event.target.value)}
								placeholder={t("nameEnPlaceholder")}
								className={fieldClassName}
							/>
						</div>

						<div>
							<Label className="mb-1.5 block text-gray-700">
								{t("path")} <span className="text-red-600">*</span>
							</Label>
							<Input
								value={formValues.path}
								onChange={(event) => setField("path", event.target.value)}
								disabled={isEditing}
								readOnly={isEditing}
								placeholder="/digital-transformation"
								className={
									isEditing
										? `${fieldClassName} font-mono cursor-not-allowed bg-gray-50 text-gray-500`
										: `${fieldClassName} font-mono`
								}
							/>
							<p className="mt-1 text-xs text-gray-500">
								{t("pathHint")}
							</p>
						</div>

						<div>
							<Label className="mb-1.5 block text-gray-700">{t("type")}</Label>
							<Select
								value={formValues.type}
								onValueChange={(value) => setField("type", value as PageConfigFormValues["type"])}
							>
								<SelectTrigger className={selectTriggerClassName}>
									<SelectValue />
								</SelectTrigger>
								<SelectContent className={selectContentClassName}>
									<SelectItem value="designed" className={selectItemClassName}>
										{t("typeDesigned")}
									</SelectItem>
									<SelectItem value="content" className={selectItemClassName}>
										{t("typeContent")}
									</SelectItem>
								</SelectContent>
							</Select>
							<p className="mt-1 text-xs text-gray-500">
								{t("typeHint")}
							</p>
						</div>
					</div>

					{/* Cột 2: mô tả */}
					<div className="space-y-4">
						<div>
							<Label className="mb-1.5 block text-gray-700">{t("descVi")}</Label>
							<Textarea
								value={formValues.description}
								onChange={(event) => setField("description", event.target.value)}
								placeholder={t("descViPlaceholder")}
								rows={4}
								className={fieldClassName}
							/>
						</div>

						<div>
							<Label className="mb-1.5 block text-gray-700">{t("descEn")}</Label>
							<Textarea
								value={formValues.description_en}
								onChange={(event) => setField("description_en", event.target.value)}
								placeholder={t("descEnPlaceholder")}
								rows={4}
								className={fieldClassName}
							/>
						</div>
					</div>
				</div>

				<div className="flex items-center justify-between rounded-2xl border border-[#063e8e]/10 bg-[#f8fbff] px-4 py-3">
					<div>
						<Label className="block text-gray-700">{t("active")}</Label>
						<p className="text-xs text-gray-500">{t("activeHint")}</p>
					</div>
					<Switch
						checked={formValues.is_active}
						onCheckedChange={(checked) => setField("is_active", checked)}
					/>
				</div>

				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isSubmitting}
						className="rounded-xl border-[#063e8e]/20 text-[#063e8e]"
					>
						{tCommon("cancel")}
					</Button>
					<Button
						type="button"
						onClick={onSubmit}
						disabled={isSubmitting}
						className="rounded-xl bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
					>
						{isSubmitting ? tCommon("saving") : t("save")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

