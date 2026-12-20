import { apiDelete } from "@/lib/api";
import { useMutation ,useQueryClient} from "@tanstack/react-query";
import { contactKeys } from "./use-contacts";
import { dashboardKeys } from "./use-dashboard-stats";
import type { DeleteContactResult } from "@/types/contact";

export function useDeleteContact() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => apiDelete<DeleteContactResult>(`/api/contacts/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: contactKeys.all })
            queryClient.invalidateQueries({queryKey:dashboardKeys.stats})
        }
    })
}