import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export default function EmptyState({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
    children?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center">
            <span className="flex size-11 items-center justify-center rounded-lg border bg-card text-muted-foreground">
                <Icon className="size-5" strokeWidth={1.5} />
            </span>
            <h2 className="mt-4 text-base font-medium">{title}</h2>
            {description && (
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
            )}
            {children && <div className="mt-6">{children}</div>}
        </div>
    );
}