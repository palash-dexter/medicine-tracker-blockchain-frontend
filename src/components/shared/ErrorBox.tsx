import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorBox({
    message,
    onRetry,
}: {
    message: string;
    onRetry?: () => void;
}) {
    return (
        <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p className="flex-1 text-destructive">{message}</p>
            {onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry}>
                    Try again
                </Button>
            )}
        </div>
    );
}