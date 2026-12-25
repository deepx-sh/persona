"use client";

import { Ellipsis, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import type { Contact } from "@/types/contact";

interface RowActionsProps{
    contact: Contact;
    onDelete: (contact: Contact) => void;
}

export function RowActions({ contact, onDelete }: RowActionsProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Actions for ${contact.name}`}
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <Ellipsis className="size-4" aria-hidden/>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                    onClick={() => onDelete(contact)}
                    className="cursor-pointer text-destructive focus:text-destructive"
                >
                    <Trash2 className="size-4" aria-hidden />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}