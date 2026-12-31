import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRole,
  CreateAdminPayload,
  createAdmin,
  getAdmins,
  upgradeOfficerToAdmin,
} from "@/services/api/admins";
import { officerKeys } from "./useOfficers";

export const adminKeys = {
  all: ["admins"] as const,
  lists: () => [...adminKeys.all, "list"] as const,
  list: (filters: string) => [...adminKeys.lists(), { filters }] as const,
};

export function useAdmins(
  page: number = 1,
  limit: number = 10,
  search?: string,
  role?: string
) {
  return useQuery({
    queryKey: adminKeys.list(
      `page=${page}&limit=${limit}&search=${search || ""}&role=${role || "ALL"}`
    ),
    queryFn: () => getAdmins(page, limit, search, role),
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAdminPayload) => createAdmin(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
    },
  });
}

export function useUpgradeOfficerToAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      officerId,
      targetRole,
    }: {
      officerId: string;
      targetRole?: AdminRole;
    }) => upgradeOfficerToAdmin(officerId, targetRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
      queryClient.invalidateQueries({ queryKey: officerKeys.lists() });
    },
  });
}
