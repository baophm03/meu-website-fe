"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function NoPermissionMessage({
  message,
  showContactButton = true,
}: {
  message?: string;
  showContactButton?: boolean;
}) {
  const t = useTranslations("admin.noPermission");
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 rounded-full bg-red-50 p-6">
        <svg
          className="h-16 w-16 text-red-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        </svg>
      </div>

      <h2 className="mb-3 text-2xl font-bold text-gray-900">{t("title")}</h2>

      <p className="mb-8 max-w-md text-gray-600">{message ?? t("message")}</p>

      {showContactButton && (
        <div className="flex gap-4">
          <button
            onClick={() => window.history.back()}
            className="rounded-xl border border-gray-300 px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            {t("back")}
          </button>
          <Link
            href="/admin"
            className="rounded-xl bg-[#063e8e] px-6 py-3 font-medium text-white transition-colors hover:bg-[#063e8e]/90"
          >
            {t("home")}
          </Link>
        </div>
      )}
    </div>
  );
}
