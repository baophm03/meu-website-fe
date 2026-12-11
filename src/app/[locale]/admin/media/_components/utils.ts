import { type CmsFileItem } from "@/utils/file";
import { isUiEnglish } from "@/utils/admin-path";

const errorLabel = () => (isUiEnglish() ? "Error" : "Lỗi");

export function resolveApiError(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as { response?: { status?: number; data?: { message?: string; error?: string } } };
    const status = axiosError.response?.status;
    const apiMessage = axiosError.response?.data?.message || axiosError.response?.data?.error;
    if (status && apiMessage) {
      return `[${errorLabel()} ${status}] ${apiMessage}`;
    }
    if (status) {
      return `[${errorLabel()} ${status}] ${fallback}`;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function formatFileSize(size?: number | null) {
  if (!size) return isUiEnglish() ? "System image" : "Ảnh hệ thống";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileSize(item: CmsFileItem) {
  const importInfo = item as CmsFileItem & {
    size?: number | null;
    file_size?: number | null;
    import_info?: { size?: number; file_size?: number } | null;
  };

  return (
    importInfo.size ??
    importInfo.file_size ??
    importInfo.import_info?.size ??
    importInfo.import_info?.file_size ??
    0
  );
}
