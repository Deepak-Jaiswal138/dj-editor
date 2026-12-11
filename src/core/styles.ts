export const EDITOR_CSS = `
:host {
  display: block;
  width: 100%;
}

.dj-editor {
  --dj-accent: #2563eb;
  --dj-accent-soft: rgba(37, 99, 235, 0.12);
  --dj-bg: #ffffff;
  --dj-text: #111827;
  --dj-muted: #6b7280;
  --dj-toolbar-bg: #f9fafb;
  --dj-toolbar-hover: #e5e7eb;
  --dj-border: #e5e7eb;
  --dj-radius: 10px;
  --dj-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
  --dj-font-size: 16px;
  --dj-height: 280px;
  --dj-min-height: 140px;
  --dj-max-height: none;
  --dj-placeholder: #9ca3af;
  --dj-code-bg: #f3f4f6;
  --dj-blockquote-border: #d1d5db;

  display: flex;
  flex-direction: column;
  width: 100%;
  background: var(--dj-bg);
  color: var(--dj-text);
  border: 1px solid var(--dj-border);
  border-radius: var(--dj-radius);
  font-family: var(--dj-font-family);
  box-sizing: border-box;
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.dj-editor:focus-within {
  border-color: var(--dj-accent);
  box-shadow: 0 0 0 3px var(--dj-accent-soft);
}

.dj-editor[data-theme="dark"] {
  --dj-accent: #60a5fa;
  --dj-accent-soft: rgba(96, 165, 250, 0.16);
  --dj-bg: #111827;
  --dj-text: #f3f4f6;
  --dj-muted: #9ca3af;
  --dj-toolbar-bg: #1f2937;
  --dj-toolbar-hover: #374151;
  --dj-border: #374151;
  --dj-placeholder: #6b7280;
  --dj-code-bg: #1f2937;
  --dj-blockquote-border: #4b5563;
}

@media (prefers-color-scheme: dark) {
  .dj-editor[data-theme="auto"] {
    --dj-accent: #60a5fa;
    --dj-accent-soft: rgba(96, 165, 250, 0.16);
    --dj-bg: #111827;
    --dj-text: #f3f4f6;
    --dj-muted: #9ca3af;
    --dj-toolbar-bg: #1f2937;
    --dj-toolbar-hover: #374151;
    --dj-border: #374151;
    --dj-placeholder: #6b7280;
    --dj-code-bg: #1f2937;
    --dj-blockquote-border: #4b5563;
  }
}

.dj-editor.dj-disabled {
  opacity: 0.6;
  pointer-events: none;
}

.dj-editor.dj-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 99999;
  border-radius: 0;
  height: 100vh !important;
  max-height: 100vh !important;
}

.dj-editor.dj-fullscreen .dj-content-wrap {
  flex: 1 1 auto;
  height: auto !important;
  max-height: none !important;
}

/* Toolbar */
.dj-toolbar {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  background: var(--dj-toolbar-bg);
  border-bottom: 1px solid var(--dj-border);
  flex-wrap: wrap;
  user-select: none;
  z-index: 5;
}

.dj-toolbar.dj-toolbar-bottom {
  order: 3;
  border-bottom: none;
  border-top: 1px solid var(--dj-border);
}

.dj-toolbar.dj-toolbar-sticky {
  position: sticky;
  top: 0;
}

.dj-toolbar.dj-toolbar-nowrap {
  flex-wrap: nowrap;
  overflow-x: auto;
}

.dj-toolbar-sep {
  width: 1px;
  height: 20px;
  background: var(--dj-border);
  margin: 0 4px;
  flex-shrink: 0;
}

.dj-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 30px;
  height: 30px;
  padding: 0 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dj-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
  flex-shrink: 0;
}

.dj-btn:hover:not(:disabled) {
  background: var(--dj-toolbar-hover);
}

.dj-btn.dj-active {
  background: var(--dj-accent-soft);
  color: var(--dj-accent);
}

.dj-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dj-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--dj-border);
  border-radius: 6px;
  background: var(--dj-bg);
  color: var(--dj-text);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  outline: none;
  flex-shrink: 0;
}

.dj-select:focus {
  border-color: var(--dj-accent);
}

.dj-color-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.dj-color-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  border: none;
  padding: 0;
}

/* Content Area */
.dj-content-wrap {
  position: relative;
  order: 2;
  height: var(--dj-height);
  min-height: var(--dj-min-height);
  max-height: var(--dj-max-height);
  overflow-y: auto;
  background: var(--dj-bg);
  display: flex;
  flex-direction: column;
}

.dj-content-wrap.dj-resizable {
  resize: vertical;
}

.dj-content {
  flex: 1 1 auto;
  padding: 14px 16px;
  outline: none;
  font-size: var(--dj-font-size);
  font-family: var(--dj-font-family);
  line-height: 1.6;
  color: var(--dj-text);
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.dj-content[data-empty="true"]::before {
  content: attr(data-placeholder);
  color: var(--dj-placeholder);
  pointer-events: none;
  position: absolute;
  left: 16px;
  top: 14px;
}

.dj-content p {
  margin: 0 0 0.65em 0;
}
.dj-content p:last-child {
  margin-bottom: 0;
}

.dj-content h1, .dj-content h2, .dj-content h3, .dj-content h4 {
  margin: 0.7em 0 0.35em 0;
  font-weight: 600;
  line-height: 1.3;
}
.dj-content h1 { font-size: 1.85em; }
.dj-content h2 { font-size: 1.5em; }
.dj-content h3 { font-size: 1.25em; }
.dj-content h4 { font-size: 1.1em; }

.dj-content blockquote {
  margin: 0.75em 0;
  padding: 4px 14px;
  border-left: 3px solid var(--dj-blockquote-border);
  color: var(--dj-muted);
}

.dj-content pre {
  margin: 0.75em 0;
  padding: 10px 12px;
  background: var(--dj-code-bg);
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
  overflow-x: auto;
}

.dj-content code {
  padding: 2px 5px;
  background: var(--dj-code-bg);
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
}

.dj-content pre code {
  padding: 0;
  background: transparent;
}

.dj-content a {
  color: var(--dj-accent);
  text-decoration: underline;
}

.dj-content ul, .dj-content ol {
  margin: 0.5em 0;
  padding-left: 1.5em;
}

.dj-content ul[data-task-list="true"] {
  list-style: none;
  padding-left: 0.4em;
}

.dj-content ul[data-task-list="true"] li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.dj-content img {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
}

.dj-content hr {
  border: none;
  border-top: 1px solid var(--dj-border);
  margin: 1em 0;
}

.dj-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 0.75em 0;
}

.dj-content th, .dj-content td {
  border: 1px solid var(--dj-border);
  padding: 6px 10px;
  text-align: left;
  min-width: 60px;
}

.dj-content th {
  background: var(--dj-toolbar-bg);
  font-weight: 600;
}

/* Source HTML textarea */
.dj-source {
  width: 100%;
  height: 100%;
  min-height: inherit;
  flex: 1 1 auto;
  padding: 12px 14px;
  border: none;
  outline: none;
  resize: none;
  background: var(--dj-bg);
  color: var(--dj-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  line-height: 1.5;
  box-sizing: border-box;
}

/* Footer */
.dj-footer {
  order: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  font-size: 12px;
  color: var(--dj-muted);
  background: var(--dj-toolbar-bg);
  border-top: 1px solid var(--dj-border);
}

.dj-footer-limit-warn {
  color: #ef4444;
  font-weight: 600;
}

/* Inline popover for link/image/table */
.dj-popover {
  position: relative;
  order: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  background: var(--dj-toolbar-bg);
  border-bottom: 1px solid var(--dj-border);
  flex-wrap: wrap;
}

.dj-popover input {
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--dj-border);
  border-radius: 6px;
  background: var(--dj-bg);
  color: var(--dj-text);
  font-size: 13px;
  outline: none;
  min-width: 180px;
}

.dj-popover input:focus {
  border-color: var(--dj-accent);
}

.dj-popover-btn {
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: 6px;
  background: var(--dj-accent);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.dj-popover-btn.dj-secondary {
  background: var(--dj-toolbar-hover);
  color: var(--dj-text);
}
`;

const injectedRoots = new WeakSet<Document | ShadowRoot>();

export function injectEditorStyles(root: Document | ShadowRoot): void {
  if (injectedRoots.has(root)) return;
  const doc = 'createElement' in root ? root : root.ownerDocument || document;
  const style = doc.createElement('style');
  style.setAttribute('data-dj-editor-styles', 'true');
  style.textContent = EDITOR_CSS;
  if ('head' in root && root.head) {
    root.head.appendChild(style);
  } else {
    root.appendChild(style);
  }
  injectedRoots.add(root);
}
