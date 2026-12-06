/** Batches expiring within this many days are highlighted. */
export const EXPIRY_WARNING_DAYS = 90;

export function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export function formatNumber(value: number): string {
    return value.toLocaleString("en-IN");
}

/** Whole days from now until the given date (negative if already past). */
export function daysUntil(iso: string): number {
    return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

export function formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(value);
}