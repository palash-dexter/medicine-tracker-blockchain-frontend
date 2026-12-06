import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

export default function SuccessBanner({ children }: { children: ReactNode }) {
    return (
        <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300"
        >
            <CircleCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <p>{children}</p>
        </div>
    );
}