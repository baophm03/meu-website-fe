"use client";

import { type ComponentType, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Clock, ChevronDown, ChevronUp, Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useGetApiV10PostIdHistory } from "@/api/endpoints/post";
import type { PostHistory } from "@/api/models/postHistory";
type PostHistoryAction = string;
type PostHistoryItem = PostHistory & {
  actor?: {
    full_name?: string;
    email?: string;
  };
};
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/date";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const ACTION_CONFIG: Record<
  PostHistoryAction,
  { icon: ComponentType<{ className?: string }>; className: string }
> = {
  CREATE: {
    icon: Plus,
    className: "bg-green-100 text-green-700 border-green-200",
  },
  UPDATE: {
    icon: Pencil,
    className: "bg-blue-100 text-blue-700 border-blue-200",
  },
  DELETE: {
    icon: Trash2,
    className: "bg-red-100 text-red-700 border-red-200",
  },
};

type Translator = ReturnType<typeof useTranslations>;

function formatFieldName(field: string, t: Translator): string {
  const key = `fields.${field}`;
  return t.has(key) ? t(key) : field;
}

function formatValue(value: unknown, t: Translator, tCommon: Translator): string {
  if (value === null || value === undefined) return t("empty");
  if (typeof value === "boolean") return value ? tCommon("yes") : tCommon("no");
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function HistoryItem({ item }: { item: PostHistoryItem }) {
  const t = useTranslations("admin.postHistory");
  const tCommon = useTranslations("admin.common");
  const action = item.action === "CREATE" || item.action === "DELETE" ? item.action : "UPDATE";
  const config = ACTION_CONFIG[action];
  const Icon = config.icon;
  const [isOpen, setIsOpen] = useState(action === "CREATE");

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <div
        className="flex cursor-pointer items-center justify-between p-3 hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", config.className)}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900">{t(`actions.${action}`)}</span>
              {item.actor && (
                <span className="text-sm text-gray-500">
                  {t.rich("by", {
                    name: item.actor.full_name || item.actor.email || "",
                    b: (chunks) => <span className="font-medium">{chunks}</span>,
                  })}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{formatDateTime(item.created_at)}</p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 text-gray-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-400" />
        )}
      </div>

      {isOpen && (
        <div className="border-t border-gray-100 p-3">
          {item.action === "UPDATE" && item.changes && Object.keys(item.changes).length > 0 ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">{t("changes")}</p>
              {Object.entries(item.changes as Record<string, { old?: unknown; new?: unknown }>).map(([field, { old: oldVal, new: newVal }]) => (
                <div key={field} className="grid grid-cols-[120px_1fr_1fr] items-center gap-2 text-sm">
                  <span className="font-medium text-gray-600">{formatFieldName(field, t)}:</span>
                  <div className="rounded bg-red-50 px-2 py-1 text-red-700 line-through">
                    {formatValue(oldVal, t, tCommon)}
                  </div>
                  <div className="rounded bg-green-50 px-2 py-1 text-green-700">
                    {formatValue(newVal, t, tCommon)}
                  </div>
                </div>
              ))}
            </div>
          ) : item.action === "DELETE" && item.snapshot ? (
            <div className="space-y-1 text-sm text-gray-600">
              <p className="font-medium text-gray-700">{t("beforeDelete")}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <span>{t("title")}</span>
                <span className="font-medium">{String(item.snapshot.title || "")}</span>
                <span>{t("status")}</span>
                <span className="font-medium">{String(item.snapshot.status || "")}</span>
              </div>
            </div>
          ) : item.snapshot ? (
            <div className="space-y-1 text-sm text-gray-600">
              <p className="font-medium text-gray-700">{t("initial")}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <span>{t("title")}</span>
                <span className="font-medium">{String(item.snapshot.title || item.snapshot.name || "")}</span>
                <span>{t("status")}</span>
                <span className="font-medium">{String(item.snapshot.status || "")}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">{t("noDetail")}</p>
          )}
        </div>
      )}
    </div>
  );
}

function HistoryLoadingState() {
  const t = useTranslations("admin.postHistory");
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-6 w-6 animate-spin text-[#063e8e]" />
      <span className="ml-2 text-gray-600">{t("loading")}</span>
    </div>
  );
}

function HistoryEmptyState() {
  const t = useTranslations("admin.postHistory");
  return (
    <div className="py-8 text-center text-gray-500">
      <Clock className="mx-auto mb-2 h-8 w-8 text-gray-300" />
      <p>{t("noHistory")}</p>
    </div>
  );
}

function HistoryErrorState({ error }: { error: string }) {
  const t = useTranslations("admin.postHistory");
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
      <p>{t("loadFailed", { error })}</p>
    </div>
  );
}

interface PostHistoryViewerProps {
  postId: string;
}

export function PostHistoryViewer({ postId }: PostHistoryViewerProps) {
  const t = useTranslations("admin.postHistory");
  const tCommon = useTranslations("admin.common");
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading, isError, error } = useGetApiV10PostIdHistory(postId);

  const historyItems = useMemo(() => {
    const raw = data as unknown as { responseData?: PostHistoryItem[]; data?: PostHistoryItem[] } | undefined;
    if (!raw) return [];
    return raw.responseData ?? raw.data ?? [];
  }, [data]);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-xl border border-[#063e8e]/15 bg-white p-4 text-left transition hover:bg-[#063e8e]/5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#063e8e]/10">
              <Clock className="h-5 w-5 text-[#063e8e]" />
            </div>
            <div>
              <p className="font-semibold text-[#063e8e]">{t("heading")}</p>
              <p className="text-sm text-gray-500">
                {isLoading ? tCommon("loading") : t("count", { count: historyItems.length })}
              </p>
            </div>
          </div>
          {isOpen ? (
            <ChevronUp className="h-5 w-5 text-[#063e8e]" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#063e8e]" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 space-y-2">
          {isLoading ? (
            <HistoryLoadingState />
          ) : isError ? (
            <HistoryErrorState error={error?.message || t("unknownError")} />
          ) : historyItems.length === 0 ? (
            <HistoryEmptyState />
          ) : (
            historyItems.map((item) => <HistoryItem key={item.id} item={item} />)
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
