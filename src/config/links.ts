const apiEndpoint = process.env.NEXT_PUBLIC_BACKEND_HOST || "https://meu-solutions.com";
const siteURL = process.env.NEXT_PUBLIC_FRONTEND_HOST || "https://meu-solutions.com";

export const resolveImageUrl = (path?: string | null) => {
    const trimmed = path?.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;
    if (trimmed.startsWith("/cms-snapshot/")) return trimmed;
    return `${apiEndpoint}/uploads/${trimmed.replace(/^\/+/, "")}`;
};

export const links = {
    resolveImageUrl,
    analyticsGoogle: "G-C9TEK9BS4C",
    siteURL,
    apiEndpoint,
};
