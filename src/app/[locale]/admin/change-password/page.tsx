"use client";

import { useState } from "react";
import { Loader2, Lock, Eye, EyeOff, KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePutApiV10UserChangePassword } from "@/api/endpoints/user";
import { usePostApiV10AuthLogout } from "@/api/endpoints/authentication";
import useProfileStore from "@/store/useProfileStore";
import useAuthStore from "@/store/useAuthStore";
import { redirectToLogin } from "@/utils/admin-auth";

export default function ChangePasswordPage() {
  const t = useTranslations("admin.changePassword");
  const appUser = useProfileStore((state) => state.appUser);
  const logoutMutation = usePostApiV10AuthLogout();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const changePasswordMutation = usePutApiV10UserChangePassword();

  const validate = (): string | null => {
    if (!oldPassword.trim()) return t("requireOld");
    if (newPassword.length < 6) return t("minLength");
    if (newPassword === oldPassword) return t("mustDiffer");
    if (newPassword !== confirmPassword) return t("mismatch");
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        data: {
          oldPassword,
          newPassword,
        },
      });
      setDone(true);
      toast.success(t("success"));

      // Update store để bỏ must_change_password
      if (appUser) {
        useProfileStore.getState().setAppUser({
          ...appUser,
          must_change_password: false,
        });
      }

      // Sau 2s, logout để user đăng nhập lại bằng mật khẩu mới.
      setTimeout(() => {
        logoutMutation.mutateAsync().catch(() => { });
        useAuthStore.getState().resetStore();
        useProfileStore.getState().clearProfile();
        redirectToLogin();
      }, 2000);
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e?.message || t("failed"));
    }
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#063e8e]/5 to-[#f8fbff] p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#063e8e]/10 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#163b73]">{t("doneTitle")}</h1>
          <p className="mt-2 text-sm text-slate-600">
            {t("doneMessage")}
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("redirecting")}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#063e8e]/5 to-[#f8fbff] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#063e8e]/10 bg-white p-8 shadow-xl">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            <KeyRound className="h-8 w-8 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#163b73]">{t("title")}</h1>
          <p className="mt-2 text-sm text-slate-600">
            {t("firstLogin")}
          </p>
        </div>

        {/* Warning */}
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800">
            {t("warning")}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t("current")}</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder={t("currentPlaceholder")}
                className="h-11 rounded-xl border-[#063e8e]/15 pl-10 pr-10"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t("new")}</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t("newPlaceholder")}
                className="h-11 rounded-xl border-[#063e8e]/15 pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t("confirm")}</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t("confirmPlaceholder")}
                className="h-11 rounded-xl border-[#063e8e]/15 pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-red-600">{t("confirmMismatch")}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={
              !oldPassword ||
              !newPassword ||
              !confirmPassword ||
              newPassword !== confirmPassword ||
              changePasswordMutation.isPending
            }
            className="h-11 w-full rounded-xl bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
          >
            {changePasswordMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {t("submit")}
          </Button>
        </form>
      </div>
    </div>
  );
}
