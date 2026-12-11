"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { getApiV10Post } from "@/api/endpoints/post";
import useAuthStore from "@/store/useAuthStore";
import type { PublicPost } from "@/utils/public-posts";
import PostCard from "../../_components/post-card";
import NewsSectionHead from "../../_components/news-section-head";
import { Section } from "../../_components/page-sections";

const PAGE_SIZE = 12;

/**
 * Turns a raw search term into a sequelize-api-paginate filter string.
 * Strips characters that would break the filter syntax (`,` `|` `@` `=`).
 */
const searchFiltersOf = (query: string) => {
	const safe = query.replace(/[,|@=]/g, " ").trim();
	return `title@=${safe}|summary@=${safe},is_active==true,is_hidden==false`;
};

/**
 * Live post search results for `/search?q=...` - reuses the news listing
 * design (section head + post card grid + infinite scroll).
 */
export default function SearchResults() {
	const searchParams = useSearchParams();
	const locale = useLocale();
	const t = useTranslations("pages.search");
	const postsT = useTranslations("pages.insights.posts");
	const isVi = locale === "vi";

	const rawQuery = searchParams.get("q") ?? "";
	const query = rawQuery.trim();

	const [posts, setPosts] = useState<PublicPost[]>([]);
	const [total, setTotal] = useState(0);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(false);
	const [failed, setFailed] = useState(false);
	const sentinelRef = useRef<HTMLDivElement | null>(null);

	const fetchPage = useCallback(
		async (targetPage: number, term: string) => {
			setLoading(true);
			setFailed(false);
			try {
				const token = useAuthStore.getState().appAccessToken;
				const res = await getApiV10Post(
					{
						language: isVi ? "vi" : "en",
						page: targetPage,
						pageSize: PAGE_SIZE,
						sortField: "published_at",
						sortOrder: "desc",
						filters: searchFiltersOf(term),
					},
					// Pass the Authorization header through to the API when a session exists.
					token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
				);
				const data = res?.responseData as { rows?: PublicPost[]; count?: number } | undefined;
				const rows = Array.isArray(data?.rows) ? data.rows : [];
				const count = Number(data?.count ?? rows.length);
				setTotal(Number.isFinite(count) ? count : rows.length);
				setPosts((previous) => {
					if (targetPage === 1) return rows;
					const seen = new Set(previous.map((item) => item.id));
					return [...previous, ...rows.filter((item) => item.id && !seen.has(item.id))];
				});
				setPage(targetPage);
			} catch {
				setFailed(true);
			} finally {
				setLoading(false);
			}
		},
		[isVi],
	);

	// Refetch whenever the `q` search param changes.
	useEffect(() => {
		if (!query) {
			setPosts([]);
			setTotal(0);
			setPage(1);
			setFailed(false);
			return;
		}
		void fetchPage(1, query);
	}, [query, fetchPage]);

	const hasMore = posts.length < total;

	// Infinite scroll - same pattern as PostGridInfinite.
	useEffect(() => {
		const node = sentinelRef.current;
		if (!node || !hasMore || loading || !query) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) void fetchPage(page + 1, query);
			},
			{ rootMargin: "600px 0px" },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, [fetchPage, hasMore, loading, page, query]);

	return (
		<Section variant="light" className="py-12 sm:py-16 lg:py-20">
			{query ? (
				<NewsSectionHead
					eyebrow={t("resultsEyebrow")}
					title={t("resultCount", { total: loading && page === 1 ? "…" : total, query })}
				/>
			) : (
				<NewsSectionHead eyebrow={t("resultsEyebrow")} title={t("hero.title")} />
			)}

			{!query ? (
				<p className="flex items-center gap-3 rounded-lg border border-border bg-card px-6 py-10 text-center justify-center text-muted-foreground">
					<Search aria-hidden="true" className="h-4 w-4" />
					{t("prompt")}
				</p>
			) : posts.length === 0 && !loading && !failed ? (
				<p className="rounded-lg border border-border bg-card px-6 py-12 text-center text-muted-foreground">
					{t("empty")}
				</p>
			) : failed && posts.length === 0 ? (
				<p className="rounded-lg border border-border bg-card px-6 py-12 text-center text-muted-foreground">
					{t("error")}
				</p>
			) : (
				<>
					<div className="grid gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
						{posts.map((post) => (
							<PostCard
								key={post.id}
								post={post}
								isVi={isVi}
								readMore={postsT("readMore")}
								tone="light"
								linkSuffix="?type=posts"
							/>
						))}
					</div>
					{loading ? (
						<div aria-hidden="true" className="mt-10 flex justify-center">
							<span className="inline-block size-7 animate-spin rounded-full border-2 border-border border-t-primary" />
						</div>
					) : null}
					<div ref={sentinelRef} aria-hidden="true" />
					{!loading && hasMore ? (
						<div className="mt-10 flex justify-center">
							<button
								type="button"
								onClick={() => void fetchPage(page + 1, query)}
								className={cn(
									"inline-flex h-11 items-center gap-2 border px-6 text-[13px] font-semibold uppercase tracking-[0.08em]",
									"border-border text-foreground transition hover:border-primary hover:text-primary",
								)}
							>
								{t("loadMore")}
							</button>
						</div>
					) : null}
				</>
			)}
		</Section>
	);
}
