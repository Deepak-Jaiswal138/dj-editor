export type BuiltinToolbarItem = 'bold' | 'italic' | 'underline' | 'strikethrough' | 'code' | 'subscript' | 'superscript' | 'clearFormat' | 'heading' | 'fontSize' | 'fontFamily' | 'textColor' | 'highlightColor' | 'alignLeft' | 'alignCenter' | 'alignRight' | 'alignJustify' | 'bulletList' | 'orderedList' | 'taskList' | 'indent' | 'outdent' | 'blockquote' | 'codeBlock' | 'link' | 'image' | 'table' | 'hr' | 'undo' | 'redo' | 'source' | 'fullscreen' | 'export' | '|';
export interface CustomToolbarButton {
    id: string;
    label: string;
    title?: string;
    /** Raw SVG string or text */
    icon?: string;
    isActive?: (editor: DJEditorInstance) => boolean;
    onClick: (editor: DJEditorInstance) => void;
}
export type ToolbarItem = BuiltinToolbarItem | CustomToolbarButton;
export type ToolbarPreset = 'minimal' | 'standard' | 'full';
export type ToolbarPosition = 'top' | 'bottom' | 'none';
export interface ToolbarObjectConfig {
    items: ToolbarPreset | ToolbarItem[];
    position?: ToolbarPosition;
    sticky?: boolean;
    wrap?: boolean;
}
export type ToolbarConfig = ToolbarPreset | ToolbarItem[] | ToolbarObjectConfig;
export interface FontSizeOption {
    label: string;
    value: string;
}
export interface FontFamilyOption {
    label: string;
    value: string;
}
export type ThemeMode = 'light' | 'dark' | 'auto';
export interface ThemeTokens {
    accentColor?: string;
    backgroundColor?: string;
    textColor?: string;
    toolbarBg?: string;
    borderColor?: string;
    borderRadius?: string;
    fontFamily?: string;
    placeholderColor?: string;
}
export interface EditorChangeMeta {
    text: string;
    wordCount: number;
    charCount: number;
}
export interface ActiveFormats {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strikethrough: boolean;
    code: boolean;
    subscript: boolean;
    superscript: boolean;
    bulletList: boolean;
    orderedList: boolean;
    blockquote: boolean;
    heading: string;
    fontSize: string;
    fontFamily: string;
    align: 'left' | 'center' | 'right' | 'justify';
    link: boolean;
}
export interface DJEditorConfig {
    /** Initial HTML content */
    value?: string;
    /** Placeholder text when editor is empty */
    placeholder?: string;
    /** Editor content area height (number = px, or CSS string like '400px', '50vh', 'auto') */
    height?: number | string;
    /** Minimum height of the content area */
    minHeight?: number | string;
    /** Maximum height of the content area */
    maxHeight?: number | string;
    /** Allow vertical resizing of the editor area */
    resizable?: boolean;
    /** Default font size in the editor (e.g. '16px') */
    fontSize?: string;
    /** Default font family in the editor */
    fontFamily?: string;
    /** Available font sizes in the toolbar dropdown */
    fontSizeOptions?: Array<string | FontSizeOption>;
    /** Available font families in the toolbar dropdown */
    fontFamilyOptions?: FontFamilyOption[];
    /** Toolbar preset, item list, or detailed toolbar config */
    toolbar?: ToolbarConfig;
    /** Color theme mode */
    theme?: ThemeMode;
    /** Custom CSS theme token overrides */
    themeTokens?: ThemeTokens;
    /** Read-only mode (content cannot be edited) */
    readOnly?: boolean;
    /** Disabled mode */
    disabled?: boolean;
    /** Enable browser spellcheck */
    spellCheck?: boolean;
    /** Focus editor on mount */
    autoFocus?: boolean;
    /** Maximum character limit */
    maxLength?: number;
    /** Show bottom status bar with word/character count */
    showFooter?: boolean;
    /** Sanitize HTML input/output to prevent XSS (default: true) */
    sanitize?: boolean;
    /** Custom CSS class added to the root editor container */
    className?: string;
    /** Called whenever editor content changes */
    onChange?: (html: string, meta: EditorChangeMeta) => void;
    /** Called when editor gains focus */
    onFocus?: () => void;
    /** Called when editor loses focus */
    onBlur?: () => void;
    /** Called when editor is initialized */
    onReady?: (editor: DJEditorInstance) => void;
    /** Called when selection or formatting state changes */
    onSelectionChange?: (formats: ActiveFormats) => void;
}
export type ExportFormat = 'html' | 'md' | 'txt' | 'json';
export interface ExportHTMLOptions {
    /** Wrap in a full <!DOCTYPE html> document with basic typography styles */
    fullDocument?: boolean;
    /** Document <title> when fullDocument is true */
    title?: string;
}
export interface ExportJSONResult {
    html: string;
    text: string;
    wordCount: number;
    charCount: number;
    exportedAt: string;
}
export interface DJEditorInstance {
    getHTML(): string;
    setHTML(html: string, emitChange?: boolean): void;
    getText(): string;
    insertHTML(html: string): void;
    insertText(text: string): void;
    clear(): void;
    focus(): void;
    blur(): void;
    isEmpty(): boolean;
    getWordCount(): number;
    getCharCount(): number;
    getConfig(): Readonly<DJEditorConfig>;
    updateConfig(partial: Partial<DJEditorConfig>): void;
    setHeight(height: number | string): void;
    setFontSize(fontSize: string): void;
    setFontFamily(fontFamily: string): void;
    setToolbar(toolbar: ToolbarConfig): void;
    setTheme(theme: ThemeMode, tokens?: ThemeTokens): void;
    setReadOnly(readOnly: boolean): void;
    setDisabled(disabled: boolean): void;
    execCommand(command: string, value?: string): void;
    toggleSourceView(force?: boolean): void;
    toggleFullscreen(force?: boolean): void;
    exportHTML(options?: ExportHTMLOptions): string;
    exportMarkdown(): string;
    exportText(): string;
    exportJSON(): ExportJSONResult;
    downloadExport(format: ExportFormat, filename?: string): void;
    copyExport(format: ExportFormat): Promise<boolean>;
    destroy(): void;
}
