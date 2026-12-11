import type { DJEditorConfig, DJEditorInstance } from '../types';
import { registerDJEditor } from '../web-component/index';
export { registerDJEditor };
export interface AngularControlValueAccessorAdapter {
    editor: DJEditorInstance;
    writeValue(html: string | null | undefined): void;
    registerOnChange(fn: (html: string) => void): void;
    registerOnTouched(fn: () => void): void;
    setDisabledState(isDisabled: boolean): void;
    updateConfig(partial: Partial<DJEditorConfig>): void;
    destroy(): void;
}
/**
 * Mounts DJEditor onto an Angular ElementRef.nativeElement and returns a
 * ControlValueAccessor-compatible adapter for seamless Reactive Forms / ngModel integration.
 */
export declare function createAngularEditorAdapter(hostElement: HTMLElement, config?: DJEditorConfig): AngularControlValueAccessorAdapter;
