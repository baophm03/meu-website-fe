import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "../_components/page-sections";
import SearchResults from "./_components/search-results";

/**
 * Post search page - reads the `q` search param and lists matching posts
 * in the same visual style as the news listing pages.
 */
export default async function SearchPage({ slug }: { slug: string[] }) {
	const t = await getTranslations("pages.search");

	return (
		<div className="bg-background text-foreground">
			<PageHero eyebrow={t("hero.eyebrow")} title={t("hero.title")} summary={t("hero.summary")} />
			<Suspense fallback={null}>
				<SearchResults />
			</Suspense>
		</div>
	);
}
