"use client";

import { useTranslations } from "next-intl";
import { Loader2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { Role, User } from "./types";

interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUser: User | null;
  roles: Role[];
  userRoles: string[];
  handleToggleRole: (roleName: string) => void;
  handleSaveRoles: () => void;
  assignRolePending: boolean;
  removeRolePending: boolean;
}

export function RoleDialog({
  open,
  onOpenChange,
  selectedUser,
  roles,
  userRoles,
  handleToggleRole,
  handleSaveRoles,
  assignRolePending,
  removeRolePending,
}: RoleDialogProps) {
  const t = useTranslations("admin.users");
  const tCommon = useTranslations("admin.common");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl border-[#063e8e]/15 p-6">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-[#163b73]">{t("roleTitle")}</DialogTitle>
          <DialogDescription className="text-sm">
            {t.rich("roleDesc", { email: selectedUser?.email ?? "", b: (chunks) => <strong>{chunks}</strong> })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {roles.map((role) => {
            const isSelected = userRoles.includes(role.name);
            return (
              <label
                key={role.id}
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-all ${isSelected
                  ? "border-[#063e8e] bg-[#f8fbff]"
                  : "border-[#063e8e]/10 hover:border-[#063e8e]/30"
                  }`}
              >
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => handleToggleRole(role.name)}
                  className="border-[#063e8e]/30 data-[state=checked]:bg-[#063e8e] data-[state=checked]:border-[#063e8e]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#063e8e]" />
                    <span className="font-semibold text-[#163b73]">{role.name}</span>
                    {role.name === "admin" && (
                      <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-700 text-xs">
                        {t("system")}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {role.description || t("noDescription")}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        <DialogFooter className="gap-2 mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-xl border-[#063e8e]/15"
          >
            {tCommon("cancel")}
          </Button>
          <Button
            onClick={handleSaveRoles}
            disabled={userRoles.length === 0 || assignRolePending || removeRolePending}
            className="h-10 rounded-xl bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
          >
            {assignRolePending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("saveRoles")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
