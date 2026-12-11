/**
 * Sanitizes an HTML string using the browser DOMParser (safe in SSR when DOMParser is absent).
 */
export declare function sanitizeHTML(html: string): string;
export declare function extractText(html: string): string;
export declare function countWords(text: string): number;
export declare function countChars(text: string): number;
