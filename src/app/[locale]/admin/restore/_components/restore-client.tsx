"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, DatabaseBackup, FileJson, Loader2, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { useGetApiV10RestoreId, usePostApiV10Restore } from "@/api/endpoints/restore";
import type { ApiResponse } from "@/api/models/apiResponse";
import type { PostApiV10RestoreBodyDryRun } from "@/api/models/postApiV10RestoreBodyDryRun";
import type { ErrorType } from "@/api/mutator/custom-client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
	Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

interface RestoreJobState {
	id: string;
	file_name: string;
	status: "running" | "completed" | "failed";
	total: number;
	processed: number;
	created: number;
	skipped: number;
	tags_created: number;
	files_created: number;
	per_path: Record<string, { created: number; skipped: number }>;
	errors: Array<{ slug: string; message: string }>;
	started_at: string;
	finished_at?: string;
}

interface DryRunReport {
	dry_run: true;
	file_name: string;
	posts: number;
	tags: number;
	page_paths_resolved: Record<string, string>;
	warnings: string[];
	posts_per_path: Record<string, number>;
}

const POLL_INTERVAL_MS = 1500;

const formatBytes = (bytes?: number) => {
	if (!bytes && bytes !== 0) return "";
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const extractApiError = (error: unknown, fallback: string): string => {
	const axiosError = error as ErrorType<ApiResponse>;
	return axiosError?.response?.data?.message || axiosError?.message || fallback;
};

export default function RestoreClient() {
	const t = useTranslations("admin.restore");
	const inputRef = useRef<HTMLInputElement | null>(null);
	const notifiedJobRef = useRef<string | null>(null);
	const [file, setFile] = useState<File | null>(null);
	const [dryRun, setDryRun] = useState(false);
	const [jobId, setJobId] = useState<string | null>(null);
	// State job trả về ngay từ POST (hiển thị trước lần poll đầu tiên)
	const [initialJob, setInitialJob] = useState<RestoreJobState | null>(null);
	const [dryReport, setDryReport] = useState<DryRunReport | null>(null);
	const [submitError, setSubmitError] = useState<string | null>(null);

	// -- Hooks orval gen --
	const startRestore = usePostApiV10Restore();
	const jobQuery = useGetApiV10RestoreId(jobId ?? "", {
		query: {
			enabled: !!jobId,
			refetchInterval: (query) => {
				const status = (query.state.data?.responseData as RestoreJobState | undefined)?.status;
				return status === "running" ? POLL_INTERVAL_MS : false;
			},
		},
	});

	// -- State derive từ query - không copy vào state --
	const polledJob = jobQuery.data?.responseData as RestoreJobState | undefined;
	const job = polledJob ?? (jobId ? initialJob : null);
	const finished = job?.status === "completed" || job?.status === "failed";
	const running = startRestore.isPending || job?.status === "running";
	const progressPercent = job && job.total > 0 ? Math.round((job.processed / job.total) * 100) : 0;

	const pollError = jobQuery.error as ErrorType<ApiResponse> | null;
	const pollNotFound = !!pollError && pollError?.response?.status === 404;
	const failedMessage = pollError
		? pollNotFound
			? t("jobNotFound")
			: extractApiError(pollError, t("unknownError"))
		: submitError;

	// -- Toast khi job kết thúc (chỉ 1 lần mỗi job) --
	useEffect(() => {
		if (!job || (job.status !== "completed" && job.status !== "failed")) return;
		const key = `${job.id}:${job.status}`;
		if (notifiedJobRef.current === key) return;
		notifiedJobRef.current = key;
		if (job.status === "completed") {
			toast.success(
				job.errors.length
					? t("completedWithErrors", { created: job.created, skipped: job.skipped, errors: job.errors.length })
					: t("completed", { created: job.created, skipped: job.skipped }),
			);
		} else {
			toast.error(t("jobFailed"));
		}
	}, [job, t]);

	const pickFile = (event: React.ChangeEvent<HTMLInputElement>) => {
		const selected = event.target.files?.[0] ?? null;
		setFile(selected);
		event.target.value = "";
	};

	const resetAll = () => {
		setFile(null);
		setJobId(null);
		setInitialJob(null);
		setDryReport(null);
		setSubmitError(null);
		notifiedJobRef.current = null;
	};

	// -- Gửi file (dry-run hoặc bắt đầu job) --
	const handleSubmit = async () => {
		if (!file) {
			toast.error(t("fileRequired"));
			return;
		}
		setJobId(null);
		setInitialJob(null);
		setDryReport(null);
		setSubmitError(null);
		notifiedJobRef.current = null;

		try {
			const res = await startRestore.mutateAsync({
				data: {
					file,
					dry_run: (dryRun ? "true" : "false") as PostApiV10RestoreBodyDryRun,
				},
			});

			const data = res.responseData;
			if (!data) {
				setSubmitError(res.message || t("invalidResponse"));
				return;
			}
			if (data.dry_run === true) {
				setDryReport(data as unknown as DryRunReport);
				toast.success(t("dryRunOk"));
				return;
			}
			const jobState = data as unknown as RestoreJobState;
			setInitialJob(jobState);
			setJobId(jobState.id);
			toast.success(t("started"));
		} catch (error) {
			const message = extractApiError(error, t("unknownError"));
			setSubmitError(message);
			toast.error(message);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-1">
				<h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
					<DatabaseBackup className="h-6 w-6" />
					{t("title")}
				</h1>
				<p className="text-sm text-muted-foreground">
					{t("subtitle")}
				</p>
			</div>

			<Alert>
				<AlertCircle className="h-4 w-4" />
				<AlertTitle>{t("noteTitle")}</AlertTitle>
				<AlertDescription>
					{t.rich("note", { b: (chunks) => <strong>{chunks}</strong> })}
				</AlertDescription>
			</Alert>

			<Card>
				<CardContent className="space-y-5 p-6">
					<input
						ref={inputRef}
						type="file"
						accept=".json,application/json"
						className="hidden"
						onChange={pickFile}
						disabled={running}
					/>

					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex items-center gap-3">
							<Button
								type="button"
								variant="outline"
								onClick={() => inputRef.current?.click()}
								disabled={running}
							>
								<FileJson className="mr-2 h-4 w-4" />
								{t("chooseFile")}
							</Button>
							{file ? (
								<span className="text-sm text-muted-foreground">
									<span className="font-medium text-foreground">{file.name}</span>
									{" · "}
									{formatBytes(file.size)}
								</span>
							) : (
								<span className="text-sm text-muted-foreground">{t("noFile")}</span>
							)}
						</div>

						<div className="flex items-center gap-2">
							<Checkbox
								id="restore-dry-run"
								checked={dryRun}
								onCheckedChange={(checked) => setDryRun(checked === true)}
								disabled={running}
							/>
							<Label htmlFor="restore-dry-run" className="cursor-pointer text-sm">
								{t("dryRun")}
							</Label>
						</div>
					</div>

					<div className="flex flex-wrap items-center gap-3">
						<Button
							type="button"
							onClick={() => { void handleSubmit(); }}
							disabled={!file || running}
							className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
						>
							{startRestore.isPending ? (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							) : (
								<Upload className="mr-2 h-4 w-4" />
							)}
							{dryRun ? t("checkFile") : t("start")}
						</Button>
						{(finished || dryReport || failedMessage) && (
							<Button type="button" variant="ghost" onClick={resetAll} disabled={running}>
								<RotateCcw className="mr-2 h-4 w-4" />
								{t("reset")}
							</Button>
						)}
					</div>

					{job && job.status === "running" && (
						<div className="space-y-2 rounded-xl border border-dashed p-4">
							<div className="flex items-center justify-between text-sm">
								<span className="flex items-center gap-2 font-medium">
									<Loader2 className="h-4 w-4 animate-spin" />
									{t("importing", { processed: job.processed, total: job.total })}
								</span>
								<span className="text-muted-foreground">{progressPercent}%</span>
							</div>
							<Progress value={progressPercent} />
						</div>
					)}
				</CardContent>
			</Card>

			{failedMessage && (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>{t("errorTitle")}</AlertTitle>
					<AlertDescription>{failedMessage}</AlertDescription>
				</Alert>
			)}

			{dryReport && (
				<Card>
					<CardContent className="space-y-4 p-6">
						<div className="flex items-center gap-2 text-lg font-semibold">
							<CheckCircle2 className="h-5 w-5 text-green-600" />
							{t("dryRunValid")}
						</div>
						<div className="grid gap-3 sm:grid-cols-3">
							<StatBox label={t("posts")} value={dryReport.posts} />
							<StatBox label={t("tags")} value={dryReport.tags} />
							<StatBox label={t("targetPages")} value={Object.keys(dryReport.posts_per_path).length} />
						</div>
						<PerPathTable
							rows={Object.entries(dryReport.posts_per_path).map(([path, count]) => ({ path, created: count, skipped: 0 }))}
							dryRunCaption={t("willImport")}
						/>
						{dryReport.warnings.length > 0 && (
							<div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
								<p className="mb-2 text-sm font-semibold text-amber-800">
									{t("warnings", { count: dryReport.warnings.length })}
								</p>
								<ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-5 text-xs text-amber-700">
									{dryReport.warnings.map((warning) => (
										<li key={warning}>{warning}</li>
									))}
								</ul>
							</div>
						)}
					</CardContent>
				</Card>
			)}

			{job && finished && (
				<Card>
					<CardContent className="space-y-4 p-6">
						<div className="flex items-center gap-2 text-lg font-semibold">
							{job.status === "completed" ? (
								<>
									<CheckCircle2 className="h-5 w-5 text-green-600" />
									{t("done")}
								</>
							) : (
								<>
									<AlertCircle className="h-5 w-5 text-red-600" />
									{t("failed")}
								</>
							)}
						</div>
						<div className="grid gap-3 sm:grid-cols-4">
							<StatBox label={t("created")} value={job.created} tone="green" />
							<StatBox label={t("skippedExisting")} value={job.skipped} />
							<StatBox label={t("tagsCreated")} value={job.tags_created} />
							<StatBox label={t("thumbnailsCreated")} value={job.files_created} />
						</div>
						<PerPathTable
							rows={Object.entries(job.per_path).map(([path, v]) => ({ path, created: v.created, skipped: v.skipped }))}
						/>
						{job.errors.length > 0 && (
							<div className="rounded-xl border border-red-200 bg-red-50 p-4">
								<p className="mb-2 text-sm font-semibold text-red-800">
									{t("errors", { count: job.errors.length })}
								</p>
								<ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-5 text-xs text-red-700">
									{job.errors.map((error) => (
										<li key={error.slug}>
											<span className="font-medium">{error.slug}</span>: {error.message}
										</li>
									))}
								</ul>
							</div>
						)}
					</CardContent>
				</Card>
			)}
		</div>
	);
}

function StatBox({ label, value, tone }: { label: string; value: number; tone?: "green" }) {
	return (
		<div className="rounded-2xl border p-4">
			<p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
			<p className={`text-2xl font-bold ${tone === "green" ? "text-green-600" : "text-foreground"}`}>
				{value.toLocaleString("vi-VN")}
			</p>
		</div>
	);
}

function PerPathTable({
	rows,
	dryRunCaption,
}: {
	rows: Array<{ path: string; created: number; skipped: number }>;
	dryRunCaption?: string;
}) {
	const t = useTranslations("admin.restore");
	const numberLocale = useLocale() === "en" ? "en-US" : "vi-VN";
	const createdLabel = dryRunCaption ?? t("created");
	return (
		<div className="rounded-2xl border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("targetPage")}</TableHead>
						<TableHead className="text-right">{createdLabel}</TableHead>
						<TableHead className="text-right">{t("skipped")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.map((row) => (
						<TableRow key={row.path}>
							<TableCell className="font-medium">{row.path}</TableCell>
							<TableCell className="text-right">{row.created.toLocaleString(numberLocale)}</TableCell>
							<TableCell className="text-right text-muted-foreground">{row.skipped.toLocaleString(numberLocale)}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
