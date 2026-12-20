import { apiGet } from "@/lib/api";
import { keepPreviousData,useQuery } from "@tanstack/react-query";
import type { ContactsPage } from "@/types/contact";

interface ContactListParams{
    page: number;
    limit: number;
    search: string;
}

export const contactKeys = {
    all: ["contacts"] as const,
    list:(params:ContactListParams)=>["contacts","list",params] as const
}

export function useContacts(params: ContactListParams) {
    return useQuery({
        queryKey: contactKeys.list(params),
        queryFn: () => {
            const query = new URLSearchParams({
                page: String(params.page),
                limit:String(params.limit)
            })

            if (params.search) query.set("search", params.search)
            
            return apiGet<ContactsPage>(`/api/contacts/${query.toString()}`)
        },
        placeholderData:keepPreviousData
    })
}