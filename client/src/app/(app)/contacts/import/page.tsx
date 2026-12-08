import type { Metadata } from "next";
import { ContactImport } from "@/components/contacts/contact-import";

export const metadata: Metadata = { title: "Import contacts" }

export default function ImportContactsPage() {
    return (
        <div className="mx-auto max-w-3xl space-y-8">
            <div className="space-y-1.5">
                <h1 className="text-2xl font-semibold tracking-tight">Improt contacts</h1>
                <p className="text-sm text-muted-foreground">
                    Upload a CSV of leads. We&apos;ll check it here first, and nothing is saved untill you confirm
                </p>
            </div>

            <ContactImport/>
        </div>
    )
}