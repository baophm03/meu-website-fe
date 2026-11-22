"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";

export function SearchDropdown({ onClose }: { onClose: () => void }) {
	const t = useTranslations();
	const router = useRouter();
	const [value, setValue] = useState("");

	const submit = (event: FormEvent) => {
		event.preventDefault();
		const q = value.trim();
		if (!q) return;
		onClose();
		router.push({ pathname: "/search", query: { q } });
	};

	return (
		<div className="absolute inset-x-0 top-full border-b border-border bg-background shadow-lg">
			<form onSubmit={submit} className="container flex w-full items-center gap-3 py-4" role="search">
				<Search aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />
				<input
					autoFocus
					type="search"
					value={value}
					onChange={(event) => setValue(event.target.value)}
					placeholder={t("actions.searchPlaceholder")}
					aria-label={t("actions.search")}
					className="h-11 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground/70"
				/>
				<button
					type="submit"
					className="rounded-md bg-primary px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-primary/90"
				>
					{t("actions.search")}
				</button>
				<button
					type="button"
					onClick={onClose}
					className="rounded-md px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground hover:bg-muted"
				>
					Esc
				</button>
			</form>
		</div>
	);
}
