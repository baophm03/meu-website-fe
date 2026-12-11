"use client";

import { useTranslations } from "next-intl";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";

import type { PageConfig } from "./types";

interface PageConfigDeleteDialogProps {
	target: PageConfig | null;
	onTargetChange: (target: PageConfig | null) => void;
	onConfirm: () => void;
}

export function PageConfigDeleteDialog({
	target,
	onTargetChange,
	onConfirm,
}: PageConfigDeleteDialogProps) {
	const t = useTranslations("admin.pageConfig");
	return (
		<AdminDeleteDialog
			open={!!target}
			title={t("deleteTitle")}
			description={
				target ? (
					t.rich("deleteConfirm", {
						name: target.name,
						path: target.path,
						b: (chunks) => <strong>{chunks}</strong>,
						code: (chunks) => <span className="font-mono">{chunks}</span>,
					})
				) : (
					""
				)
			}
			onOpenChange={(open) => {
				if (!open) {
					onTargetChange(null);
				}
			}}
			onConfirm={() => void onConfirm()}
		/>
	);
}
