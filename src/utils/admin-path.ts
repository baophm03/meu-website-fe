const ADMIN_PATH_PATTERN = /^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?admin(?:\/|\?|$)/;

/** Ngôn ngữ UI hiện tại theo URL (localePrefix "as-needed", mặc định en). */
export const getUiLocaleFromPath = (pathname: string): "vi" | "en" =>
  /^\/vi(?:\/|$)/.test(pathname) ? "vi" : "en";

export const isUiEnglish = () =>
  typeof window !== "undefined" && getUiLocaleFromPath(window.location.pathname) === "en";

export const isAdminPathname = (pathname: string) =>
  ADMIN_PATH_PATTERN.test(pathname);
