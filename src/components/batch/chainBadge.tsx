import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { ChainStatus } from "@/types/batch";

export default function ChainBadge({ status }: { status: ChainStatus }) {
    if (status === "CONFIRMED") {
        return (
            <span className="inline-flex items-center gap-1.5 text-xs text-green-700 dark:text-green-400">
                <CircleCheck className="size-4" strokeWidth={1.75} />
                Verified on blockchain
            </span>
        );
    }
    if (status === "FAILED") {
        return (
            <span className="inline-flex items-center gap-1.5 text-xs text-destructive">
                <CircleAlert className="size-4" strokeWidth={1.75} />
                Blockchain error
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                strokeWidth={1.75}
            />
            Confirming on blockchain...
        </span>
    );
}