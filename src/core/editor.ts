import type {
  DJEditorConfig,
  DJEditorInstance,
  EditorChangeMeta,
  ExportFormat,
  ExportHTMLOptions,
  ExportJSONResult,
  ThemeMode,
  ThemeTokens,
  ToolbarConfig,
} from '../types';
import { getActiveFormats, restoreSelection, runEditorCommand, saveSelection } from './commands';
import {
  copyToClipboard,
  formatHTMLExport,
  formatJSONExport,
  getExportPayload,
  htmlToMarkdown,
  triggerFileDownload,
} from './export';
import { countChars, countWords, extractText, sanitizeHTML } from './sanitize';
import { injectEditorStyles } from './styles';
import { buildToolbar, ToolbarController } from './toolbar';

function toCssSize(value: number | string | undefined, fallback: string): string {
  if (value === undefined || value === null) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}

export class DJEditor implements DJEditorInstance {
  private host: HTMLElement | ShadowRoot;
  private doc: Document;
  private config: DJEditorConfig;

  private rootEl: HTMLElement;
  private toolbarCtrl!: ToolbarController;
  private contentWrapEl: HTMLElement;
  private editableEl: HTMLElement;
  private sourceEl: HTMLTextAreaElement | null = null;
  private popoverEl: HTMLElement | null = null;
  private footerEl: HTMLElement | null = null;

  private sourceMode = false;
  private fullscreen = false;
  private savedRange: Range | null = null;
  private destroyed = false;

  private onDocSelectionChange = (): void => {
    if (this.destroyed || this.sourceMode) return;
    this.syncToolbarState();
  };

  constructor(container: HTMLElement | ShadowRoot, config: DJEditorConfig = {}) {
    this.host = container;
    this.doc = container instanceof ShadowRoot ? container.ownerDocument : container.ownerDocument || document;
    this.config = {
      placeholder: 'Start writing...',
      height: 280,
      minHeight: 140,
      fontSize: '16px',
      theme: 'light',
      toolbar: 'standard',
      spellCheck: true,
      sanitize: true,
      showFooter: true,
      ...config,
    };

    const styleRoot = container instanceof ShadowRoot ? container : this.doc;
    injectEditorStyles(styleRoot);

    this.rootEl = this.doc.createElement('div');
    this.rootEl.className = 'dj-editor';

    this.contentWrapEl = this.doc.createElement('div');
    this.contentWrapEl.className = 'dj-content-wrap';

    this.editableEl = this.doc.createElement('div');
    this.editableEl.className = 'dj-content';
    this.editableEl.setAttribute('role', 'textbox');
    this.editableEl.setAttribute('aria-multiline', 'true');

    this.contentWrapEl.appendChild(this.editableEl);
    this.rootEl.appendChild(this.contentWrapEl);

    this.rebuildToolbar();
    this.applyAllConfig();

    if (this.config.value) {
      this.setHTML(this.config.value, false);
    } else {
      this.syncEmptyState();
    }

    this.bindEditableEvents();
    this.host.appendChild(this.rootEl);

    if (this.config.autoFocus && !this.config.readOnly && !this.config.disabled) {
      queueMicrotask(() => this.focus());
    }

    this.config.onReady?.(this);
  }

  private rebuildToolbar(): void {
    if (this.toolbarCtrl) {
      this.toolbarCtrl.element.remove();
    }
    this.toolbarCtrl = buildToolbar({
      doc: this.doc,
      config: this.config,
      editor: this,
      onCommand: (cmd, val) => this.execCommand(cmd, val),
      onOpenPopover: (type) => this.openPopover(type),
      onToggleSource: () => this.toggleSourceView(),
      onToggleFullscreen: () => this.toggleFullscreen(),
    });
    this.rootEl.insertBefore(this.toolbarCtrl.element, this.contentWrapEl);
  }

