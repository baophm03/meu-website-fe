import { getApiV10Testimonial } from "@/api/endpoints/testimonial";
import type { Testimonial } from "@/api/models/testimonial";
import { resolveCmsFileUrl } from "@/utils/file";
import { testimonials, type SnapshotTestimonial } from "@/mockdata/home";

export interface FeedbackItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  rating: number;
  avatar: string | null;
}

/**
 * Fetch active testimonials for "What clients say about MeU", ordered by display_order asc.
 * EN fields fall back to VI content when empty. Falls back to the CMS snapshot
 * (src/mockdata/home.ts) when the API fails or returns nothing.
 */
export async function fetchTestimonials(locale: string): Promise<FeedbackItem[]> {
  const en = locale === "en";
  const toItems = (rows: SnapshotTestimonial[]) =>
    rows.map((row) => ({
      id: row.id,
      quote: (en && row.quote_en?.trim()) || row.quote,
      name: (en && row.author_name_en?.trim()) || row.author_name,
      role: (en && row.author_role_en?.trim()) || row.author_role || "",
      rating: row.rating ?? 5,
      avatar: row.avatar?.path ? resolveCmsFileUrl(row.avatar.path) : null,
    }));

  try {
    const response = await getApiV10Testimonial({
      page: 1,
      pageSize: 50,
      sortField: "display_order",
      sortOrder: "asc",
      filters: "is_active==true",
    });
    const rows = ((response?.responseData ?? {}) as unknown as { rows?: Testimonial[] }).rows ?? [];
    return toItems(rows.length > 0 ? rows : testimonials);
  } catch {
    return toItems(testimonials);
  }
}
