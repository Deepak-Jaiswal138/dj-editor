"use strict";
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
function saveSelection(root) {
  const sel = getSelectionForNode(root);
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;
  return range.cloneRange();
}
function restoreSelection(root, range) {
  if (!range) return;
  const sel = getSelectionForNode(root);
  if (!sel) return;
  sel.removeAllRanges();
  sel.addRange(range);
}
function getSelectionForNode(node) {
  const rootNode = node.getRootNode();
  if (rootNode && typeof rootNode.getSelection === "function") {
    return rootNode.getSelection();
  }
  return typeof window !== "undefined" ? window.getSelection() : null;
}
function exec(command, value) {
  if (typeof document === "undefined" || typeof document.execCommand !== "function") return;
  document.execCommand(command, false, value);
}
function runEditorCommand(editable, command, value) {
  editable.focus();
  switch (command) {
    case "bold":
      exec("bold");
      break;
    case "italic":
      exec("italic");
      break;
    case "underline":
      exec("underline");
      break;
    case "strikethrough":
      exec("strikeThrough");
      break;
    case "subscript":
      exec("subscript");
      break;
    case "superscript":
      exec("superscript");
      break;
    case "clearFormat":
      exec("removeFormat");
      break;
    case "code": {
      toggleInlineTag(editable, "code");
      break;
    }
    case "heading": {
      const tag = value || "p";
      exec("formatBlock", `<${tag}>`);
      break;
    }
    case "blockquote":
      exec("formatBlock", "<blockquote>");
      break;
    case "codeBlock":
      exec("formatBlock", "<pre>");
      break;
    case "fontSize": {
      if (!value) break;
      applyInlineStyle(editable, "fontSize", value);
      break;
    }
    case "fontFamily": {
      if (!value) break;
      applyInlineStyle(editable, "fontFamily", value);
      break;
    }
    case "textColor":
      if (value) exec("foreColor", value);
      break;
    case "highlightColor":
      if (value) exec("hiliteColor", value);
      break;
    case "alignLeft":
      exec("justifyLeft");
      break;
    case "alignCenter":
      exec("justifyCenter");
      break;
    case "alignRight":
      exec("justifyRight");
      break;
    case "alignJustify":
      exec("justifyFull");
      break;
    case "bulletList":
      exec("insertUnorderedList");
      break;
    case "orderedList":
      exec("insertOrderedList");
      break;
    case "taskList":
      insertTaskList(editable);
      break;
    case "indent":
      exec("indent");
      break;
    case "outdent":
      exec("outdent");
      break;
    case "hr":
      exec("insertHorizontalRule");
      break;
    case "link": {
      if (!value) {
        exec("unlink");
      } else {
        exec("createLink", value);
      }
      break;
    }
    case "image": {
      if (value) exec("insertImage", value);
      break;
    }
    case "table": {
      const [rowsStr, colsStr] = (value || "3x3").split("x");
      const rows = Math.max(1, Math.min(20, parseInt(rowsStr, 10) || 3));
      const cols = Math.max(1, Math.min(12, parseInt(colsStr, 10) || 3));
      insertTable(editable, rows, cols);
      break;
    }
    case "undo":
      exec("undo");
      break;
    case "redo":
      exec("redo");
      break;
    default:
      exec(command, value);
      break;
  }
}
function toggleInlineTag(editable, tagName) {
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
    wrapper.textContent = "​";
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
function applyInlineStyle(editable, prop, value) {
  const sel = getSelectionForNode(editable);
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (!editable.contains(range.commonAncestorContainer)) return;
  if (range.collapsed) {
    const span2 = document.createElement("span");
    span2.style[prop] = value;
    span2.textContent = "​";
    range.insertNode(span2);
    const nextRange2 = document.createRange();
    nextRange2.selectNodeContents(span2);
    nextRange2.collapse(false);
    sel.removeAllRanges();
    sel.addRange(nextRange2);
    return;
  }
  const span = document.createElement("span");
  span.style[prop] = value;
  const fragment = range.extractContents();
  span.appendChild(fragment);
  range.insertNode(span);
  const nextRange = document.createRange();
  nextRange.selectNodeContents(span);
  sel.removeAllRanges();
  sel.addRange(nextRange);
}
function insertTaskList(editable) {
  const html = `<ul data-task-list="true"><li><input type="checkbox" /> <span>Task item</span></li></ul><p><br></p>`;
  exec("insertHTML", html);
  editable.focus();
}
function insertTable(editable, rows, cols) {
  let html = "<table><thead><tr>";
  for (let c = 0; c < cols; c++) {
    html += `<th>Header ${c + 1}</th>`;
  }
  html += "</tr></thead><tbody>";
  for (let r = 1; r < rows; r++) {
    html += "<tr>";
    for (let c = 0; c < cols; c++) {
      html += "<td>Cell</td>";
    }
    html += "</tr>";
  }
  html += "</tbody></table><p><br></p>";
  exec("insertHTML", html);
}
function findAncestorTag(node, tag, boundary) {
  const target = tag.toLowerCase();
  let cur = node;
  while (cur && cur !== boundary) {
    if (cur.nodeType === Node.ELEMENT_NODE && cur.tagName.toLowerCase() === target) {
      return cur;
    }
    cur = cur.parentNode;
  }
  return null;
}
function queryState(cmd) {
  try {
    return typeof document !== "undefined" && typeof document.queryCommandState === "function" ? document.queryCommandState(cmd) : false;
  } catch {
    return false;
  }
}
function getActiveFormats(editable) {
  const sel = getSelectionForNode(editable);
  const anchor = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).commonAncestorContainer : null;
  const inside = anchor ? editable.contains(anchor) : false;
  let heading = "p";
  let fontSize = "";
  let fontFamily = "";
  let code = false;
  let blockquote = false;
  let link = false;
  let align = "left";
  if (inside && anchor) {
    for (const tag of ["h1", "h2", "h3", "h4"]) {
      if (findAncestorTag(anchor, tag, editable)) {
        heading = tag;
        break;
      }
    }
    code = Boolean(findAncestorTag(anchor, "code", editable));
    blockquote = Boolean(findAncestorTag(anchor, "blockquote", editable));
    link = Boolean(findAncestorTag(anchor, "a", editable));
    const el = anchor.nodeType === Node.ELEMENT_NODE ? anchor : anchor.parentElement;
    if (el && typeof window !== "undefined") {
      const computed = window.getComputedStyle(el);
      fontSize = el.style.fontSize || computed.fontSize || "";
      fontFamily = el.style.fontFamily || "";
      const textAlign = computed.textAlign;
      if (textAlign === "center" || textAlign === "right" || textAlign === "justify") {
        align = textAlign;
      }
    }
  }
  return {
    bold: inside && queryState("bold"),
    italic: inside && queryState("italic"),
    underline: inside && queryState("underline"),
    strikethrough: inside && queryState("strikeThrough"),
    code,
    subscript: inside && queryState("subscript"),
    superscript: inside && queryState("superscript"),
    bulletList: inside && queryState("insertUnorderedList"),
    orderedList: inside && queryState("insertOrderedList"),
    blockquote,
    heading,
    fontSize,
    fontFamily,
    align,
    link
  };
}
const BLOCKED_TAGS = /* @__PURE__ */ new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "textarea",
  "button",
  "select",
  "meta",
  "link",
  "base"
]);
const SAFE_URL_PROTOCOLS = /^(https?:|mailto:|tel:|data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,|\/|#)/i;
function sanitizeHTML(html) {
  if (!html) return "";
  if (typeof DOMParser === "undefined") {
    return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  sanitizeNode(doc.body);
  return doc.body.innerHTML;
}
function sanitizeNode(root) {
  const children = Array.from(root.children);
  for (const el of children) {
    const tag = el.tagName.toLowerCase();
    if (BLOCKED_TAGS.has(tag)) {
      el.remove();
      continue;
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
        continue;
      }
      if ((name === "href" || name === "src") && val && !SAFE_URL_PROTOCOLS.test(val)) {
        el.removeAttribute(attr.name);
      }
    }
    sanitizeNode(el);
  }
}
function extractText(html) {
  if (!html) return "";
  const spaced = html.replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, "</$1> ");
  if (typeof DOMParser === "undefined") {
    return spaced.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(spaced, "text/html");
  return (doc.body.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}
function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
function countChars(text) {
  return text.replace(/\n/g, "").length;
}
function formatHTMLExport(html, options = {}) {
  if (!options.fullDocument) return html;
  const title = (options.title || "Document").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${title}</title>`,
    "  <style>",
    '    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; max-width: 760px; margin: 2rem auto; padding: 0 1rem; color: #111827; }',
    "    pre, code { background: #f3f4f6; border-radius: 4px; font-family: ui-monospace, Menlo, monospace; }",
    "    pre { padding: 12px; overflow-x: auto; }",
    "    code { padding: 2px 5px; }",
    "    blockquote { border-left: 3px solid #d1d5db; margin: 1em 0; padding: 4px 14px; color: #4b5563; }",
    "    table { border-collapse: collapse; width: 100%; margin: 1em 0; }",
    "    th, td { border: 1px solid #e5e7eb; padding: 6px 10px; text-align: left; }",
    "    th { background: #f9fafb; }",
    "    img { max-width: 100%; height: auto; }",
    "  </style>",
    "</head>",
    "<body>",
    html,
    "</body>",
    "</html>"
  ].join("\n");
}
function htmlToMarkdown(html) {
  if (!html) return "";
  if (typeof DOMParser === "undefined") {
    return extractText(html);
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return serializeChildren(doc.body).replace(/\n{3,}/g, "\n\n").trim();
}
function serializeChildren(node) {
  return Array.from(node.childNodes).map(serializeNode).join("");
}
function serializeNode(node) {
  var _a;
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || "").replace(/\u200B/g, "");
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const el = node;
  const tag = el.tagName.toLowerCase();
  const inner = serializeChildren(el);
  switch (tag) {
    case "h1":
      return `# ${inner.trim()}

`;
    case "h2":
      return `## ${inner.trim()}

`;
    case "h3":
      return `### ${inner.trim()}

`;
    case "h4":
      return `#### ${inner.trim()}

`;
    case "p":
    case "div":
      return inner.trim() ? `${inner.trim()}

` : "\n";
    case "br":
      return "\n";
    case "hr":
      return "\n---\n\n";
    case "strong":
    case "b":
      return inner ? `**${inner}**` : "";
    case "em":
    case "i":
      return inner ? `*${inner}*` : "";
    case "del":
    case "s":
    case "strike":
      return inner ? `~~${inner}~~` : "";
    case "u":
      return inner ? `<u>${inner}</u>` : "";
    case "code": {
      if (((_a = el.parentElement) == null ? void 0 : _a.tagName.toLowerCase()) === "pre") {
        return el.textContent || "";
      }
      return inner ? `\`${inner}\`` : "";
    }
    case "pre": {
      const codeText = (el.textContent || "").replace(/\u200B/g, "").trimEnd();
      return `
\`\`\`
${codeText}
\`\`\`

`;
    }
    case "blockquote": {
      const lines = inner.trim().split("\n").map((line) => `> ${line}`).join("\n");
      return `${lines}

`;
    }
    case "a": {
      const href = el.getAttribute("href") || "";
      return href ? `[${inner}](${href})` : inner;
    }
    case "img": {
      const src = el.getAttribute("src") || "";
      const alt = el.getAttribute("alt") || "";
      return src ? `![${alt}](${src})` : "";
    }
    case "ul": {
      const isTask = el.getAttribute("data-task-list") === "true";
      const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === "li").map((li) => {
        if (isTask) {
          const checkbox = li.querySelector('input[type="checkbox"]');
          const checked = (checkbox == null ? void 0 : checkbox.checked) ? "x" : " ";
          const text = serializeChildren(li).trim();
          return `- [${checked}] ${text}`;
        }
        return `- ${serializeChildren(li).trim()}`;
      }).join("\n");
      return `${items}

`;
    }
    case "ol": {
      const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === "li").map((li, idx) => `${idx + 1}. ${serializeChildren(li).trim()}`).join("\n");
      return `${items}

`;
    }
    case "table":
      return `${serializeTable(el)}

`;
    case "input":
      return "";
    default:
      return inner;
  }
}
function serializeTable(table) {
  const rows = Array.from(table.querySelectorAll("tr"));
  if (rows.length === 0) return "";
  const lines = [];
  rows.forEach((row, rowIdx) => {
    const cells = Array.from(row.querySelectorAll("th, td")).map(
      (cell) => serializeChildren(cell).replace(/\n+/g, " ").trim()
    );
    lines.push(`| ${cells.join(" | ")} |`);
    if (rowIdx === 0) {
      lines.push(`| ${cells.map(() => "---").join(" | ")} |`);
    }
  });
  return lines.join("\n");
}
function formatJSONExport(html) {
  const text = extractText(html);
  return {
    html,
    text,
    wordCount: countWords(text),
    charCount: countChars(text),
    exportedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function getExportPayload(html, format, options) {
  switch (format) {
    case "html":
      return {
        content: formatHTMLExport(html, options),
        mimeType: "text/html;charset=utf-8",
        extension: "html"
      };
    case "md":
      return {
        content: htmlToMarkdown(html),
        mimeType: "text/markdown;charset=utf-8",
        extension: "md"
      };
    case "txt":
      return {
        content: extractText(html),
        mimeType: "text/plain;charset=utf-8",
        extension: "txt"
      };
    case "json":
      return {
        content: JSON.stringify(formatJSONExport(html), null, 2),
        mimeType: "application/json;charset=utf-8",
        extension: "json"
      };
  }
}
function triggerFileDownload(content, filename, mimeType) {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
async function copyToClipboard(text) {
  var _a;
  if (typeof navigator !== "undefined" && ((_a = navigator.clipboard) == null ? void 0 : _a.writeText)) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
    }
  }
  if (typeof document === "undefined") return false;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}
const EDITOR_CSS = `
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
const injectedRoots = /* @__PURE__ */ new WeakSet();
function injectEditorStyles(root) {
  if (injectedRoots.has(root)) return;
  const doc = "createElement" in root ? root : root.ownerDocument || document;
  const style = doc.createElement("style");
  style.setAttribute("data-dj-editor-styles", "true");
  style.textContent = EDITOR_CSS;
  if ("head" in root && root.head) {
    root.head.appendChild(style);
  } else {
    root.appendChild(style);
  }
  injectedRoots.add(root);
}
const svg = (paths) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  bold: svg('<path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>'),
  italic: svg('<line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/>'),
  underline: svg('<path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3"/><line x1="4" y1="21" x2="20" y2="21"/>'),
  strikethrough: svg('<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/>'),
  code: svg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'),
  subscript: svg('<path d="m4 5 8 8"/><path d="m12 5-8 8"/><path d="M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"/>'),
  superscript: svg('<path d="m4 19 8-8"/><path d="m12 19-8-8"/><path d="M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06"/>'),
  clearFormat: svg('<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>'),
  alignLeft: svg('<line x1="21" y1="6" x2="3" y2="6"/><line x1="15" y1="12" x2="3" y2="12"/><line x1="17" y1="18" x2="3" y2="18"/>'),
  alignCenter: svg('<line x1="21" y1="6" x2="3" y2="6"/><line x1="17" y1="12" x2="7" y2="12"/><line x1="19" y1="18" x2="5" y2="18"/>'),
  alignRight: svg('<line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="9" y2="12"/><line x1="21" y1="18" x2="7" y2="18"/>'),
  alignJustify: svg('<line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="3" y2="12"/><line x1="21" y1="18" x2="3" y2="18"/>'),
  bulletList: svg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),
  orderedList: svg('<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>'),
  taskList: svg('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'),
  indent: svg('<polyline points="3 8 7 12 3 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>'),
  outdent: svg('<polyline points="7 8 3 12 7 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>'),
  blockquote: svg('<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>'),
  codeBlock: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m10 9-3 3 3 3"/><path d="m14 9 3 3-3 3"/>'),
  link: svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
  image: svg('<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),
  table: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>'),
  hr: svg('<line x1="3" y1="12" x2="21" y2="12"/>'),
  undo: svg('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>'),
  redo: svg('<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>'),
  source: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>'),
  fullscreen: svg('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'),
  export: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
  textColor: svg('<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8 12h8"/>'),
  highlightColor: svg('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>')
};
const TOOLBAR_PRESETS = {
  minimal: ["bold", "italic", "underline", "|", "bulletList", "orderedList", "|", "link", "clearFormat"],
  standard: [
    "undo",
    "redo",
    "|",
    "heading",
    "fontSize",
    "|",
    "bold",
    "italic",
    "underline",
    "strikethrough",
    "code",
    "|",
    "textColor",
    "highlightColor",
    "|",
    "alignLeft",
    "alignCenter",
    "alignRight",
    "|",
    "bulletList",
    "orderedList",
    "blockquote",
    "|",
    "link",
    "image",
    "clearFormat"
  ],
  full: [
    "undo",
    "redo",
    "|",
    "heading",
    "fontSize",
    "fontFamily",
    "|",
    "bold",
    "italic",
    "underline",
    "strikethrough",
    "code",
    "subscript",
    "superscript",
    "clearFormat",
    "|",
    "textColor",
    "highlightColor",
    "|",
    "alignLeft",
    "alignCenter",
    "alignRight",
    "alignJustify",
    "|",
    "bulletList",
    "orderedList",
    "taskList",
    "indent",
    "outdent",
    "|",
    "blockquote",
    "codeBlock",
    "link",
    "image",
    "table",
    "hr",
    "|",
    "source",
    "fullscreen",
    "export"
  ]
};
const DEFAULT_FONT_SIZES = [
  { label: "12px", value: "12px" },
  { label: "14px", value: "14px" },
  { label: "16px", value: "16px" },
  { label: "18px", value: "18px" },
  { label: "20px", value: "20px" },
  { label: "24px", value: "24px" },
  { label: "28px", value: "28px" },
  { label: "32px", value: "32px" }
];
const DEFAULT_FONT_FAMILIES = [
  { label: "Default", value: "inherit" },
  { label: "Sans Serif", value: "Inter, system-ui, -apple-system, sans-serif" },
  { label: "Serif", value: 'Georgia, "Times New Roman", serif' },
  { label: "Monospace", value: "ui-monospace, SFMono-Regular, Menlo, monospace" }
];
const BUTTON_TITLES = {
  bold: "Bold (Ctrl+B)",
  italic: "Italic (Ctrl+I)",
  underline: "Underline (Ctrl+U)",
  strikethrough: "Strikethrough",
  code: "Inline Code",
  subscript: "Subscript",
  superscript: "Superscript",
  clearFormat: "Clear Formatting",
  alignLeft: "Align Left",
  alignCenter: "Align Center",
  alignRight: "Align Right",
  alignJustify: "Justify",
  bulletList: "Bullet List",
  orderedList: "Numbered List",
  taskList: "Task List",
  indent: "Increase Indent",
  outdent: "Decrease Indent",
  blockquote: "Blockquote",
  codeBlock: "Code Block",
  link: "Insert Link",
  image: "Insert Image",
  table: "Insert Table",
  hr: "Horizontal Rule",
  undo: "Undo (Ctrl+Z)",
  redo: "Redo (Ctrl+Shift+Z)",
  source: "Toggle HTML Source",
  fullscreen: "Toggle Fullscreen",
  export: "Export Document",
  textColor: "Text Color",
  highlightColor: "Highlight Color"
};
function resolveToolbarConfig(config) {
  if (!config) {
    return { items: TOOLBAR_PRESETS.standard, position: "top", sticky: false, wrap: true };
  }
  if (typeof config === "string") {
    return {
      items: TOOLBAR_PRESETS[config] || TOOLBAR_PRESETS.standard,
      position: "top",
      sticky: false,
      wrap: true
    };
  }
  if (Array.isArray(config)) {
    return { items: config, position: "top", sticky: false, wrap: true };
  }
  const obj = config;
  const items = Array.isArray(obj.items) ? obj.items : TOOLBAR_PRESETS[obj.items] || TOOLBAR_PRESETS.standard;
  return {
    items,
    position: obj.position || "top",
    sticky: Boolean(obj.sticky),
    wrap: obj.wrap !== false
  };
}
function buildToolbar(deps) {
  const { doc, config, editor, onCommand, onOpenPopover, onToggleSource, onToggleFullscreen } = deps;
  const resolved = resolveToolbarConfig(config.toolbar);
  const bar = doc.createElement("div");
  bar.className = "dj-toolbar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Rich text formatting");
  if (resolved.position === "bottom") bar.classList.add("dj-toolbar-bottom");
  if (resolved.sticky) bar.classList.add("dj-toolbar-sticky");
  if (!resolved.wrap) bar.classList.add("dj-toolbar-nowrap");
  if (resolved.position === "none") bar.style.display = "none";
  const buttons = /* @__PURE__ */ new Map();
  const customButtons = [];
  let headingSelect = null;
  let fontSizeSelect = null;
  let fontFamilySelect = null;
  for (const item of resolved.items) {
    if (item === "|") {
      const sep = doc.createElement("span");
      sep.className = "dj-toolbar-sep";
      sep.setAttribute("aria-hidden", "true");
      bar.appendChild(sep);
      continue;
    }
    if (typeof item === "object") {
      const btn2 = doc.createElement("button");
      btn2.type = "button";
      btn2.className = "dj-btn";
      btn2.title = item.title || item.label;
      btn2.setAttribute("aria-label", item.title || item.label);
      btn2.innerHTML = item.icon ? `${item.icon}<span>${item.label}</span>` : item.label;
      btn2.addEventListener("mousedown", (e) => e.preventDefault());
      btn2.addEventListener("click", () => item.onClick(editor));
      bar.appendChild(btn2);
      customButtons.push({ btn: btn2, spec: item });
      continue;
    }
    if (item === "heading") {
      const select = doc.createElement("select");
      select.className = "dj-select";
      select.title = "Text Style";
      select.setAttribute("aria-label", "Text Style");
      const options = [
        { label: "Paragraph", value: "p" },
        { label: "Heading 1", value: "h1" },
        { label: "Heading 2", value: "h2" },
        { label: "Heading 3", value: "h3" },
        { label: "Heading 4", value: "h4" }
      ];
      for (const opt of options) {
        const o = doc.createElement("option");
        o.value = opt.value;
        o.textContent = opt.label;
        select.appendChild(o);
      }
      select.addEventListener("change", () => onCommand("heading", select.value));
      bar.appendChild(select);
      headingSelect = select;
      continue;
    }
    if (item === "fontSize") {
      const select = doc.createElement("select");
      select.className = "dj-select";
      select.title = "Font Size";
      select.setAttribute("aria-label", "Font Size");
      const rawOptions = config.fontSizeOptions || DEFAULT_FONT_SIZES;
      const normalized = rawOptions.map(
        (opt) => typeof opt === "string" ? { label: opt, value: opt } : opt
      );
      for (const opt of normalized) {
        const o = doc.createElement("option");
        o.value = opt.value;
        o.textContent = opt.label;
        if (config.fontSize && opt.value === config.fontSize) {
          o.selected = true;
        }
        select.appendChild(o);
      }
      select.addEventListener("change", () => onCommand("fontSize", select.value));
      bar.appendChild(select);
      fontSizeSelect = select;
      continue;
    }
    if (item === "fontFamily") {
      const select = doc.createElement("select");
      select.className = "dj-select";
      select.title = "Font Family";
      select.setAttribute("aria-label", "Font Family");
      const options = config.fontFamilyOptions || DEFAULT_FONT_FAMILIES;
      for (const opt of options) {
        const o = doc.createElement("option");
        o.value = opt.value;
        o.textContent = opt.label;
        if (config.fontFamily && opt.value === config.fontFamily) {
          o.selected = true;
        }
        select.appendChild(o);
      }
      select.addEventListener("change", () => onCommand("fontFamily", select.value));
      bar.appendChild(select);
      fontFamilySelect = select;
      continue;
    }
    if (item === "textColor" || item === "highlightColor") {
      const wrap = doc.createElement("div");
      wrap.className = "dj-color-wrap";
      const btn2 = doc.createElement("button");
      btn2.type = "button";
      btn2.className = "dj-btn";
      btn2.title = BUTTON_TITLES[item];
      btn2.setAttribute("aria-label", BUTTON_TITLES[item]);
      btn2.innerHTML = ICONS[item] || item;
      const input = doc.createElement("input");
      input.type = "color";
      input.className = "dj-color-input";
      input.value = item === "textColor" ? "#111827" : "#fef08a";
      input.title = BUTTON_TITLES[item];
      input.addEventListener("input", () => onCommand(item, input.value));
      wrap.appendChild(btn2);
      wrap.appendChild(input);
      bar.appendChild(wrap);
      continue;
    }
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "dj-btn";
    btn.title = BUTTON_TITLES[item] || item;
    btn.setAttribute("aria-label", BUTTON_TITLES[item] || item);
    btn.innerHTML = ICONS[item] || item;
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    if (item === "link" || item === "image" || item === "table" || item === "export") {
      btn.addEventListener("click", () => onOpenPopover(item));
    } else if (item === "source") {
      btn.addEventListener("click", () => onToggleSource());
    } else if (item === "fullscreen") {
      btn.addEventListener("click", () => onToggleFullscreen());
    } else {
      btn.addEventListener("click", () => onCommand(item));
    }
    bar.appendChild(btn);
    buttons.set(item, btn);
  }
  return {
    element: bar,
    updateActiveState(formats, state) {
      const toggle = (key, active) => {
        const btn = buttons.get(key);
        if (btn) btn.classList.toggle("dj-active", active);
      };
      toggle("bold", formats.bold);
      toggle("italic", formats.italic);
      toggle("underline", formats.underline);
      toggle("strikethrough", formats.strikethrough);
      toggle("code", formats.code);
      toggle("subscript", formats.subscript);
      toggle("superscript", formats.superscript);
      toggle("bulletList", formats.bulletList);
      toggle("orderedList", formats.orderedList);
      toggle("blockquote", formats.blockquote);
      toggle("link", formats.link);
      toggle("alignLeft", formats.align === "left");
      toggle("alignCenter", formats.align === "center");
      toggle("alignRight", formats.align === "right");
      toggle("alignJustify", formats.align === "justify");
      toggle("source", state.sourceMode);
      toggle("fullscreen", state.fullscreen);
      if (headingSelect) {
        headingSelect.value = formats.heading || "p";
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
          btn.classList.toggle("dj-active", spec.isActive(editor));
        }
      }
    }
  };
}
function toCssSize(value, fallback) {
  if (value === void 0 || value === null) return fallback;
  return typeof value === "number" ? `${value}px` : value;
}
class DJEditor {
  constructor(container, config = {}) {
    __publicField(this, "host");
    __publicField(this, "doc");
    __publicField(this, "config");
    __publicField(this, "rootEl");
    __publicField(this, "toolbarCtrl");
    __publicField(this, "contentWrapEl");
    __publicField(this, "editableEl");
    __publicField(this, "sourceEl", null);
    __publicField(this, "popoverEl", null);
    __publicField(this, "footerEl", null);
    __publicField(this, "sourceMode", false);
    __publicField(this, "fullscreen", false);
    __publicField(this, "savedRange", null);
    __publicField(this, "destroyed", false);
    __publicField(this, "onDocSelectionChange", () => {
      if (this.destroyed || this.sourceMode) return;
      this.syncToolbarState();
    });
    var _a, _b;
    this.host = container;
    this.doc = container instanceof ShadowRoot ? container.ownerDocument : container.ownerDocument || document;
    this.config = {
      placeholder: "Start writing...",
      height: 280,
      minHeight: 140,
      fontSize: "16px",
      theme: "light",
      toolbar: "standard",
      spellCheck: true,
      sanitize: true,
      showFooter: true,
      ...config
    };
    const styleRoot = container instanceof ShadowRoot ? container : this.doc;
    injectEditorStyles(styleRoot);
    this.rootEl = this.doc.createElement("div");
    this.rootEl.className = "dj-editor";
    this.contentWrapEl = this.doc.createElement("div");
    this.contentWrapEl.className = "dj-content-wrap";
    this.editableEl = this.doc.createElement("div");
    this.editableEl.className = "dj-content";
    this.editableEl.setAttribute("role", "textbox");
    this.editableEl.setAttribute("aria-multiline", "true");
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
    (_b = (_a = this.config).onReady) == null ? void 0 : _b.call(_a, this);
  }
  rebuildToolbar() {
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
      onToggleFullscreen: () => this.toggleFullscreen()
    });
    this.rootEl.insertBefore(this.toolbarCtrl.element, this.contentWrapEl);
  }
  applyAllConfig() {
    const c = this.config;
    this.rootEl.className = `dj-editor${c.className ? ` ${c.className}` : ""}`;
    if (c.disabled) this.rootEl.classList.add("dj-disabled");
    if (this.fullscreen) this.rootEl.classList.add("dj-fullscreen");
    this.rootEl.setAttribute("data-theme", c.theme || "light");
    const style = this.rootEl.style;
    style.setProperty("--dj-height", toCssSize(c.height, "280px"));
    style.setProperty("--dj-min-height", toCssSize(c.minHeight, "140px"));
    style.setProperty("--dj-max-height", c.maxHeight !== void 0 ? toCssSize(c.maxHeight, "none") : "none");
    style.setProperty("--dj-font-size", c.fontSize || "16px");
    if (c.fontFamily) style.setProperty("--dj-font-family", c.fontFamily);
    const tokens = c.themeTokens;
    if (tokens) {
      if (tokens.accentColor) style.setProperty("--dj-accent", tokens.accentColor);
      if (tokens.backgroundColor) style.setProperty("--dj-bg", tokens.backgroundColor);
      if (tokens.textColor) style.setProperty("--dj-text", tokens.textColor);
      if (tokens.toolbarBg) style.setProperty("--dj-toolbar-bg", tokens.toolbarBg);
      if (tokens.borderColor) style.setProperty("--dj-border", tokens.borderColor);
      if (tokens.borderRadius) style.setProperty("--dj-radius", tokens.borderRadius);
      if (tokens.fontFamily) style.setProperty("--dj-font-family", tokens.fontFamily);
      if (tokens.placeholderColor) style.setProperty("--dj-placeholder", tokens.placeholderColor);
    }
    this.contentWrapEl.classList.toggle("dj-resizable", Boolean(c.resizable));
    const isEditable = !c.readOnly && !c.disabled;
    this.editableEl.contentEditable = isEditable ? "true" : "false";
    this.editableEl.spellcheck = c.spellCheck !== false;
    this.editableEl.setAttribute("data-placeholder", c.placeholder || "");
    this.editableEl.setAttribute("aria-readonly", String(Boolean(c.readOnly)));
    this.syncFooter();
  }
  bindEditableEvents() {
    this.editableEl.addEventListener("input", () => {
      this.enforceMaxLength();
      this.syncEmptyState();
      this.syncFooter();
      this.emitChange();
    });
    this.editableEl.addEventListener("focus", () => {
      var _a, _b;
      (_b = (_a = this.config).onFocus) == null ? void 0 : _b.call(_a);
      this.syncToolbarState();
    });
    this.editableEl.addEventListener("blur", () => {
      var _a, _b;
      this.savedRange = saveSelection(this.editableEl);
      (_b = (_a = this.config).onBlur) == null ? void 0 : _b.call(_a);
    });
    this.editableEl.addEventListener("keyup", () => this.syncToolbarState());
    this.editableEl.addEventListener("mouseup", () => this.syncToolbarState());
    this.editableEl.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        this.execCommand(e.shiftKey ? "outdent" : "indent");
      }
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === "b") {
          e.preventDefault();
          this.execCommand("bold");
        } else if (key === "i") {
          e.preventDefault();
          this.execCommand("italic");
        } else if (key === "u") {
          e.preventDefault();
          this.execCommand("underline");
        }
      }
    });
    this.doc.addEventListener("selectionchange", this.onDocSelectionChange);
  }
  enforceMaxLength() {
    const max = this.config.maxLength;
    if (!max || max <= 0) return;
    const text = this.getText();
    if (text.length > max) {
      const trimmed = text.slice(0, max);
      this.editableEl.textContent = trimmed;
      this.placeCaretAtEnd();
    }
  }
  placeCaretAtEnd() {
    var _a;
    const range = this.doc.createRange();
    range.selectNodeContents(this.editableEl);
    range.collapse(false);
    const sel = (_a = this.doc.defaultView) == null ? void 0 : _a.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }
  syncEmptyState() {
    const text = (this.editableEl.textContent || "").replace(/\u200B/g, "").trim();
    const hasMedia = Boolean(this.editableEl.querySelector("img, table, hr, pre, ul, ol"));
    this.editableEl.setAttribute("data-empty", text.length === 0 && !hasMedia ? "true" : "false");
  }
  syncToolbarState() {
    var _a, _b;
    const formats = getActiveFormats(this.editableEl);
    this.toolbarCtrl.updateActiveState(formats, {
      sourceMode: this.sourceMode,
      fullscreen: this.fullscreen
    });
    (_b = (_a = this.config).onSelectionChange) == null ? void 0 : _b.call(_a, formats);
  }
  syncFooter() {
    if (!this.config.showFooter) {
      if (this.footerEl) {
        this.footerEl.remove();
        this.footerEl = null;
      }
      return;
    }
    if (!this.footerEl) {
      this.footerEl = this.doc.createElement("div");
      this.footerEl.className = "dj-footer";
      this.rootEl.appendChild(this.footerEl);
    }
    const text = this.getText();
    const words = countWords(text);
    const chars = countChars(text);
    const max = this.config.maxLength;
    const leftText = `${words} ${words === 1 ? "word" : "words"} · ${chars} ${chars === 1 ? "char" : "chars"}`;
    const rightText = max ? `${chars} / ${max}` : this.config.readOnly ? "Read-only" : "";
    const isNearLimit = Boolean(max && chars >= max * 0.9);
    this.footerEl.innerHTML = `<span>${leftText}</span><span class="${isNearLimit ? "dj-footer-limit-warn" : ""}">${rightText}</span>`;
  }
  emitChange() {
    if (!this.config.onChange) return;
    const html = this.getHTML();
    const text = this.getText();
    const meta = {
      text,
      wordCount: countWords(text),
      charCount: countChars(text)
    };
    this.config.onChange(html, meta);
  }
  openPopover(type) {
    this.closePopover();
    this.savedRange = saveSelection(this.editableEl);
    const pop = this.doc.createElement("div");
    pop.className = "dj-popover";
    if (type === "link" || type === "image") {
      const input = this.doc.createElement("input");
      input.type = "url";
      input.placeholder = type === "link" ? "https://example.com" : "https://example.com/image.png";
      const applyBtn = this.doc.createElement("button");
      applyBtn.type = "button";
      applyBtn.className = "dj-popover-btn";
      applyBtn.textContent = type === "link" ? "Apply Link" : "Insert Image";
      const apply = () => {
        const val = input.value.trim();
        restoreSelection(this.editableEl, this.savedRange);
        if (val) {
          this.execCommand(type, val);
        }
        this.closePopover();
      };
      applyBtn.addEventListener("click", apply);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          apply();
        } else if (e.key === "Escape") {
          this.closePopover();
        }
      });
      pop.appendChild(input);
      pop.appendChild(applyBtn);
      if (type === "link") {
        const unlinkBtn = this.doc.createElement("button");
        unlinkBtn.type = "button";
        unlinkBtn.className = "dj-popover-btn dj-secondary";
        unlinkBtn.textContent = "Remove";
        unlinkBtn.addEventListener("click", () => {
          restoreSelection(this.editableEl, this.savedRange);
          this.execCommand("link", "");
          this.closePopover();
        });
        pop.appendChild(unlinkBtn);
      }
      const cancelBtn = this.doc.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "dj-popover-btn dj-secondary";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", () => this.closePopover());
      pop.appendChild(cancelBtn);
      this.rootEl.insertBefore(pop, this.contentWrapEl);
      this.popoverEl = pop;
      input.focus();
      return;
    }
    if (type === "table") {
      const rowsInput = this.doc.createElement("input");
      rowsInput.type = "number";
      rowsInput.min = "1";
      rowsInput.max = "20";
      rowsInput.value = "3";
      rowsInput.style.minWidth = "70px";
      rowsInput.style.width = "70px";
      const colsInput = this.doc.createElement("input");
      colsInput.type = "number";
      colsInput.min = "1";
      colsInput.max = "12";
      colsInput.value = "3";
      colsInput.style.minWidth = "70px";
      colsInput.style.width = "70px";
      const applyBtn = this.doc.createElement("button");
      applyBtn.type = "button";
      applyBtn.className = "dj-popover-btn";
      applyBtn.textContent = "Insert Table";
      applyBtn.addEventListener("click", () => {
        restoreSelection(this.editableEl, this.savedRange);
        this.execCommand("table", `${rowsInput.value}x${colsInput.value}`);
        this.closePopover();
      });
      const cancelBtn = this.doc.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "dj-popover-btn dj-secondary";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", () => this.closePopover());
      const label = this.doc.createElement("span");
      label.textContent = "Rows × Cols:";
      label.style.fontSize = "12.5px";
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
    if (type === "export") {
      const select = this.doc.createElement("select");
      select.className = "dj-select";
      select.setAttribute("aria-label", "Export format");
      const formats = [
        { label: "HTML (.html)", value: "html" },
        { label: "Markdown (.md)", value: "md" },
        { label: "Plain Text (.txt)", value: "txt" },
        { label: "JSON (.json)", value: "json" }
      ];
      for (const fmt of formats) {
        const opt = this.doc.createElement("option");
        opt.value = fmt.value;
        opt.textContent = fmt.label;
        select.appendChild(opt);
      }
      const downloadBtn = this.doc.createElement("button");
      downloadBtn.type = "button";
      downloadBtn.className = "dj-popover-btn";
      downloadBtn.textContent = "Download";
      downloadBtn.addEventListener("click", () => {
        this.downloadExport(select.value);
        this.closePopover();
      });
      const copyBtn = this.doc.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "dj-popover-btn dj-secondary";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", async () => {
        const ok = await this.copyExport(select.value);
        copyBtn.textContent = ok ? "Copied!" : "Failed";
        setTimeout(() => {
          if (this.popoverEl) copyBtn.textContent = "Copy";
        }, 1200);
      });
      const cancelBtn = this.doc.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "dj-popover-btn dj-secondary";
      cancelBtn.textContent = "Close";
      cancelBtn.addEventListener("click", () => this.closePopover());
      pop.appendChild(select);
      pop.appendChild(downloadBtn);
      pop.appendChild(copyBtn);
      pop.appendChild(cancelBtn);
      this.rootEl.insertBefore(pop, this.contentWrapEl);
      this.popoverEl = pop;
      select.focus();
    }
  }
  closePopover() {
    if (this.popoverEl) {
      this.popoverEl.remove();
      this.popoverEl = null;
    }
  }
  // ---- Public API ----
  getHTML() {
    const raw = this.sourceMode && this.sourceEl ? this.sourceEl.value : this.editableEl.innerHTML;
    return this.config.sanitize !== false ? sanitizeHTML(raw) : raw;
  }
  setHTML(html, emitChange = true) {
    const clean = this.config.sanitize !== false ? sanitizeHTML(html) : html;
    this.editableEl.innerHTML = clean;
    if (this.sourceMode && this.sourceEl) {
      this.sourceEl.value = clean;
    }
    this.syncEmptyState();
    this.syncFooter();
    if (emitChange) this.emitChange();
  }
  getText() {
    return extractText(this.getHTML());
  }
  insertHTML(html) {
    if (this.config.readOnly || this.config.disabled) return;
    const clean = this.config.sanitize !== false ? sanitizeHTML(html) : html;
    this.editableEl.focus();
    if (typeof document !== "undefined" && typeof document.execCommand === "function") {
      document.execCommand("insertHTML", false, clean);
    } else {
      this.editableEl.innerHTML += clean;
    }
    this.syncEmptyState();
    this.syncFooter();
    this.emitChange();
  }
  insertText(text) {
    if (this.config.readOnly || this.config.disabled) return;
    this.editableEl.focus();
    if (typeof document !== "undefined" && typeof document.execCommand === "function") {
      document.execCommand("insertText", false, text);
    } else {
      this.editableEl.textContent = (this.editableEl.textContent || "") + text;
    }
    this.syncEmptyState();
    this.syncFooter();
    this.emitChange();
  }
  clear() {
    this.setHTML("", true);
  }
  focus() {
    if (this.sourceMode && this.sourceEl) {
      this.sourceEl.focus();
    } else {
      this.editableEl.focus();
    }
  }
  blur() {
    if (this.sourceMode && this.sourceEl) {
      this.sourceEl.blur();
    } else {
      this.editableEl.blur();
    }
  }
  isEmpty() {
    return this.editableEl.getAttribute("data-empty") === "true";
  }
  getWordCount() {
    return countWords(this.getText());
  }
  getCharCount() {
    return countChars(this.getText());
  }
  getConfig() {
    return { ...this.config };
  }
  updateConfig(partial) {
    const needsToolbarRebuild = partial.toolbar !== void 0 || partial.fontSizeOptions !== void 0 || partial.fontFamilyOptions !== void 0 || partial.fontSize !== void 0 || partial.fontFamily !== void 0;
    this.config = { ...this.config, ...partial };
    if (partial.value !== void 0) {
      this.setHTML(partial.value, false);
    }
    if (needsToolbarRebuild) {
      this.rebuildToolbar();
    }
    this.applyAllConfig();
    this.syncToolbarState();
  }
  setHeight(height) {
    this.updateConfig({ height });
  }
  setFontSize(fontSize) {
    this.updateConfig({ fontSize });
  }
  setFontFamily(fontFamily) {
    this.updateConfig({ fontFamily });
  }
  setToolbar(toolbar) {
    this.updateConfig({ toolbar });
  }
  setTheme(theme, tokens) {
    this.updateConfig({ theme, ...tokens ? { themeTokens: tokens } : {} });
  }
  setReadOnly(readOnly) {
    this.updateConfig({ readOnly });
  }
  setDisabled(disabled) {
    this.updateConfig({ disabled });
  }
  execCommand(command, value) {
    if (this.config.readOnly || this.config.disabled || this.sourceMode) return;
    runEditorCommand(this.editableEl, command, value);
    this.syncEmptyState();
    this.syncFooter();
    this.syncToolbarState();
    this.emitChange();
  }
  toggleSourceView(force) {
    const next = force !== void 0 ? force : !this.sourceMode;
    if (next === this.sourceMode) return;
    this.sourceMode = next;
    if (this.sourceMode) {
      this.sourceEl = this.doc.createElement("textarea");
      this.sourceEl.className = "dj-source";
      this.sourceEl.value = this.editableEl.innerHTML;
      this.sourceEl.readOnly = Boolean(this.config.readOnly);
      this.sourceEl.addEventListener("input", () => {
        this.emitChange();
      });
      this.editableEl.style.display = "none";
      this.contentWrapEl.appendChild(this.sourceEl);
    } else if (this.sourceEl) {
      this.setHTML(this.sourceEl.value, true);
      this.sourceEl.remove();
      this.sourceEl = null;
      this.editableEl.style.display = "";
    }
    this.syncToolbarState();
  }
  toggleFullscreen(force) {
    this.fullscreen = force !== void 0 ? force : !this.fullscreen;
    this.rootEl.classList.toggle("dj-fullscreen", this.fullscreen);
    this.syncToolbarState();
  }
  exportHTML(options) {
    return formatHTMLExport(this.getHTML(), options);
  }
  exportMarkdown() {
    return htmlToMarkdown(this.getHTML());
  }
  exportText() {
    return this.getText();
  }
  exportJSON() {
    return formatJSONExport(this.getHTML());
  }
  downloadExport(format, filename) {
    const payload = getExportPayload(this.getHTML(), format, { fullDocument: format === "html" });
    const targetName = filename || `document.${payload.extension}`;
    triggerFileDownload(payload.content, targetName, payload.mimeType);
  }
  async copyExport(format) {
    const payload = getExportPayload(this.getHTML(), format);
    return copyToClipboard(payload.content);
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.doc.removeEventListener("selectionchange", this.onDocSelectionChange);
    this.closePopover();
    this.rootEl.remove();
  }
}
function createEditor(container, config) {
  return new DJEditor(container, config);
}
exports.DEFAULT_FONT_FAMILIES = DEFAULT_FONT_FAMILIES;
exports.DEFAULT_FONT_SIZES = DEFAULT_FONT_SIZES;
exports.DJEditor = DJEditor;
exports.TOOLBAR_PRESETS = TOOLBAR_PRESETS;
exports.countChars = countChars;
exports.countWords = countWords;
exports.createEditor = createEditor;
exports.extractText = extractText;
exports.formatHTMLExport = formatHTMLExport;
exports.formatJSONExport = formatJSONExport;
exports.getExportPayload = getExportPayload;
exports.htmlToMarkdown = htmlToMarkdown;
exports.sanitizeHTML = sanitizeHTML;
//# sourceMappingURL=dj-editor.cjs.map
