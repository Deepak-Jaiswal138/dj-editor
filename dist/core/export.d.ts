import type { ExportFormat, ExportHTMLOptions, ExportJSONResult } from '../types';
export declare function formatHTMLExport(html: string, options?: ExportHTMLOptions): string;
export declare function htmlToMarkdown(html: string): string;
export declare function formatJSONExport(html: string): ExportJSONResult;
export declare function getExportPayload(html: string, format: ExportFormat, options?: ExportHTMLOptions): {
    content: string;
    mimeType: string;
    extension: string;
};
export declare function triggerFileDownload(content: string, filename: string, mimeType: string): void;
export declare function copyToClipboard(text: string): Promise<boolean>;
