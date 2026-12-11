import { DJEditor } from '../core/editor';
import type {
  DJEditorConfig,
  DJEditorInstance,
  EditorChangeMeta,
  ThemeMode,
  ThemeTokens,
  ToolbarConfig,
} from '../types';

const BaseHTMLElement: typeof HTMLElement =
  typeof HTMLElement !== 'undefined' ? HTMLElement : (class {} as typeof HTMLElement);

export class DJEditorElement extends BaseHTMLElement {
  static get observedAttributes(): string[] {
    return [
      'value',
      'placeholder',
      'height',
      'min-height',
      'max-height',
      'font-size',
      'font-family',
      'theme',
      'toolbar',
      'read-only',
      'disabled',
      'resizable',
      'show-footer',
      'max-length',
    ];
  }

  private editor: DJEditor | null = null;
  private shadow: ShadowRoot | null = null;
  private _config: DJEditorConfig = {};
  private _suppressAttrValueSync = false;

  constructor() {
    super();
    if (typeof this.attachShadow === 'function') {
      this.shadow = this.attachShadow({ mode: 'open' });
    }
  }

  connectedCallback(): void {
    if (!this.shadow || this.editor) return;

    const initialConfig = this.buildConfigFromAttributes();
    this.editor = new DJEditor(this.shadow, {
      ...initialConfig,
      ...this._config,
      onChange: (html: string, meta: EditorChangeMeta) => {
        this._suppressAttrValueSync = true;
        this._config.value = html;
        this._suppressAttrValueSync = false;
        this._config.onChange?.(html, meta);
        this.dispatchEvent(
          new CustomEvent('dj-change', {
            detail: { html, ...meta },
            bubbles: true,
            composed: true,
          })
        );
      },
      onFocus: () => {
        this._config.onFocus?.();
        this.dispatchEvent(new CustomEvent('dj-focus', { bubbles: true, composed: true }));
      },
      onBlur: () => {
        this._config.onBlur?.();
        this.dispatchEvent(new CustomEvent('dj-blur', { bubbles: true, composed: true }));
      },
      onReady: (ed) => {
        this._config.onReady?.(ed);
        this.dispatchEvent(new CustomEvent('dj-ready', { detail: { editor: ed }, bubbles: true, composed: true }));
      },
    });
  }

  disconnectedCallback(): void {
    this.editor?.destroy();
    this.editor = null;
  }

  attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
    if (oldVal === newVal || !this.editor) return;
    if (name === 'value' && this._suppressAttrValueSync) return;

    const patch = this.attributeToConfigPatch(name, newVal);
    if (patch) {
      this.editor.updateConfig(patch);
    }
  }

  private buildConfigFromAttributes(): DJEditorConfig {
    const cfg: DJEditorConfig = {};
    for (const attr of DJEditorElement.observedAttributes) {
      if (this.hasAttribute(attr)) {
        Object.assign(cfg, this.attributeToConfigPatch(attr, this.getAttribute(attr)));
      }
    }
    return cfg;
  }

  private attributeToConfigPatch(name: string, val: string | null): Partial<DJEditorConfig> | null {
    switch (name) {
      case 'value':
        return { value: val ?? '' };
      case 'placeholder':
        return { placeholder: val ?? '' };
      case 'height':
        return val ? { height: /^\d+$/.test(val) ? Number(val) : val } : null;
      case 'min-height':
        return val ? { minHeight: /^\d+$/.test(val) ? Number(val) : val } : null;
      case 'max-height':
        return val ? { maxHeight: /^\d+$/.test(val) ? Number(val) : val } : null;
      case 'font-size':
        return val ? { fontSize: val } : null;
      case 'font-family':
        return val ? { fontFamily: val } : null;
      case 'theme':
        return val ? { theme: val as ThemeMode } : null;
      case 'toolbar': {
        if (!val) return null;
        if (val === 'minimal' || val === 'standard' || val === 'full') {
          return { toolbar: val };
        }
        try {
          return { toolbar: JSON.parse(val) as ToolbarConfig };
        } catch {
          return { toolbar: val.split(',').map((s) => s.trim()) as ToolbarConfig };
        }
      }
      case 'read-only':
        return { readOnly: val !== null && val !== 'false' };
      case 'disabled':
        return { disabled: val !== null && val !== 'false' };
      case 'resizable':
        return { resizable: val !== null && val !== 'false' };
      case 'show-footer':
        return { showFooter: val !== 'false' };
      case 'max-length':
        return val ? { maxLength: Number(val) } : { maxLength: undefined };
      default:
        return null;
    }
  }

  // ---- JS Property API ----

  get value(): string {
    return this.editor ? this.editor.getHTML() : this._config.value || '';
  }

  set value(html: string) {
    this._config.value = html;
    if (this.editor && this.editor.getHTML() !== html) {
      this.editor.setHTML(html, false);
    }
  }

  get config(): DJEditorConfig {
    return this.editor ? this.editor.getConfig() : this._config;
  }

  set config(next: DJEditorConfig) {
    this._config = { ...this._config, ...next };
    this.editor?.updateConfig(next);
  }

  set toolbar(toolbar: ToolbarConfig) {
    this._config.toolbar = toolbar;
    this.editor?.setToolbar(toolbar);
  }

  set themeTokens(tokens: ThemeTokens) {
    this._config.themeTokens = tokens;
    this.editor?.updateConfig({ themeTokens: tokens });
  }

  public getEditor(): DJEditorInstance | null {
    return this.editor;
  }

  public updateConfig(partial: Partial<DJEditorConfig>): void {
    this._config = { ...this._config, ...partial };
    this.editor?.updateConfig(partial);
  }

  public getHTML(): string {
    return this.editor ? this.editor.getHTML() : '';
  }

  public setHTML(html: string, emitChange = true): void {
    this.editor?.setHTML(html, emitChange);
  }

  public getText(): string {
    return this.editor ? this.editor.getText() : '';
  }
}

export function registerDJEditor(tagName = 'dj-editor'): void {
  if (typeof window === 'undefined' || typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, DJEditorElement);
  }
}

registerDJEditor();
