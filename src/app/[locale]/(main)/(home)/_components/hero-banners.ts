import { getApiV10Banner } from "@/api/endpoints/banner";
import type { Banner } from "@/api/models/banner";
import { resolveCmsFileUrl } from "@/utils/file";
import { heroBanners, type SnapshotBanner } from "@/mockdata/home";

export interface HeroBannerSlide {
  id: string;
  title: string | null;
  description: string | null;
  image: string | null;
}

const toSlides = (rows: SnapshotBanner[], locale: string): HeroBannerSlide[] =>
  rows.map((row) => ({
    id: row.id,
    title: (locale === "en" ? row.title_en?.trim() || row.title?.trim() : row.title?.trim()) || null,
    description:
      (locale === "en"
        ? row.description_en?.trim() || row.description?.trim()
        : row.description?.trim()) || null,
    image: row.image?.path ? resolveCmsFileUrl(row.image.path) : "/images/hero/hero-1.jpg",
  }));

/**
 * Fetch active hero banners (no-hook style - plain async function from orval).
 * Banners are ordered by display_order asc; inactive ones are filtered server-side.
 * Title/description are locale-aware: falls back to VI content when EN is empty.
 * Falls back to the CMS snapshot (src/mockdata/home.ts) when the API fails or returns nothing.
 */
export async function fetchHeroBanners(locale: string): Promise<HeroBannerSlide[]> {
  try {
    const response = await getApiV10Banner({
      page: 1,
      pageSize: 50,
      sortField: "display_order",
      sortOrder: "asc",
      filters: "is_active==true",
    });

    const result = (response?.responseData ?? {}) as unknown as { rows?: Banner[] };
    const rows = result.rows ?? [];
    return toSlides(rows.length > 0 ? rows : heroBanners, locale);
  } catch {
    return toSlides(heroBanners, locale);
  }
}
