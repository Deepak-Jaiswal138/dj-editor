import type {
  ActiveFormats,
  CustomToolbarButton,
  DJEditorConfig,
  DJEditorInstance,
  FontFamilyOption,
  FontSizeOption,
  ToolbarConfig,
  ToolbarItem,
  ToolbarObjectConfig,
  ToolbarPreset,
} from '../types';
import { ICONS } from './icons';

export const TOOLBAR_PRESETS: Record<ToolbarPreset, ToolbarItem[]> = {
  minimal: ['bold', 'italic', 'underline', '|', 'bulletList', 'orderedList', '|', 'link', 'clearFormat'],
  standard: [
    'undo',
    'redo',
    '|',
    'heading',
    'fontSize',
    '|',
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'code',
    '|',
    'textColor',
    'highlightColor',
    '|',
    'alignLeft',
    'alignCenter',
    'alignRight',
    '|',
    'bulletList',
    'orderedList',
    'blockquote',
    '|',
    'link',
    'image',
    'clearFormat',
  ],
  full: [
    'undo',
    'redo',
    '|',
    'heading',
    'fontSize',
    'fontFamily',
    '|',
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'code',
    'subscript',
    'superscript',
    'clearFormat',
    '|',
    'textColor',
    'highlightColor',
    '|',
    'alignLeft',
    'alignCenter',
    'alignRight',
    'alignJustify',
    '|',
    'bulletList',
    'orderedList',
    'taskList',
    'indent',
    'outdent',
    '|',
    'blockquote',
    'codeBlock',
    'link',
    'image',
    'table',
    'hr',
    '|',
    'source',
    'fullscreen',
    'export',
  ],
};

export const DEFAULT_FONT_SIZES: FontSizeOption[] = [
  { label: '12px', value: '12px' },
  { label: '14px', value: '14px' },
  { label: '16px', value: '16px' },
  { label: '18px', value: '18px' },
  { label: '20px', value: '20px' },
  { label: '24px', value: '24px' },
  { label: '28px', value: '28px' },
  { label: '32px', value: '32px' },
];

