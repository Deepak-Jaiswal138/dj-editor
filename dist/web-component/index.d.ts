import type { DJEditorConfig, DJEditorInstance, ThemeTokens, ToolbarConfig } from '../types';
declare const BaseHTMLElement: typeof HTMLElement;
export declare class DJEditorElement extends BaseHTMLElement {
    static get observedAttributes(): string[];
    private editor;
    private shadow;
    private _config;
    private _suppressAttrValueSync;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void;
    private buildConfigFromAttributes;
    private attributeToConfigPatch;
    get value(): string;
    set value(html: string);
    get config(): DJEditorConfig;
    set config(next: DJEditorConfig);
    set toolbar(toolbar: ToolbarConfig);
    set themeTokens(tokens: ThemeTokens);
    getEditor(): DJEditorInstance | null;
    updateConfig(partial: Partial<DJEditorConfig>): void;
    getHTML(): string;
    setHTML(html: string, emitChange?: boolean): void;
    getText(): string;
}
export declare function registerDJEditor(tagName?: string): void;
export {};
