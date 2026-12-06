import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "../ui/button";
import { IssueList } from "./issue-list";
import { cn } from "@/lib/utils";
import type { ImportResult } from "@/types/contact";

interface ImportResultPanelProps{
    result: ImportResult;
    onReset:()=>void
}

export function ImportResultPanel({ result, onReset }: ImportResultPanelProps) {
    const { insertedCount, skippedCount, errors } = result
    
    return (
        <div className="space-y-6">
            <div className="space-y-5 rounded-xl border bg-card p-8 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <CircleCheck className="size-6" aria-hidden/>
                </div>

                <div className="space-y-1">
                    <h2 className="text-xl font-semibold tracking-tight">Import complete</h2>
                    <p className="text-sm text-muted-foreground">
                        {insertedCount.toLocaleString()}{insertedCount === 1 ? "contact" : "contacts"} added
                        {skippedCount>0 ? `, ${skippedCount.toLocaleString()} skipped`:""}
                    </p>
                </div>

                <div className="flex flex-col justify-center gap-3 sm:flex-wrap">
                    <Button type="button" variant="outline" className="h-10" onClick={onReset}>
                        Import another file
                    </Button>
                    <Link href="/dashboard" className={cn(buttonVariants(), "h-10")}>
                    Back to dashboard</Link>
                </div>
            </div>
            <IssueList title="Rows the server skipped" issues={errors}/>
        </div>
    )
}