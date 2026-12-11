"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  KeyRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ability } from "@/config/casl/ability";
import {
  useGetApiV10PasswordResetRequest,
  usePostApiV10PasswordResetRequestIdResolve,
  usePostApiV10PasswordResetRequestIdReject,
  getGetApiV10PasswordResetRequestQueryKey,
} from "@/api/endpoints/password-reset-request";
import {
  type PasswordResetRequest,
  PAGE_SIZE,
} from "./_components/types";
import { formatDateTime } from "@/utils/date";
import { ResolveDialog } from "./_components/resolve-dialog";
import { RejectDialog } from "./_components/reject-dialog";

export default function PasswordResetRequestsPage() {
  const t = useTranslations("admin.passwordReset");
  const tCommon = useTranslations("admin.common");
  const canWrite = ability.can("UPDATE", "USERS");

  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState<"all" | "PENDING" | "RESOLVED" | "REJECTED">("PENDING");

  // Resolve dialog
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PasswordResetRequest | null>(null);
  const [isResolving, setIsResolving] = useState(false);

  // Reject dialog
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const queryClient = useQueryClient();

  // Query list
  const { data: queryData, isLoading } = useGetApiV10PasswordResetRequest({
    page: currentPage,
    pageSize: PAGE_SIZE,
    status: filterStatus === "all" ? undefined : filterStatus,
    sortField: "created_at",
    sortOrder: "desc",
  });

  const data = (
    (queryData as { responseData?: unknown } | undefined)?.responseData ?? null
  ) as {
    rows: PasswordResetRequest[];
    count: number;
    totalPages: number;
  } | null;
  const rows = data?.rows || [];
  const total = data?.count || 0;
  const totalPages = data?.totalPages || 1;

  // Mutations
  const resolveMutation = usePostApiV10PasswordResetRequestIdResolve({
    mutation: {
      onSuccess: () => {
        toast.success(t("resolved"));
        setIsResolveDialogOpen(false);
        queryClient.invalidateQueries({
          queryKey: getGetApiV10PasswordResetRequestQueryKey(),
        });
      },
      onError: (error: unknown) => {
        toast.error(error instanceof Error ? error.message : t("failed"));
      },
      onSettled: () => setIsResolving(false),
    },
  });

  const rejectMutation = usePostApiV10PasswordResetRequestIdReject({
    mutation: {
      onSuccess: () => {
        toast.success(t("rejected"));
        setIsRejectDialogOpen(false);
        queryClient.invalidateQueries({
          queryKey: getGetApiV10PasswordResetRequestQueryKey(),
        });
      },
      onError: (error: unknown) => {
        toast.error(error instanceof Error ? error.message : t("failed"));
      },
      onSettled: () => setIsRejecting(false),
    },
  });

  const handleOpenResolve = (req: PasswordResetRequest) => {
    setSelectedRequest(req);
    setIsResolveDialogOpen(true);
  };

  const handleOpenReject = (req: PasswordResetRequest) => {
    setSelectedRequest(req);
    setIsRejectDialogOpen(true);
  };

  const handleConfirmResolve = (newPassword: string, resolveNote: string) => {
    if (!selectedRequest) return;
    if (!newPassword || newPassword.length < 6) {
      toast.error(t("minLength"));
      return;
    }
    setIsResolving(true);
    resolveMutation.mutate({
      id: selectedRequest.id,
      data: {
        newPassword,
        resolveNote: resolveNote || undefined,
      },
    });
  };

  const handleConfirmReject = (rejectNote: string) => {
    if (!selectedRequest) return;
    setIsRejecting(true);
    rejectMutation.mutate({
      id: selectedRequest.id,
      data: {
        resolveNote: rejectNote || undefined,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#163b73]">{t("title")}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {t("subtitle", { count: total })}
        </p>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Label className="text-sm text-slate-600">{t("statusLabel")}</Label>
        <Select
          value={filterStatus}
          onValueChange={(v) => {
            setFilterStatus(v as typeof filterStatus);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="w-[180px] rounded-xl border-[#063e8e]/15">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PENDING">{t("pending")}</SelectItem>
            <SelectItem value="RESOLVED">{t("resolvedStatus")}</SelectItem>
            <SelectItem value="REJECTED">{t("rejectedStatus")}</SelectItem>
            <SelectItem value="all">{t("all")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#063e8e]/20 bg-white shadow-sm [&_table]:min-w-[760px] [&_tbody_td:not(:last-child)]:border-r [&_tbody_td:not(:last-child)]:border-[#063e8e]/20 [&_thead_th:not(:last-child)]:border-r [&_thead_th:not(:last-child)]:border-white/15">
        <Table>
          <TableHeader>
            <TableRow className="border-0 bg-[#063e8e] hover:bg-[#063e8e]">
              <TableHead className="w-16 py-4 text-center text-white">
                {tCommon("index")}
              </TableHead>
              <TableHead className="py-4 text-center text-white">
                {t("columns.email")}
              </TableHead>
              <TableHead className="py-4 text-center text-white">
                {t("columns.note")}
              </TableHead>
              <TableHead className="py-4 text-center text-white">
                {tCommon("status")}
              </TableHead>
              <TableHead className="py-4 text-center text-white">
                {t("columns.time")}
              </TableHead>
              <TableHead className="py-4 text-center text-white">
                {t("columns.handler")}
              </TableHead>
              <TableHead className="w-32 py-4 text-center text-white">
                {tCommon("actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-4 py-12 text-center text-slate-500">
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((req, index) => (
                <TableRow
                  key={req.id}
                  className="border-b border-[#063e8e]/5 hover:bg-[#063e8e]/[0.03]"
                >
                  <TableCell className="px-4 py-4 text-center text-slate-600 whitespace-nowrap">
                    {(currentPage - 1) * PAGE_SIZE + index + 1}
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="text-sm font-medium text-[#163b73]">
                        {req.email}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <p className="text-sm text-slate-600 truncate max-w-[200px]">
                      {req.note || "-"}
                    </p>
                  </TableCell>
                  <TableCell className="px-4 py-4 text-center">
                    {req.status === "PENDING" && (
                      <Badge variant="outline" className="text-sm border-amber-200 bg-amber-50 text-amber-700 whitespace-nowrap">
                        <Clock className="mr-1 h-4 w-4" />
                        {t("pending")}
                      </Badge>
                    )}
                    {req.status === "RESOLVED" && (
                      <Badge variant="outline" className="text-sm border-green-200 bg-green-50 text-green-700 whitespace-nowrap">
                        <CheckCircle className="mr-1 h-4 w-4" />
                        {t("resolvedStatus")}
                      </Badge>
                    )}
                    {req.status === "REJECTED" && (
                      <Badge variant="outline" className="text-sm border-red-200 bg-red-50 text-red-700 whitespace-nowrap">
                        <XCircle className="mr-1 h-4 w-4" />
                        {t("rejectedStatus")}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <p className="text-sm text-slate-500 whitespace-nowrap">
                      {formatDateTime(req.created_at)}
                    </p>
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    {req.resolved_by_user ? (
                      <span className="text-sm text-slate-600">
                        {req.resolved_by_user.email}
                      </span>
                    ) : (
                      <span className="text-sm text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    {req.status === "PENDING" && canWrite ? (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenResolve(req)}
                          className="h-9 rounded-lg text-green-600 hover:bg-green-50"
                          title={t("resetPassword")}
                        >
                          <KeyRound className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenReject(req)}
                          className="h-9 rounded-lg text-red-600 hover:bg-red-50"
                          title={t("reject")}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <span className="text-sm text-slate-400">-</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {t("pageInfo", {
              from: (currentPage - 1) * PAGE_SIZE + 1,
              to: Math.min(currentPage * PAGE_SIZE, total),
              total,
            })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1 || isLoading}
              className="rounded-xl border-[#063e8e]/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-3 text-sm font-medium text-[#163b73]">
              Trang {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage >= totalPages}
              className="rounded-xl border-[#063e8e]/15"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <ResolveDialog
        open={isResolveDialogOpen}
        onOpenChange={setIsResolveDialogOpen}
        request={selectedRequest}
        onConfirm={handleConfirmResolve}
        isResolving={isResolving}
      />

      <RejectDialog
        open={isRejectDialogOpen}
        onOpenChange={setIsRejectDialogOpen}
        request={selectedRequest}
        onConfirm={handleConfirmReject}
        isRejecting={isRejecting}
      />
    </div>
  );
}

