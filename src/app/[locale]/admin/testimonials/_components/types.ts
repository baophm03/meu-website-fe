import type { Testimonial } from "@/api/models/testimonial";

export interface TestimonialFormValues {
  id?: string;
  quote: string;
  quote_en: string;
  author_name: string;
  author_name_en: string;
  author_role: string;
  author_role_en: string;
  avatar_id: string | null;
  rating: string;
  display_order: string;
  is_active: boolean;
}

export const PAGE_SIZE = 12;

export const EMPTY_TESTIMONIAL_FORM: TestimonialFormValues = {
  quote: "",
  quote_en: "",
  author_name: "",
  author_name_en: "",
  author_role: "",
  author_role_en: "",
  avatar_id: null,
  rating: "5",
  display_order: "0",
  is_active: true,
};

export type { Testimonial };