export const DEFAULT_FONT_FAMILIES: FontFamilyOption[] = [
  { label: 'Default', value: 'inherit' },
  { label: 'Sans Serif', value: 'Inter, system-ui, -apple-system, sans-serif' },
  { label: 'Serif', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Monospace', value: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
];

const BUTTON_TITLES: Record<string, string> = {
  bold: 'Bold (Ctrl+B)',
  italic: 'Italic (Ctrl+I)',
  underline: 'Underline (Ctrl+U)',
  strikethrough: 'Strikethrough',
  code: 'Inline Code',
  subscript: 'Subscript',
  superscript: 'Superscript',
  clearFormat: 'Clear Formatting',
  alignLeft: 'Align Left',
  alignCenter: 'Align Center',
  alignRight: 'Align Right',
  alignJustify: 'Justify',
  bulletList: 'Bullet List',
  orderedList: 'Numbered List',
  taskList: 'Task List',
  indent: 'Increase Indent',
  outdent: 'Decrease Indent',
  blockquote: 'Blockquote',
  codeBlock: 'Code Block',
  link: 'Insert Link',
  image: 'Insert Image',
  table: 'Insert Table',
  hr: 'Horizontal Rule',
  undo: 'Undo (Ctrl+Z)',
  redo: 'Redo (Ctrl+Shift+Z)',
  source: 'Toggle HTML Source',
  fullscreen: 'Toggle Fullscreen',
  export: 'Export Document',
  textColor: 'Text Color',
  highlightColor: 'Highlight Color',
};

export interface ResolvedToolbar {
  items: ToolbarItem[];
  position: 'top' | 'bottom' | 'none';
  sticky: boolean;
  wrap: boolean;
}

export function resolveToolbarConfig(config?: ToolbarConfig): ResolvedToolbar {
  if (!config) {
    return { items: TOOLBAR_PRESETS.standard, position: 'top', sticky: false, wrap: true };
  }
  if (typeof config === 'string') {
    return {
      items: TOOLBAR_PRESETS[config] || TOOLBAR_PRESETS.standard,
      position: 'top',
      sticky: false,
      wrap: true,
    };
  }
  if (Array.isArray(config)) {
    return { items: config, position: 'top', sticky: false, wrap: true };
  }
  const obj = config as ToolbarObjectConfig;
  const items = Array.isArray(obj.items)
    ? obj.items
    : TOOLBAR_PRESETS[obj.items] || TOOLBAR_PRESETS.standard;
  return {
    items,
    position: obj.position || 'top',
    sticky: Boolean(obj.sticky),
    wrap: obj.wrap !== false,
  };
}

export interface ToolbarController {
  element: HTMLElement;
  updateActiveState(formats: ActiveFormats, state: { sourceMode: boolean; fullscreen: boolean }): void;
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

export function buildToolbar(deps: ToolbarBuildDeps): ToolbarController {
  const { doc, config, editor, onCommand, onOpenPopover, onToggleSource, onToggleFullscreen } = deps;
  const resolved = resolveToolbarConfig(config.toolbar);

  const bar = doc.createElement('div');
  bar.className = 'dj-toolbar';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Rich text formatting');

  if (resolved.position === 'bottom') bar.classList.add('dj-toolbar-bottom');
  if (resolved.sticky) bar.classList.add('dj-toolbar-sticky');
  if (!resolved.wrap) bar.classList.add('dj-toolbar-nowrap');
  if (resolved.position === 'none') bar.style.display = 'none';

  const buttons = new Map<string, HTMLButtonElement>();
  const customButtons: Array<{ btn: HTMLButtonElement; spec: CustomToolbarButton }> = [];
  let headingSelect: HTMLSelectElement | null = null;
  let fontSizeSelect: HTMLSelectElement | null = null;
  let fontFamilySelect: HTMLSelectElement | null = null;

  for (const item of resolved.items) {
    if (item === '|') {
      const sep = doc.createElement('span');
      sep.className = 'dj-toolbar-sep';
      sep.setAttribute('aria-hidden', 'true');
      bar.appendChild(sep);
      continue;
    }

    if (typeof item === 'object') {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'dj-btn';
      btn.title = item.title || item.label;
      btn.setAttribute('aria-label', item.title || item.label);
      btn.innerHTML = item.icon ? `${item.icon}<span>${item.label}</span>` : item.label;
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => item.onClick(editor));
      bar.appendChild(btn);
      customButtons.push({ btn, spec: item });
      continue;
    }

    if (item === 'heading') {
      const select = doc.createElement('select');
      select.className = 'dj-select';
      select.title = 'Text Style';
      select.setAttribute('aria-label', 'Text Style');
      const options = [
        { label: 'Paragraph', value: 'p' },
        { label: 'Heading 1', value: 'h1' },
        { label: 'Heading 2', value: 'h2' },
        { label: 'Heading 3', value: 'h3' },
        { label: 'Heading 4', value: 'h4' },
      ];
      for (const opt of options) {
        const o = doc.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        select.appendChild(o);
      }
      select.addEventListener('change', () => onCommand('heading', select.value));
      bar.appendChild(select);
      headingSelect = select;
      continue;
    }

    if (item === 'fontSize') {
      const select = doc.createElement('select');
      select.className = 'dj-select';
      select.title = 'Font Size';
      select.setAttribute('aria-label', 'Font Size');
      const rawOptions = config.fontSizeOptions || DEFAULT_FONT_SIZES;
      const normalized = rawOptions.map((opt) =>
        typeof opt === 'string' ? { label: opt, value: opt } : opt
      );
      for (const opt of normalized) {
        const o = doc.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        if (config.fontSize && opt.value === config.fontSize) {
          o.selected = true;
        }
        select.appendChild(o);
      }
      select.addEventListener('change', () => onCommand('fontSize', select.value));
      bar.appendChild(select);
      fontSizeSelect = select;
      continue;
    }

    if (item === 'fontFamily') {
      const select = doc.createElement('select');
      select.className = 'dj-select';
      select.title = 'Font Family';
      select.setAttribute('aria-label', 'Font Family');
      const options = config.fontFamilyOptions || DEFAULT_FONT_FAMILIES;
      for (const opt of options) {
        const o = doc.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        if (config.fontFamily && opt.value === config.fontFamily) {
          o.selected = true;
        }
        select.appendChild(o);
      }
      select.addEventListener('change', () => onCommand('fontFamily', select.value));
      bar.appendChild(select);
      fontFamilySelect = select;
      continue;
    }

    if (item === 'textColor' || item === 'highlightColor') {
      const wrap = doc.createElement('div');
      wrap.className = 'dj-color-wrap';

      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'dj-btn';
      btn.title = BUTTON_TITLES[item];
      btn.setAttribute('aria-label', BUTTON_TITLES[item]);
      btn.innerHTML = ICONS[item] || item;

      const input = doc.createElement('input');
      input.type = 'color';
      input.className = 'dj-color-input';
      input.value = item === 'textColor' ? '#111827' : '#fef08a';
      input.title = BUTTON_TITLES[item];
      input.addEventListener('input', () => onCommand(item, input.value));

      wrap.appendChild(btn);
      wrap.appendChild(input);
      bar.appendChild(wrap);
      continue;
    }

    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'dj-btn';
    btn.title = BUTTON_TITLES[item] || item;
    btn.setAttribute('aria-label', BUTTON_TITLES[item] || item);
    btn.innerHTML = ICONS[item] || item;
    btn.addEventListener('mousedown', (e) => e.preventDefault());

    if (item === 'link' || item === 'image' || item === 'table' || item === 'export') {
      btn.addEventListener('click', () => onOpenPopover(item));
    } else if (item === 'source') {
      btn.addEventListener('click', () => onToggleSource());
    } else if (item === 'fullscreen') {
      btn.addEventListener('click', () => onToggleFullscreen());
    } else {
      btn.addEventListener('click', () => onCommand(item));
    }

    bar.appendChild(btn);
    buttons.set(item, btn);
  }

  return {
    element: bar,
    updateActiveState(formats: ActiveFormats, state: { sourceMode: boolean; fullscreen: boolean }) {
      const toggle = (key: string, active: boolean) => {
        const btn = buttons.get(key);
        if (btn) btn.classList.toggle('dj-active', active);
      };

      toggle('bold', formats.bold);
      toggle('italic', formats.italic);
      toggle('underline', formats.underline);
      toggle('strikethrough', formats.strikethrough);
      toggle('code', formats.code);
      toggle('subscript', formats.subscript);
      toggle('superscript', formats.superscript);
      toggle('bulletList', formats.bulletList);
      toggle('orderedList', formats.orderedList);
      toggle('blockquote', formats.blockquote);
      toggle('link', formats.link);
      toggle('alignLeft', formats.align === 'left');
      toggle('alignCenter', formats.align === 'center');
      toggle('alignRight', formats.align === 'right');
      toggle('alignJustify', formats.align === 'justify');
      toggle('source', state.sourceMode);
      toggle('fullscreen', state.fullscreen);

      if (headingSelect) {
        headingSelect.value = formats.heading || 'p';
      }
      if (fontSizeSelect && formats.fontSize) {
        const match = Array.from(fontSizeSelect.options).find((o) => o.value === formats.fontSize);
        if (match) fontSizeSelect.value = formats.fontSize;
      }
      if (fontFamilySelect && formats.fontFamily) {
        const match = Array.from(fontFamilySelect.options).find((o) => o.value === formats.fontFamily);
        if (match) fontFamilySelect.value = formats.fontFamily;
      }

      for (const { btn, spec } of customButtons) {
        if (spec.isActive) {
          btn.classList.toggle('dj-active', spec.isActive(editor));
        }
      }
    },
  };
}
