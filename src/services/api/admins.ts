import api from "@/lib/axios";
import type { ApiResponse } from "./types";

export type AdminRole = "SUPER_ADMIN" | "SUBEB_ADMIN";

export interface AdminUser {
  id: string;
  email: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  role: AdminRole;
  isActive: boolean;
  profilePicture: string | null;
  createdAt: string;
  updatedAt: string;
  upgradedFromOfficer?: boolean;
  subebOfficer?: {
    id: string;
    officerId: string;
    lga?: {
      id: string;
      name: string;
    } | null;
  } | null;
}

export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CreateAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
  role: AdminRole;
  profilePicture?: string;
}

export interface CreateAdminResult {
  user: AdminUser;
  tempPassword: string;
  emailSent: boolean;
}

export interface UpgradeOfficerResult {
  user: AdminUser;
  officerId: string;
  previousRole: string;
  newRole: AdminRole;
  emailSent: boolean;
}

export async function getAdmins(
  page: number = 1,
  limit: number = 10,
  search?: string,
  role?: string
): Promise<ApiResponse<AdminUser[]> & { meta?: { pagination?: AdminPagination } }> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search && search.trim()) {
    params.set("search", search.trim());
  }
  if (role && role !== "ALL") {
    params.set("role", role);
  }
  const response = await api.get(`/admin/admins?${params.toString()}`);
  return response.data;
}

export async function createAdmin(
  data: CreateAdminPayload
): Promise<ApiResponse<CreateAdminResult>> {
  const response = await api.post("/admin/admins", data);
  return response.data;
}

export async function upgradeOfficerToAdmin(
  officerId: string,
  targetRole: AdminRole = "SUBEB_ADMIN"
): Promise<ApiResponse<UpgradeOfficerResult>> {
  const response = await api.patch(`/admin/admins/upgrade-officer/${officerId}`, {
    targetRole,
  });
  return response.data;
}