  private applyAllConfig(): void {
    const c = this.config;

    this.rootEl.className = `dj-editor${c.className ? ` ${c.className}` : ''}`;
    if (c.disabled) this.rootEl.classList.add('dj-disabled');
    if (this.fullscreen) this.rootEl.classList.add('dj-fullscreen');

    this.rootEl.setAttribute('data-theme', c.theme || 'light');

    // Dynamic CSS variables
    const style = this.rootEl.style;
    style.setProperty('--dj-height', toCssSize(c.height, '280px'));
    style.setProperty('--dj-min-height', toCssSize(c.minHeight, '140px'));
    style.setProperty('--dj-max-height', c.maxHeight !== undefined ? toCssSize(c.maxHeight, 'none') : 'none');
    style.setProperty('--dj-font-size', c.fontSize || '16px');
    if (c.fontFamily) style.setProperty('--dj-font-family', c.fontFamily);

    const tokens = c.themeTokens;
    if (tokens) {
      if (tokens.accentColor) style.setProperty('--dj-accent', tokens.accentColor);
      if (tokens.backgroundColor) style.setProperty('--dj-bg', tokens.backgroundColor);
      if (tokens.textColor) style.setProperty('--dj-text', tokens.textColor);
      if (tokens.toolbarBg) style.setProperty('--dj-toolbar-bg', tokens.toolbarBg);
      if (tokens.borderColor) style.setProperty('--dj-border', tokens.borderColor);
      if (tokens.borderRadius) style.setProperty('--dj-radius', tokens.borderRadius);
      if (tokens.fontFamily) style.setProperty('--dj-font-family', tokens.fontFamily);
      if (tokens.placeholderColor) style.setProperty('--dj-placeholder', tokens.placeholderColor);
    }

    this.contentWrapEl.classList.toggle('dj-resizable', Boolean(c.resizable));

    const isEditable = !c.readOnly && !c.disabled;
    this.editableEl.contentEditable = isEditable ? 'true' : 'false';
    this.editableEl.spellcheck = c.spellCheck !== false;
    this.editableEl.setAttribute('data-placeholder', c.placeholder || '');
    this.editableEl.setAttribute('aria-readonly', String(Boolean(c.readOnly)));

    this.syncFooter();
  }

