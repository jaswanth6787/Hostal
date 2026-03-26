/**
 * Checks if a string is a valid MongoDB ObjectId (24-character hex string).
 */
export function isValidObjectId(id: string | undefined | null): boolean {
    if (!id) return false;
    return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Basic email format validation.
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Sanitizes input strings by trimming whitespace and escaping basic HTML characters
 * to prevent simple XSS. Note: React already escapes by default, but this adds extra layer.
 */
export function sanitizeString(str: string): string {
    if (typeof str !== 'string') return '';
    return str.trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
