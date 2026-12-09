/**
 * QR codes hold a link like https://<site>/verify/<serial>.
 * This pulls the serial out of a link, or returns plain text as it is.
 */
export function serialFromQr(text: string): string {
    const value = text.trim();
    try {
        const url = new URL(value);
        const last = url.pathname.split("/").filter(Boolean).pop();
        return last ? decodeURIComponent(last) : value;
    } catch {
        return value;
    }
}