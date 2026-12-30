"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, SearchX, Upload, Users } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "../ui/button";
import { Input } from "../ui/input";
import { ContactsPagination } from "./contacts-pagination";
import { ContactsTable } from "./contacts-table";
import { ContactsTableSkeleton } from "./contacts-table-skeleton";
import { DeleteContactsDialog } from "./delete-contact-dialog";
import { EmptyState } from "../shared/empty-state";
import { ErrorState } from "../shared/error-state";
import { useContacts } from "@/hooks/use-contacts";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteContact } from "@/hooks/use-delete-contact";
import { ApiRequestError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Contact, DeleteContactResult } from "@/types/contact";

const PAGE_SIZE = 20;

function describeRemoved({ deletedMessages, deletedIcebreakers }: DeleteContactResult) {
    const parts: string[] = [];
    if (deletedMessages > 0) {
        parts.push(`${deletedMessages} ${deletedMessages === 1 ? "message" : "messages"}`);
    }
    if (deletedIcebreakers > 0) {
        parts.push(`${deletedIcebreakers} ${deletedIcebreakers===1 ? "icebreaker":"icebreakers"}`)
    }

    return parts.length > 0 ? `Also removed ${parts.join(" and ")}.` : undefined;
}

export function ContactsView() {
    const [searchInput, setSearchInput] = useState("");
    const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);

    const search = useDebouncedValue(searchInput.trim(), 300);

    const [pageState, setPageState] = useState({ page: 1, search: "" });
    const page = pageState.search === search ? pageState.page : 1;

    const {data,isPending,isError,error,refetch,isPlaceholderData}=useContacts({
        page,
        limit: PAGE_SIZE,
        search
    })

    const deleteContact = useDeleteContact();

    const totalPages = data?.pagination.totalPages ?? 0;
    useEffect(() => {
        if (data && totalPages >= 1 && page > totalPages) {
            setPageState({ page: totalPages, search });
        }
    }, [data, page, totalPages, search])
    
    function handleConfirmDelete() {
        if (!contactToDelete) return;
        const target = contactToDelete;

        deleteContact.mutate(target._id, {
            onSuccess: (result) => {
                toast.success(`Deleted ${target.name}`, { description: describeRemoved(result) })
                setContactToDelete(null);
            },
            onError: (err) => {
                toast.error(err instanceof ApiRequestError ? err.message : "Couldn't  delete that contact.")
            }
        })
    }

    if (isPending) {
        return <ContactsTableSkeleton/>
    }

    if (isError || !data) {
        return (
            <ErrorState
                title="Couldn't load your contacts"
                message={error instanceof ApiRequestError ? error.message : "Something went wrong."}
                onRetry={()=>refetch()}
            />
        )
    }

    const { contacts, pagination } = data;
    const isSearching = searchInput.trim() !== "";
    const hasNoContactsAtAll = pagination.total === 0 && !isSearching;

    if (hasNoContactsAtAll) {
        return (
            <EmptyState
                icon={Users}
                title="No contacts yet"
                description="Import a CSV of leads to start personalizing your outreach."
                action={
                    <Link href="/contacts/import" className={cn(buttonVariants(), "h-10")}>
                        <Upload aria-hidden />
                        Import a CSV
                    </Link>
                }
            />
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden
                    />
                    <Input
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Search name, company or role"
                        aria-label="Search contacts"
                        className="h-10 pl-9"
                    />
                </div>
                <p className="text-sm text-muted-foreground" aria-live="polite">
                    {pagination.total.toLocaleString()}{" "}
                    {isSearching ? pagination.total===1?"result":"results":pagination.total===1?"contact":"cotacts"}
                </p>
            </div>
            {contacts.length === 0 ? (
                <EmptyState
                    icon={SearchX}
                    title={`No contacts match "${search}"`}
                    description="Check the spelling, or try part of a name, company or role."
                    action={ 
                        <Button type="button" variant="outline" onClick={() => setSearchInput("")}>
                            Clear search
                        </Button>
                    }
                />
            ) : (
                    <>
                        <ContactsTable
                            contacts={contacts}
                            onDelete={setContactToDelete}
                            dimmed={isPlaceholderData}
                        />
                        <ContactsPagination
                            pagination={pagination}
                            disabled={isPlaceholderData}

                            onPageChange={(next)=>setPageState({page:next,search})}
                        />
                    </>
            )}

            <DeleteContactsDialog
                contact={contactToDelete}
                deleting={deleteContact.isPending}
                onConfirm={handleConfirmDelete}
                onClose={()=>setContactToDelete(null)}
            />
        </div>
    )
}