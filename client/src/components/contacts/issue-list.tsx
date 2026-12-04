import type { RowIssue } from "@/types/contact";

const MAX_LISTED = 8;

interface IssueListProps{
    title: string;
    issues:RowIssue[]
}

export function IssueList({ title, issues }: IssueListProps) {
    if (issues.length === 0) return null;

    const hidden = issues.length - MAX_LISTED;

    return (
        <section className="rounded-cl border bg-card p-5">
            <h3 className="text-sm font-medium">{title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">Row numbers count the header as row 1</p>

            <ul className="mt-3 space-y-2 text-sm">
                {issues.slice(0, MAX_LISTED).map(({ row, issues: messages }) => (
                    <li key={row} className="flex gap-3">
                        <span className="w-20 shrink-0 tabular-nums text-muted-foreground">Row {row}</span>
                        <span>{messages.join(" · ")}</span>
                    </li>
                ))}
            </ul>

            {hidden > 0 && (
                <p className="mt-3 text-xs text-muted-foreground">and {hidden.toLocaleString()} more.</p>
            )}
        </section>
    )
}