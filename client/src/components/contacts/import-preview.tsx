"use client"

import { FileText } from "lucide-react"
import { Button } from "../ui/button"
import { FormAlert } from "../auth/form-alert"
import { SubmitButton } from "../auth/submit-button"
import { IssueList } from "./issue-list"
import type { ParsedCsv } from "@/lib/csv"

const PREVIEW_ROWS = 5;
const COLUMS = ["Name", "Company", "Role", "LinkedIn URL"]

interface ImportPreviewProps{
    parsed: ParsedCsv;
    importing: boolean;
    errorMessage?: string | null;
    onImport: () => void;
    onCancel: () => void;
}

export function ImportPreview({
    parsed,
    importing,
    errorMessage,
    onImport,
    onCancel
}: ImportPreviewProps) {
    const { fileName, totalRows, validRows, invalidRows, missingColumns } = parsed;
    const blocked = missingColumns.length > 0 || validRows.length === 0;

    let blockingMessage: string | null = null
    if (missingColumns.length > 0) {
        blockingMessage = `Missing required ${missingColumns.length === 1 ? "column" : "columns"
            }: ${missingColumns.join(", ")}. Use the headers Name, Company, Role and LinkedIn URL`
    } else if (totalRows === 0) {
        blockingMessage="This file has headers but no rows"
    } else if (validRows.length === 0) {
        blockingMessage="None of the rows are valid, so there's nothing to import"
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center  rounded-lg bg-accent text-accent-foreground">
                        <FileText className="size-5" aria-hidden/>
                    </span>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{fileName}</p>
                        <p className="text-xs text-muted-foreground">
                            {totalRows.toLocaleString()} {totalRows===1 ? "row":"rows"} found
                        </p>
                    </div>
                </div>

                <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={importing}>
                    Choose another file
                </Button>
            </div>
            {blockingMessage && <FormAlert>{blockingMessage}</FormAlert>}
            {errorMessage && <FormAlert>{errorMessage}</FormAlert>}

            {!blocked && (
                <>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border bg-card p-4">
                            <p className="text-xs font-medium text-muted-foreground">Ready to import</p>
                            <p className="mt-1 text-2xl font-semibold tabular-nums">
                                {validRows.length.toLocaleString()}
                            </p>
                        </div>

                        <div className="rounded-xl border bg-card p-4">
                            <p className="text-xs font-medium text-muted-foreground">Will be skipped</p>
                            <p className="mt-1 text-2xl font-semibold tabular-nums">
                                {invalidRows.length.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        Contacts you already have, and repeated LinkedIn URLs within this file, are skipped
                        automatically.
                    </p>
                    <section className="space-y-3">
                        <h3 className="text-sm font-medium">
                            Preview (first {Math.min(PREVIEW_ROWS, validRows.length)} of {" "}
                            {validRows.length.toLocaleString()})
                        </h3>

                        <div className="overflow-x-auto rounded-xl border bg-card">
                            <table className="w-full min-w-lg text-sm">
                                <caption className="sr-only">Preview of the rows that will be imported</caption>
                                <thead className="border-b text-left text-muted-foreground">
                                    <tr>
                                        {COLUMS.map((column) => (
                                            <th key={column} scope="col" className="px-4 py-2.5 font-medium">
                                                {column}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                            </table>
                        </div>
                    </section>
                </>
            )}

            <IssueList title="Rows with issues" issues={invalidRows} />
            
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                    type="button"
                    variant="outline"
                    className="h-10"
                    onClick={onCancel}
                    disabled={importing}
                >Cancel</Button>
                <SubmitButton
                    type="button"
                    onClick={onImport}
                    loading={importing}
                    loadingText="Importing..."
                    disabled={blocked}
                    className="sm:w-auto sm:px-6"
                >
                    Import {validRows.length.toLocaleString()}{" "}
                    {validRows.length === 1 ? "contact":"contacts"}
                </SubmitButton>
            </div>
        </div>
    )
}