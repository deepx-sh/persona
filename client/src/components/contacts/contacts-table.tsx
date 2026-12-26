import { Check, ExternalLink } from "lucide-react";
import { RowActions } from "./row-actions";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Contact } from "@/types/contact";

const COLUMNS = ["Name", "Comapny", "Role", "Profile", "Added"]

const displayUrl = (url: string) => url.replace(/^https?:\/\//, "");

interface ContactsTableProps{
    contacts: Contact[];
    onDelete: (contact: Contact) => void;
    dimmed?: boolean;
}

export function ContactsTable({ contacts, onDelete, dimmed = false }: ContactsTableProps) {
    return (
        <div
            className={cn(
                "overflow-x-auto rounded-xl border bg-card transition-opacity",
                dimmed && "opacity-60"
            )}
        >
            <table className="w-full min-w-176 text-sm">
                <caption className="sr-only">Your contacts</caption>
                <thead className="border-b text-left text-muted-foreground">
                    <tr>
                        {COLUMNS.map((column) => (
                            <th key={column} scope="col" className="px-4 py-2.5 font-medium">
                                {column}
                            </th>
                        ))}
                        <th scope="col" className="w-12 px-2 py-2.5">
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y">
                    {contacts.map((contact) => (
                        <tr key={contact._id}>
                            <td className="px-4 py-3">
                                <p className="font-medium">{contact.name}</p>
                                <a href={contact.linkedinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline"
                                >
                                    <span className="max-w-48 truncate">{displayUrl(contact.linkedinUrl)}</span>
                                    <ExternalLink className="size-3 shrink-0" aria-hidden />
                                    <span className="sr-only">(opens in a new tab)</span>
                                </a>
                            </td>
                            <td className="max-w-56 truncate px-4 py-3" title={contact.company}>
                                {contact.company}
                            </td>
                            <td className="max-w-56 truncate px-4 py-3" title={contact.role}>
                                {contact.role}
                            </td>
                            <td className="px-4 py-3">
                                {contact.analyzedProfile?.analyzedAt ? (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-xs font-medium text-accent-foreground">
                                        <Check className="size-3" aria-hidden />
                                        Analyzed
                                    </span>
                                ) : (
                                        <span className="text-xs text-muted-foreground">Not analyzed</span>
                                )}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                <time
                                    dateTime={contact.createdAt}
                                    title={new Date(contact.createdAt).toLocaleString()}
                                >
                                    {formatRelativeTime(contact.createdAt)}
                                </time>
                            </td>
                            <td className="px-2 py-3 text-right">
                                <RowActions contact={contact} onDelete={onDelete}/>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}