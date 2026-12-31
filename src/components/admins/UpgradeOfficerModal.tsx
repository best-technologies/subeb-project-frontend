"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/Button";
import { useOfficers } from "@/services/hooks/useOfficers";
import { useUpgradeOfficerToAdmin } from "@/services/hooks/useAdmins";
import { AdminRole } from "@/services/api/admins";
import { capitalizeWords } from "@/utils/formatters";
import {
  AlertTriangle,
  ArrowUpCircle,
  Check,
  Info,
  Loader2,
  Search,
} from "lucide-react";
import { toast } from "react-hot-toast";

interface UpgradeOfficerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserRole?: string;
  preselectedOfficer?: any | null;
}

export default function UpgradeOfficerModal({
  isOpen,
  onClose,
  currentUserRole,
  preselectedOfficer,
}: UpgradeOfficerModalProps) {
  const isSuperAdmin = currentUserRole?.toUpperCase() === "SUPER_ADMIN";
  const upgradeMutation = useUpgradeOfficerToAdmin();

  const [officerSearch, setOfficerSearch] = useState("");
  const [selectedOfficerId, setSelectedOfficerId] = useState<string>("");
  const [targetRole, setTargetRole] = useState<AdminRole>("SUBEB_ADMIN");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const shouldFetchOfficers = isOpen && !preselectedOfficer;
  const { data: officersData, isLoading: loadingOfficers } = useOfficers(
    1,
    100,
    shouldFetchOfficers ? officerSearch : ""
  );

  const availableOfficers = useMemo(() => {
    const raw = Array.isArray(officersData?.data)
      ? officersData.data
      : Array.isArray(officersData?.meta)
      ? officersData.meta
      : [];
    return raw;
  }, [officersData]);

  useEffect(() => {
    if (isOpen) {
      setOfficerSearch("");
      setErrorMessage(null);
      setTargetRole("SUBEB_ADMIN");
      setSelectedOfficerId(preselectedOfficer?.id || "");
    }
  }, [isOpen, preselectedOfficer]);

  const selectedOfficer = useMemo(() => {
    if (preselectedOfficer) return preselectedOfficer;
    return availableOfficers.find((o: any) => o.id === selectedOfficerId) || null;
  }, [preselectedOfficer, availableOfficers, selectedOfficerId]);

  const handleConfirm = () => {
    if (!selectedOfficer?.id) {
      setErrorMessage("Please select a SUBEB officer to upgrade.");
      return;
    }

    setErrorMessage(null);
    const effectiveRole: AdminRole = isSuperAdmin ? targetRole : "SUBEB_ADMIN";

    upgradeMutation.mutate(
      {
        officerId: selectedOfficer.id,
        targetRole: effectiveRole,
      },
      {
        onSuccess: (response) => {
          const emailSent = response.data?.emailSent;
          const roleLabel =
            effectiveRole === "SUPER_ADMIN" ? "Super Admin" : "SUBEB Admin";
          toast.success(
            emailSent === false
              ? `Officer upgraded to ${roleLabel}. Notification email could not be sent.`
              : `Officer upgraded to ${roleLabel} successfully.`
          );
          onClose();
        },
        onError: (error: unknown) => {
          const message =
            (
              error as {
                response?: { data?: { message?: string | string[] } };
                message?: string;
              }
            )?.response?.data?.message ||
            (error as { message?: string })?.message ||
            "Failed to upgrade officer. Please try again.";
          setErrorMessage(Array.isArray(message) ? message.join(", ") : message);
        },
      }
    );
  };

  const getOfficerName = (officer: any) =>
    `${officer?.user?.firstName || officer?.firstName || ""} ${
      officer?.user?.lastName || officer?.lastName || ""
    }`.trim() || "Unknown Officer";

  const getOfficerEmail = (officer: any) =>
    officer?.user?.email || officer?.email || "-";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ArrowUpCircle className="w-5 h-5 text-brand-primary" />
            <span>Upgrade Officer to Admin</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            {isSuperAdmin
              ? "Promote an existing SUBEB Officer to a SUBEB Admin or Super Admin role."
              : "Promote an existing SUBEB Officer to a SUBEB Admin role."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {!preselectedOfficer && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">
                Select SUBEB Officer <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  value={officerSearch}
                  onChange={(e) => setOfficerSearch(e.target.value)}
                  placeholder="Search officers by name, email, or LGA..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-brand-primary bg-white text-gray-900"
                />
              </div>

              <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto divide-y divide-gray-100">
                {loadingOfficers ? (
                  <div className="p-4 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading officers...
                  </div>
                ) : availableOfficers.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">
                    No eligible SUBEB officers found.
                  </div>
                ) : (
                  availableOfficers.map((officer: any) => {
                    const isSelected = officer.id === selectedOfficerId;
                    return (
                      <button
                        key={officer.id}
                        type="button"
                        onClick={() => setSelectedOfficerId(officer.id)}
                        className={`w-full text-left px-3 py-2.5 flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected ? "bg-brand-primary/10" : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate capitalize">
                            {getOfficerName(officer)}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {getOfficerEmail(officer)}
                            {officer.lga?.name
                              ? ` · ${capitalizeWords(officer.lga.name)}`
                              : ""}
                          </p>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-brand-primary shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {selectedOfficer && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Officer</span>
                <span className="font-semibold text-gray-900 capitalize">
                  {getOfficerName(selectedOfficer)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-900">
                  {getOfficerEmail(selectedOfficer)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Officer ID</span>
                <span className="font-mono text-xs text-gray-700">
                  {selectedOfficer.officerId || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Assigned LGA</span>
                <span className="text-gray-900">
                  {selectedOfficer.lga?.name
                    ? capitalizeWords(selectedOfficer.lga.name)
                    : "Unassigned"}
                </span>
              </div>
            </div>
          )}

          {isSuperAdmin ? (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-900">
                Target Admin Role <span className="text-red-500">*</span>
              </label>
              <Select
                value={targetRole}
                onValueChange={(value) => setTargetRole(value as AdminRole)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select target role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SUBEB_ADMIN">SUBEB Admin</SelectItem>
                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-900">
                Target Admin Role
              </label>
              <div className="flex items-center justify-between px-3 py-2 rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-700">
                <span className="font-medium">SUBEB Admin</span>
                <span className="text-xs text-gray-500">Locked</span>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs leading-relaxed">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              This officer&apos;s existing email and password will remain unchanged. On
              their next sign-in, they will access the State Admin Dashboard instead of
              the Officer portal. Existing school relationships are preserved.
            </span>
          </div>

          {errorMessage && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={upgradeMutation.isPending}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={upgradeMutation.isPending || !selectedOfficer}
              className="bg-brand-primary text-white hover:bg-brand-primary/90 px-6 cursor-pointer"
            >
              {upgradeMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Upgrading...
                </>
              ) : (
                "Confirm Upgrade"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
