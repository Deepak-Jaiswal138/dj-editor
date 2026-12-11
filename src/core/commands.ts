import type { ActiveFormats } from '../types';

export function saveSelection(root: HTMLElement): Range | null {
  const sel = getSelectionForNode(root);
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;
  return range.cloneRange();
}

export function restoreSelection(root: HTMLElement, range: Range | null): void {
  if (!range) return;
  const sel = getSelectionForNode(root);
  if (!sel) return;
  sel.removeAllRanges();
  sel.addRange(range);
}

function getSelectionForNode(node: Node): Selection | null {
  const rootNode = node.getRootNode() as unknown as { getSelection?: () => Selection | null };
  if (rootNode && typeof rootNode.getSelection === 'function') {
    return rootNode.getSelection();
  }
  return typeof window !== 'undefined' ? window.getSelection() : null;
}

function exec(command: string, value?: string): void {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return;
  document.execCommand(command, false, value);
}

export function runEditorCommand(editable: HTMLElement, command: string, value?: string): void {
  editable.focus();

  switch (command) {
    case 'bold':
      exec('bold');
      break;
    case 'italic':
      exec('italic');
      break;
    case 'underline':
      exec('underline');
      break;
    case 'strikethrough':
      exec('strikeThrough');
      break;
    case 'subscript':
      exec('subscript');
      break;
    case 'superscript':
      exec('superscript');
      break;
    case 'clearFormat':
      exec('removeFormat');
      break;
    case 'code': {
      toggleInlineTag(editable, 'code');
      break;
    }
    case 'heading': {
      const tag = value || 'p';
      exec('formatBlock', `<${tag}>`);
      break;
    }
    case 'blockquote':
      exec('formatBlock', '<blockquote>');
      break;
    case 'codeBlock':
      exec('formatBlock', '<pre>');
      break;
    case 'fontSize': {
      if (!value) break;
      applyInlineStyle(editable, 'fontSize', value);
      break;
    }
    case 'fontFamily': {
      if (!value) break;
      applyInlineStyle(editable, 'fontFamily', value);
      break;
    }
    case 'textColor':
      if (value) exec('foreColor', value);
      break;
    case 'highlightColor':
      if (value) exec('hiliteColor', value);
      break;
    case 'alignLeft':
      exec('justifyLeft');
      break;
    case 'alignCenter':
      exec('justifyCenter');
      break;
    case 'alignRight':
      exec('justifyRight');
      break;
    case 'alignJustify':
      exec('justifyFull');
      break;
    case 'bulletList':
      exec('insertUnorderedList');
      break;
    case 'orderedList':
      exec('insertOrderedList');
      break;
    case 'taskList':
      insertTaskList(editable);
      break;
    case 'indent':
      exec('indent');
      break;
    case 'outdent':
      exec('outdent');
      break;
    case 'hr':
      exec('insertHorizontalRule');
      break;
    case 'link': {
      if (!value) {
        exec('unlink');
      } else {
        exec('createLink', value);
      }
      break;
    }
    case 'image': {
      if (value) exec('insertImage', value);
      break;
    }
    case 'table': {
      const [rowsStr, colsStr] = (value || '3x3').split('x');
      const rows = Math.max(1, Math.min(20, parseInt(rowsStr, 10) || 3));
      const cols = Math.max(1, Math.min(12, parseInt(colsStr, 10) || 3));
      insertTable(editable, rows, cols);
      break;
    }
    case 'undo':
      exec('undo');
      break;
    case 'redo':
      exec('redo');
      break;
    default:
      exec(command, value);
      break;
  }
}

function toggleInlineTag(editable: HTMLElement, tagName: string): void {
  const sel = getSelectionForNode(editable);
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (!editable.contains(range.commonAncestorContainer)) return;

  const existing = findAncestorTag(range.commonAncestorContainer, tagName, editable);
  if (existing) {
    const parent = existing.parentNode;
    if (parent) {
      while (existing.firstChild) {
        parent.insertBefore(existing.firstChild, existing);
      }
      parent.removeChild(existing);
    }
    return;
  }

  const wrapper = document.createElement(tagName);
  if (range.collapsed) {
    wrapper.textContent = '\u200B';
    range.insertNode(wrapper);
    const nextRange = document.createRange();
    nextRange.selectNodeContents(wrapper);
    nextRange.collapse(false);
    sel.removeAllRanges();
    sel.addRange(nextRange);
  } else {
    const fragment = range.extractContents();
    wrapper.appendChild(fragment);
    range.insertNode(wrapper);
    const nextRange = document.createRange();
    nextRange.selectNodeContents(wrapper);
    sel.removeAllRanges();
    sel.addRange(nextRange);
  }
}