  private bindEditableEvents(): void {
    this.editableEl.addEventListener('input', () => {
      this.enforceMaxLength();
      this.syncEmptyState();
      this.syncFooter();
      this.emitChange();
    });

    this.editableEl.addEventListener('focus', () => {
      this.config.onFocus?.();
      this.syncToolbarState();
    });

    this.editableEl.addEventListener('blur', () => {
      this.savedRange = saveSelection(this.editableEl);
      this.config.onBlur?.();
    });

    this.editableEl.addEventListener('keyup', () => this.syncToolbarState());
    this.editableEl.addEventListener('mouseup', () => this.syncToolbarState());

    this.editableEl.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        this.execCommand(e.shiftKey ? 'outdent' : 'indent');
      }
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'b') {
          e.preventDefault();
          this.execCommand('bold');
        } else if (key === 'i') {
          e.preventDefault();
          this.execCommand('italic');
        } else if (key === 'u') {
          e.preventDefault();
          this.execCommand('underline');
        }
      }
    });

    this.doc.addEventListener('selectionchange', this.onDocSelectionChange);
  }

  private enforceMaxLength(): void {
    const max = this.config.maxLength;
    if (!max || max <= 0) return;
    const text = this.getText();
    if (text.length > max) {
      // Trim excess text nodes safely
      const trimmed = text.slice(0, max);
      this.editableEl.textContent = trimmed;
      this.placeCaretAtEnd();
    }
  }

  private placeCaretAtEnd(): void {
    const range = this.doc.createRange();
    range.selectNodeContents(this.editableEl);
    range.collapse(false);
    const sel = this.doc.defaultView?.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  private syncEmptyState(): void {
    const text = (this.editableEl.textContent || '').replace(/\u200B/g, '').trim();
    const hasMedia = Boolean(this.editableEl.querySelector('img, table, hr, pre, ul, ol'));
    this.editableEl.setAttribute('data-empty', text.length === 0 && !hasMedia ? 'true' : 'false');
  }

  private syncToolbarState(): void {
    const formats = getActiveFormats(this.editableEl);
    this.toolbarCtrl.updateActiveState(formats, {
      sourceMode: this.sourceMode,
      fullscreen: this.fullscreen,
    });
    this.config.onSelectionChange?.(formats);
  }

  private syncFooter(): void {
    if (!this.config.showFooter) {
      if (this.footerEl) {
        this.footerEl.remove();
        this.footerEl = null;
      }
      return;
    }

    if (!this.footerEl) {
      this.footerEl = this.doc.createElement('div');
      this.footerEl.className = 'dj-footer';
      this.rootEl.appendChild(this.footerEl);
    }

    const text = this.getText();
    const words = countWords(text);
    const chars = countChars(text);
    const max = this.config.maxLength;

    const leftText = `${words} ${words === 1 ? 'word' : 'words'} · ${chars} ${chars === 1 ? 'char' : 'chars'}`;
    const rightText = max ? `${chars} / ${max}` : this.config.readOnly ? 'Read-only' : '';
    const isNearLimit = Boolean(max && chars >= max * 0.9);

    this.footerEl.innerHTML = `<span>${leftText}</span><span class="${isNearLimit ? 'dj-footer-limit-warn' : ''}">${rightText}</span>`;
  }

  private emitChange(): void {
    if (!this.config.onChange) return;
    const html = this.getHTML();
    const text = this.getText();
    const meta: EditorChangeMeta = {
      text,
      wordCount: countWords(text),
      charCount: countChars(text),
    };
    this.config.onChange(html, meta);
  }

  private openPopover(type: 'link' | 'image' | 'table' | 'export'): void {
    this.closePopover();
    this.savedRange = saveSelection(this.editableEl);

    const pop = this.doc.createElement('div');
    pop.className = 'dj-popover';

    if (type === 'link' || type === 'image') {
      const input = this.doc.createElement('input');
      input.type = 'url';
      input.placeholder = type === 'link' ? 'https://example.com' : 'https://example.com/image.png';

      const applyBtn = this.doc.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'dj-popover-btn';
      applyBtn.textContent = type === 'link' ? 'Apply Link' : 'Insert Image';

      const apply = () => {
        const val = input.value.trim();
        restoreSelection(this.editableEl, this.savedRange);
        if (val) {
          this.execCommand(type, val);
        }
        this.closePopover();
      };

      applyBtn.addEventListener('click', apply);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          apply();
        } else if (e.key === 'Escape') {
          this.closePopover();
        }
      });

      pop.appendChild(input);
      pop.appendChild(applyBtn);

      if (type === 'link') {
        const unlinkBtn = this.doc.createElement('button');
        unlinkBtn.type = 'button';
        unlinkBtn.className = 'dj-popover-btn dj-secondary';
        unlinkBtn.textContent = 'Remove';
        unlinkBtn.addEventListener('click', () => {
          restoreSelection(this.editableEl, this.savedRange);
          this.execCommand('link', '');
          this.closePopover();
        });
        pop.appendChild(unlinkBtn);
      }

      const cancelBtn = this.doc.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'dj-popover-btn dj-secondary';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => this.closePopover());
      pop.appendChild(cancelBtn);

      this.rootEl.insertBefore(pop, this.contentWrapEl);
      this.popoverEl = pop;
      input.focus();
      return;
    }

    if (type === 'table') {
      const rowsInput = this.doc.createElement('input');
      rowsInput.type = 'number';
      rowsInput.min = '1';
      rowsInput.max = '20';
      rowsInput.value = '3';
      rowsInput.style.minWidth = '70px';
      rowsInput.style.width = '70px';

      const colsInput = this.doc.createElement('input');
      colsInput.type = 'number';
      colsInput.min = '1';
      colsInput.max = '12';
      colsInput.value = '3';
      colsInput.style.minWidth = '70px';
      colsInput.style.width = '70px';

      const applyBtn = this.doc.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'dj-popover-btn';
      applyBtn.textContent = 'Insert Table';
      applyBtn.addEventListener('click', () => {
        restoreSelection(this.editableEl, this.savedRange);
        this.execCommand('table', `${rowsInput.value}x${colsInput.value}`);
        this.closePopover();
      });

      const cancelBtn = this.doc.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'dj-popover-btn dj-secondary';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => this.closePopover());

      const label = this.doc.createElement('span');
      label.textContent = 'Rows × Cols:';
      label.style.fontSize = '12.5px';

      pop.appendChild(label);
      pop.appendChild(rowsInput);
      pop.appendChild(colsInput);
      pop.appendChild(applyBtn);
      pop.appendChild(cancelBtn);

      this.rootEl.insertBefore(pop, this.contentWrapEl);
      this.popoverEl = pop;
      rowsInput.focus();
      return;
    }

    if (type === 'export') {
      const select = this.doc.createElement('select');
      select.className = 'dj-select';
      select.setAttribute('aria-label', 'Export format');
      const formats: Array<{ label: string; value: ExportFormat }> = [
        { label: 'HTML (.html)', value: 'html' },
        { label: 'Markdown (.md)', value: 'md' },
        { label: 'Plain Text (.txt)', value: 'txt' },
        { label: 'JSON (.json)', value: 'json' },
      ];
      for (const fmt of formats) {
        const opt = this.doc.createElement('option');
        opt.value = fmt.value;
        opt.textContent = fmt.label;
        select.appendChild(opt);
      }

      const downloadBtn = this.doc.createElement('button');
      downloadBtn.type = 'button';
      downloadBtn.className = 'dj-popover-btn';
      downloadBtn.textContent = 'Download';
      downloadBtn.addEventListener('click', () => {
        this.downloadExport(select.value as ExportFormat);
        this.closePopover();
      });

      const copyBtn = this.doc.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'dj-popover-btn dj-secondary';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', async () => {
        const ok = await this.copyExport(select.value as ExportFormat);
        copyBtn.textContent = ok ? 'Copied!' : 'Failed';
        setTimeout(() => {
          if (this.popoverEl) copyBtn.textContent = 'Copy';
        }, 1200);
      });

      const cancelBtn = this.doc.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'dj-popover-btn dj-secondary';
      cancelBtn.textContent = 'Close';
      cancelBtn.addEventListener('click', () => this.closePopover());

      pop.appendChild(select);
      pop.appendChild(downloadBtn);
      pop.appendChild(copyBtn);
      pop.appendChild(cancelBtn);

      this.rootEl.insertBefore(pop, this.contentWrapEl);
      this.popoverEl = pop;
      select.focus();
    }
  }

  private closePopover(): void {
    if (this.popoverEl) {
      this.popoverEl.remove();
      this.popoverEl = null;
    }
  }

  // ---- Public API ----

  public getHTML(): string {
    const raw = this.sourceMode && this.sourceEl ? this.sourceEl.value : this.editableEl.innerHTML;
    return this.config.sanitize !== false ? sanitizeHTML(raw) : raw;
  }

  public setHTML(html: string, emitChange = true): void {
    const clean = this.config.sanitize !== false ? sanitizeHTML(html) : html;
    this.editableEl.innerHTML = clean;
    if (this.sourceMode && this.sourceEl) {
      this.sourceEl.value = clean;
    }
    this.syncEmptyState();
    this.syncFooter();
    if (emitChange) this.emitChange();
  }

  public getText(): string {
    return extractText(this.getHTML());
  }

  public insertHTML(html: string): void {
    if (this.config.readOnly || this.config.disabled) return;
    const clean = this.config.sanitize !== false ? sanitizeHTML(html) : html;
    this.editableEl.focus();
    if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      document.execCommand('insertHTML', false, clean);
    } else {
      this.editableEl.innerHTML += clean;
    }
    this.syncEmptyState();
    this.syncFooter();
    this.emitChange();
  }

  public insertText(text: string): void {
    if (this.config.readOnly || this.config.disabled) return;
    this.editableEl.focus();
    if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      document.execCommand('insertText', false, text);
    } else {
      this.editableEl.textContent = (this.editableEl.textContent || '') + text;
    }
    this.syncEmptyState();
    this.syncFooter();
    this.emitChange();
  }

  public clear(): void {
    this.setHTML('', true);
  }

  public focus(): void {
    if (this.sourceMode && this.sourceEl) {
      this.sourceEl.focus();
    } else {
      this.editableEl.focus();
    }
  }

  public blur(): void {
    if (this.sourceMode && this.sourceEl) {
      this.sourceEl.blur();
    } else {
      this.editableEl.blur();
    }
  }

  public isEmpty(): boolean {
    return this.editableEl.getAttribute('data-empty') === 'true';
  }

  public getWordCount(): number {
    return countWords(this.getText());
  }

  public getCharCount(): number {
    return countChars(this.getText());
  }

  public getConfig(): Readonly<DJEditorConfig> {
    return { ...this.config };
  }

  public updateConfig(partial: Partial<DJEditorConfig>): void {
    const needsToolbarRebuild =
      partial.toolbar !== undefined ||
      partial.fontSizeOptions !== undefined ||
      partial.fontFamilyOptions !== undefined ||
      partial.fontSize !== undefined ||
      partial.fontFamily !== undefined;

    this.config = { ...this.config, ...partial };

    if (partial.value !== undefined) {
      this.setHTML(partial.value, false);
    }

    if (needsToolbarRebuild) {
      this.rebuildToolbar();
    }
    this.applyAllConfig();
    this.syncToolbarState();
  }

  public setHeight(height: number | string): void {
    this.updateConfig({ height });
  }

  public setFontSize(fontSize: string): void {
    this.updateConfig({ fontSize });
  }

  public setFontFamily(fontFamily: string): void {
    this.updateConfig({ fontFamily });
  }

  public setToolbar(toolbar: ToolbarConfig): void {
    this.updateConfig({ toolbar });
  }

  public setTheme(theme: ThemeMode, tokens?: ThemeTokens): void {
    this.updateConfig({ theme, ...(tokens ? { themeTokens: tokens } : {}) });
  }

  public setReadOnly(readOnly: boolean): void {
    this.updateConfig({ readOnly });
  }

  public setDisabled(disabled: boolean): void {
    this.updateConfig({ disabled });
  }

  public execCommand(command: string, value?: string): void {
    if (this.config.readOnly || this.config.disabled || this.sourceMode) return;
    runEditorCommand(this.editableEl, command, value);
    this.syncEmptyState();
    this.syncFooter();
    this.syncToolbarState();
    this.emitChange();
  }

  public toggleSourceView(force?: boolean): void {
    const next = force !== undefined ? force : !this.sourceMode;
    if (next === this.sourceMode) return;
    this.sourceMode = next;

    if (this.sourceMode) {
      this.sourceEl = this.doc.createElement('textarea');
      this.sourceEl.className = 'dj-source';
      this.sourceEl.value = this.editableEl.innerHTML;
      this.sourceEl.readOnly = Boolean(this.config.readOnly);
      this.sourceEl.addEventListener('input', () => {
        this.emitChange();
      });
      this.editableEl.style.display = 'none';
      this.contentWrapEl.appendChild(this.sourceEl);
    } else if (this.sourceEl) {
      this.setHTML(this.sourceEl.value, true);
      this.sourceEl.remove();
      this.sourceEl = null;
      this.editableEl.style.display = '';
    }
    this.syncToolbarState();
  }

  public toggleFullscreen(force?: boolean): void {
    this.fullscreen = force !== undefined ? force : !this.fullscreen;
    this.rootEl.classList.toggle('dj-fullscreen', this.fullscreen);
    this.syncToolbarState();
  }

  public exportHTML(options?: ExportHTMLOptions): string {
    return formatHTMLExport(this.getHTML(), options);
  }

  public exportMarkdown(): string {
    return htmlToMarkdown(this.getHTML());
  }

  public exportText(): string {
    return this.getText();
  }

  public exportJSON(): ExportJSONResult {
    return formatJSONExport(this.getHTML());
  }

  public downloadExport(format: ExportFormat, filename?: string): void {
    const payload = getExportPayload(this.getHTML(), format, { fullDocument: format === 'html' });
    const targetName = filename || `document.${payload.extension}`;
    triggerFileDownload(payload.content, targetName, payload.mimeType);
  }

  public async copyExport(format: ExportFormat): Promise<boolean> {
    const payload = getExportPayload(this.getHTML(), format);
    return copyToClipboard(payload.content);
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.doc.removeEventListener('selectionchange', this.onDocSelectionChange);
    this.closePopover();
    this.rootEl.remove();
  }
}

export function createEditor(container: HTMLElement | ShadowRoot, config?: DJEditorConfig): DJEditor {
  return new DJEditor(container, config);
}
