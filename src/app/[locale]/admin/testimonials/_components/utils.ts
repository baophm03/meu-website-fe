import { getApiV10Testimonial } from "@/api/endpoints/testimonial";
import type { GetApiV10TestimonialParams } from "@/api/models/getApiV10TestimonialParams";
import type { Testimonial } from "@/api/models/testimonial";

export const fieldClassName =
  "rounded-xl border-[#063e8e]/15 bg-white text-gray-700 placeholder:text-gray-700 focus-visible:ring-[#063e8e]/30";

export interface TestimonialListResult {
  rows: Testimonial[];
  count: number;
}

export const fetchTestimonials = async (params: GetApiV10TestimonialParams): Promise<TestimonialListResult> => {
  const response = await getApiV10Testimonial(params);
  const responseData = (response?.responseData ?? {}) as Partial<TestimonialListResult>;
  return { rows: responseData.rows ?? [], count: responseData.count ?? 0 };
};

export const buildTestimonialFilters = (keyword: string): string | undefined =>
  keyword
    ? `author_name@=${keyword}|author_name_en@=${keyword}|author_role@=${keyword}|quote@=${keyword}|quote_en@=${keyword}`
    : undefined;

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
