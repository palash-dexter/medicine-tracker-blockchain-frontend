/** What each QR code contains: a link to the public verify page for that serial. */
export function verifyUrl(serial: string): string {
    return `${window.location.origin}/verify/${encodeURIComponent(serial)}`;
}