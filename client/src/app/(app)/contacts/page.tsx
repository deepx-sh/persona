import type { Metadata } from "next";
import Link from "next/link";
import { Upload } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ContactsView } from "@/components/contacts/contacts-view";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Contacts" }

export default function ContactsPage(){
    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                    <h1 className="text-2xl font-semibold tracking-tight">Contacts</h1>
                    <p className="text-sm text-muted-foreground">
                        Search, review and manage the people you&apos;re reaching out to.
                    </p>
                </div>

                <Link href="/contacts/import" className={cn(buttonVariants(), "h-10")}>
                    <Upload aria-hidden />
                    Import CSV
                </Link>
            </div>

            <ContactsView/>
        </div>
    )
}