import { apiPost } from "@/lib/api";
import { useMutation,useQueryClient } from "@tanstack/react-query";
import { dashboardKeys } from "./use-dashboard-stats";
import type { ImportResult } from "@/types/contact";
import { contactKeys } from "./use-contacts";

export function useImportContacts() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (file: File) => {
            const formData = new FormData();
            formData.append("file", file);
            return apiPost<ImportResult>("/api/contacts/upload", formData)
        },

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: dashboardKeys.stats });
            queryClient.invalidateQueries({queryKey:contactKeys.all})
            }
    })
}