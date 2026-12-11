"use client";

import { useTranslations } from "next-intl";
import type { Dispatch, SetStateAction } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  EditForm,
  Role,
  SYSTEM_ROLES,
} from "./types";

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRole: Role | null;
  editForm: EditForm;
  setEditForm: Dispatch<SetStateAction<EditForm>>;
  onSave: () => void;
  isPending: boolean;
}

export function EditRoleDialog({
  open,
  onOpenChange,
  selectedRole,
  editForm,
  setEditForm,
  onSave,
  isPending,
}: EditRoleDialogProps) {
  const t = useTranslations("admin.roles");
  const tCommon = useTranslations("admin.common");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-[#063e8e]/15">
        <DialogHeader>
          <DialogTitle className="text-xl text-[#163b73]">
            {selectedRole ? t("editTitle") : t("create")}
          </DialogTitle>
          <DialogDescription>
            {selectedRole
              ? t("editDesc")
              : t("createDesc")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 px-1 py-2">
          <div className="space-y-2">
            <Label className="text-gray-700">{t("name")}</Label>
            <Input
              value={editForm.name}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder={t("namePlaceholder")}
              className="rounded-xl border-[#063e8e]/15"
              disabled={!!selectedRole && SYSTEM_ROLES.includes(selectedRole.name)}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">{t("description")}</Label>
            <Textarea
              value={editForm.description}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder={t("descriptionPlaceholder")}
              className="rounded-xl border-[#063e8e]/15"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-[#063e8e]/15"
          >
            {tCommon("cancel")}
          </Button>
          <Button
            onClick={onSave}
            disabled={!editForm.name.trim() || isPending}
            className="rounded-xl bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
          >
            {isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            <Check className="mr-1 h-4 w-4" />
            {t("saveChanges")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
