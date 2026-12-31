"use client";

import React, { useState } from "react";
import { useAdmins } from "@/services/hooks/useAdmins";
import { AdminUser } from "@/services/api/admins";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import AddAdminModal from "@/components/admins/AddAdminModal";
import UpgradeOfficerModal from "@/components/admins/UpgradeOfficerModal";
import {
  ArrowUpCircle,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";

function AdminAvatar({ admin }: { admin: AdminUser }) {
  const [imgError, setImgError] = useState(false);
  const initials =
    `${admin.firstName?.[0] || ""}${admin.lastName?.[0] || ""}`.toUpperCase() ||
    admin.email?.[0]?.toUpperCase() ||
    "A";
  const hasPicture = Boolean(
    admin.profilePicture && admin.profilePicture.trim() !== "" && !imgError
  );

  if (hasPicture) {
    return (
      <img
        className="h-10 w-10 rounded-full object-cover border border-gray-100 shadow-xs"
        src={admin.profilePicture!}
        alt={`${admin.firstName || ""} ${admin.lastName || ""}`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div className="h-10 w-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold text-sm">
      {initials}
    </div>
  );
}

const ROLE_TABS = [
  { key: "ALL", label: "All" },
  { key: "SUPER_ADMIN", label: "Super Admins" },
  { key: "SUBEB_ADMIN", label: "SUBEB Admins" },
] as const;

export default function AdminsPage() {
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role?.toUpperCase() === "SUPER_ADMIN";

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const { data, isLoading, error } = useAdmins(
    page,
    10,
    searchQuery,
    roleFilter
  );

  const admins: AdminUser[] = Array.isArray(data?.data) ? data.data : [];
  const pagination = data?.meta?.pagination;
  const total = pagination?.total ?? admins.length;
  const totalPages = pagination?.totalPages ?? Math.max(1, Math.ceil(total / 10));

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admins</h1>
          <p className="text-gray-600">
            {isSuperAdmin
              ? "Manage Super Admins and SUBEB Admins, or upgrade an existing officer"
              : "Manage SUBEB Admins or upgrade an existing SUBEB officer"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setIsUpgradeModalOpen(true)}
            className="flex items-center gap-2 border-brand-primary/30 text-brand-primary hover:bg-brand-primary/5 font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowUpCircle size={18} />
            <span>Upgrade Officer</span>
          </Button>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-brand-primary text-white hover:bg-brand-primary/90 font-medium px-4 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={18} />
            <span>Add Admin</span>
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-72">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name or email..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-brand-primary transition-colors bg-white text-gray-900 placeholder:text-gray-400"
              />
            </div>

            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1">
              {ROLE_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setRoleFilter(tab.key);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    roleFilter === tab.key
                      ? "bg-white text-brand-primary shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-900">{total}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-brand-accent-background">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                    Loading administrators...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-red-500">
                    Failed to load administrators
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                    {searchQuery || roleFilter !== "ALL"
                      ? "No matching administrators found"
                      : "No administrators found"}
                  </td>
                </tr>
              ) : (
                admins.map((admin) => {
                  const isSelf = user?.id === admin.id;
                  const fullName =
                    `${admin.firstName || ""} ${admin.lastName || ""}`.trim() ||
                    admin.email;

                  return (
                    <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <AdminAvatar admin={admin} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900 capitalize">
                                {fullName}
                              </span>
                              {isSelf && (
                                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-blue-100 text-blue-700">
                                  You
                                </span>
                              )}
                            </div>
                            {admin.upgradedFromOfficer && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                                <ArrowUpCircle className="w-3 h-3 text-emerald-600" />
                                Upgraded from Officer
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 text-sm">
                        {admin.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 text-xs leading-5 font-semibold rounded-full ${
                            admin.role === "SUPER_ADMIN"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {admin.role === "SUPER_ADMIN"
                            ? "Super Admin"
                            : "SUBEB Admin"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            admin.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {admin.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatDate(admin.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-900">
              {total > 0 ? (page - 1) * 10 + 1 : 0}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-gray-900">
              {Math.min(page * 10, total)}
            </span>{" "}
            of <span className="font-semibold text-gray-900">{total}</span>{" "}
            administrators
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="text-xs cursor-pointer"
              >
                Previous
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pNum) => (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => setPage(pNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        page === pNum
                          ? "bg-brand-primary text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {pNum}
                    </button>
                  )
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="text-xs cursor-pointer"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>

      <AddAdminModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        currentUserRole={user?.role}
      />

      <UpgradeOfficerModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        currentUserRole={user?.role}
      />
    </div>
  );
}
