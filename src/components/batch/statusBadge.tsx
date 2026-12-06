import { Badge } from "@/components/ui/badge";
import type { BatchStatus } from "@/types/batch";

const CONFIG: Record<BatchStatus, { label: string; className: string }> = {
    CREATED: {
        label: "Created",
        className: "border-border bg-muted text-muted-foreground",
    },
    IN_TRANSIT: {
        label: "In transit",
        className:
            "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
    },
    RECEIVED: {
        label: "Received",
        className:
            "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300",
    },
    RECALLED: {
        label: "Recalled",
        className:
            "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
    },
};

export default function StatusBadge({ status }: { status: BatchStatus }) {
    const { label, className } = CONFIG[status];
    return (
        <Badge variant="outline" className={className}>
            {label}
        </Badge>
    );
}