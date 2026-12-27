import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import type { Pagination } from "@/types/contact";

interface ContactsPaginationProps{
    pagination: Pagination;
    disabled?: boolean;
    onPageChange: (page: number) => void;
}

export function ContactsPagination({
    pagination,
    disabled = false,
    onPageChange
}: ContactsPaginationProps) {
    const { page, limit, total, totalPages } = pagination;
    const start = total === 0 ? 0 : (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    return (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-medium tabular-nums text-foreground">
                    {start.toLocaleString()}-{end.toLocaleString()}
                </span>{" "}
                of <span className="font-medium tabular-nums text-foreground">{total.toLocaleString()}</span>
            </p>

            {totalPages > 1 && (
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(page - 1)}
                        disabled={disabled|| page<=1}
                    >
                        <ChevronLeft aria-hidden />
                        Previous
                    </Button>
                    <span className="px-2 text-sm tabular-nums text-muted-foreground">
                        Page {page} of {totalPages}
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(page + 1)}
                        disabled={disabled|| page>=totalPages}
                    >Next
                        <ChevronRight aria-hidden/>
                    </Button>
                </div>
            )}
        </div>
    )
}