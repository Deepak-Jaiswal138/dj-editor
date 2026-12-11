import { DJEditor } from '../core/editor';
import type { DJEditorConfig, DJEditorInstance, EditorChangeMeta } from '../types';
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
export function createAngularEditorAdapter(
  hostElement: HTMLElement,
  config: DJEditorConfig = {}
): AngularControlValueAccessorAdapter {
  let onChangeFn: (html: string) => void = () => {};
  let onTouchedFn: () => void = () => {};

  const editor = new DJEditor(hostElement, {
    ...config,
    onChange: (html: string, meta: EditorChangeMeta) => {
      onChangeFn(html);
      config.onChange?.(html, meta);
    },
    onBlur: () => {
      onTouchedFn();
      config.onBlur?.();
    },
  });

  return {
    editor,
    writeValue(html: string | null | undefined) {
      editor.setHTML(html ?? '', false);
    },
    registerOnChange(fn: (html: string) => void) {
      onChangeFn = fn;
    },
    registerOnTouched(fn: () => void) {
      onTouchedFn = fn;
    },
    setDisabledState(isDisabled: boolean) {
      editor.setDisabled(isDisabled);
    },
    updateConfig(partial: Partial<DJEditorConfig>) {
      editor.updateConfig(partial);
    },
    destroy() {
      editor.destroy();
    },
  };
}

registerDJEditor();
