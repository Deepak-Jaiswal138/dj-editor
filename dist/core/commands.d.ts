import type { ActiveFormats } from '../types';
export declare function saveSelection(root: HTMLElement): Range | null;
export declare function restoreSelection(root: HTMLElement, range: Range | null): void;
export declare function runEditorCommand(editable: HTMLElement, command: string, value?: string): void;
export declare function getActiveFormats(editable: HTMLElement): ActiveFormats;
