import type { LucideIcon } from "lucide-react";

interface EmptyStateProps{
    icon: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                <Icon className="size-6" aria-hidden/>
            </span>

            <div className="space-y-1">
                <h2 className="font-medium">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {action}
        </div>
    )
}