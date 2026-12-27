import { Skeleton } from "../ui/skeleton";

export function ContactsTableSkeleton() {
    return (
        <div
            role="status"
            aria-label="Loading contacts"
            className="divide-y overflow-hidden rounded-xl border bg-card"
        >
            {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 px-4 py-4">
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-40 bg-muted" />
                        <Skeleton className="h-3 w-56 bg-muted"/>
                    </div>
                    <Skeleton className="hidden h-4 w-28 bg-muted sm:block" />
                <Skeleton className="hidden h-4 w-32 bg-muted md:block"/>
                </div>
            ))}
            <span className="sr-only">Loading...</span>
        </div>
    )
}