import type { ActiveFormats, DJEditorConfig, DJEditorInstance, FontFamilyOption, FontSizeOption, ToolbarConfig, ToolbarItem, ToolbarPreset } from '../types';
export declare const TOOLBAR_PRESETS: Record<ToolbarPreset, ToolbarItem[]>;
export declare const DEFAULT_FONT_SIZES: FontSizeOption[];
export declare const DEFAULT_FONT_FAMILIES: FontFamilyOption[];
export interface ResolvedToolbar {
    items: ToolbarItem[];
    position: 'top' | 'bottom' | 'none';
    sticky: boolean;
    wrap: boolean;
}
export declare function resolveToolbarConfig(config?: ToolbarConfig): ResolvedToolbar;
export interface ToolbarController {
    element: HTMLElement;
    updateActiveState(formats: ActiveFormats, state: {
        sourceMode: boolean;
        fullscreen: boolean;
    }): void;
}
export interface ToolbarBuildDeps {
    doc: Document;
    config: DJEditorConfig;
    editor: DJEditorInstance;
    onCommand: (command: string, value?: string) => void;
    onOpenPopover: (type: 'link' | 'image' | 'table' | 'export') => void;
    onToggleSource: () => void;
    onToggleFullscreen: () => void;
}
export declare function buildToolbar(deps: ToolbarBuildDeps): ToolbarController;
