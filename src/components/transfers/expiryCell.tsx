import { EXPIRY_WARNING_DAYS, daysUntil, formatDate } from "@/lib/format";

/** Expiry date, shown in red when expired or within 90 days. */
export default function ExpiryCell({ date }: { date: string }) {
    const days = daysUntil(date);
    const expired = days < 0;
    const warn = expired || days <= EXPIRY_WARNING_DAYS;

    return (
        <>
            <div className={warn ? "text-destructive" : undefined}>{formatDate(date)}</div>
            {warn && (
                <div className="text-xs text-destructive">
                    {expired ? "Expired" : `Expires in ${days} days`}
                </div>
            )}
        </>
    );
}