function applyInlineStyle(editable: HTMLElement, prop: 'fontSize' | 'fontFamily', value: string): void {
  const sel = getSelectionForNode(editable);
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (!editable.contains(range.commonAncestorContainer)) return;

  if (range.collapsed) {
    const span = document.createElement('span');
    span.style[prop] = value;
    span.textContent = '\u200B';
    range.insertNode(span);
    const nextRange = document.createRange();
    nextRange.selectNodeContents(span);
    nextRange.collapse(false);
    sel.removeAllRanges();
    sel.addRange(nextRange);
    return;
  }

  const span = document.createElement('span');
  span.style[prop] = value;
  const fragment = range.extractContents();
  span.appendChild(fragment);
  range.insertNode(span);

  const nextRange = document.createRange();
  nextRange.selectNodeContents(span);
  sel.removeAllRanges();
  sel.addRange(nextRange);
}

function insertTaskList(editable: HTMLElement): void {
  const html = `<ul data-task-list="true"><li><input type="checkbox" /> <span>Task item</span></li></ul><p><br></p>`;
  exec('insertHTML', html);
  // Ensure focus stays inside editable
  editable.focus();
}

function insertTable(editable: HTMLElement, rows: number, cols: number): void {
  let html = '<table><thead><tr>';
  for (let c = 0; c < cols; c++) {
    html += `<th>Header ${c + 1}</th>`;
  }
  html += '</tr></thead><tbody>';
  for (let r = 1; r < rows; r++) {
    html += '<tr>';
    for (let c = 0; c < cols; c++) {
      html += '<td>Cell</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table><p><br></p>';
  exec('insertHTML', html);
}

function findAncestorTag(node: Node | null, tag: string, boundary: HTMLElement): HTMLElement | null {
  const target = tag.toLowerCase();
  let cur: Node | null = node;
  while (cur && cur !== boundary) {
    if (cur.nodeType === Node.ELEMENT_NODE && (cur as HTMLElement).tagName.toLowerCase() === target) {
      return cur as HTMLElement;
    }
    cur = cur.parentNode;
  }
  return null;
}

function queryState(cmd: string): boolean {
  try {
    return typeof document !== 'undefined' && typeof document.queryCommandState === 'function'
      ? document.queryCommandState(cmd)
      : false;
  } catch {
    return false;
  }
}

export function getActiveFormats(editable: HTMLElement): ActiveFormats {
  const sel = getSelectionForNode(editable);
  const anchor = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).commonAncestorContainer : null;
  const inside = anchor ? editable.contains(anchor) : false;

  let heading = 'p';
  let fontSize = '';
  let fontFamily = '';
  let code = false;
  let blockquote = false;
  let link = false;
  let align: ActiveFormats['align'] = 'left';

  if (inside && anchor) {
    for (const tag of ['h1', 'h2', 'h3', 'h4']) {
      if (findAncestorTag(anchor, tag, editable)) {
        heading = tag;
        break;
      }
    }
    code = Boolean(findAncestorTag(anchor, 'code', editable));
    blockquote = Boolean(findAncestorTag(anchor, 'blockquote', editable));
    link = Boolean(findAncestorTag(anchor, 'a', editable));

    const el = anchor.nodeType === Node.ELEMENT_NODE ? (anchor as HTMLElement) : anchor.parentElement;
    if (el && typeof window !== 'undefined') {
      const computed = window.getComputedStyle(el);
      fontSize = el.style.fontSize || computed.fontSize || '';
      fontFamily = el.style.fontFamily || '';
      const textAlign = computed.textAlign;
      if (textAlign === 'center' || textAlign === 'right' || textAlign === 'justify') {
        align = textAlign;
      }
    }
  }

  return {
    bold: inside && queryState('bold'),
    italic: inside && queryState('italic'),
    underline: inside && queryState('underline'),
    strikethrough: inside && queryState('strikeThrough'),
    code,
    subscript: inside && queryState('subscript'),
    superscript: inside && queryState('superscript'),
    bulletList: inside && queryState('insertUnorderedList'),
    orderedList: inside && queryState('insertOrderedList'),
    blockquote,
    heading,
    fontSize,
    fontFamily,
    align,
    link,
  };
}
