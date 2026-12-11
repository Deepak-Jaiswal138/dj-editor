import type { ExportFormat, ExportHTMLOptions, ExportJSONResult } from '../types';
import { countChars, countWords, extractText } from './sanitize';

export function formatHTMLExport(html: string, options: ExportHTMLOptions = {}): string {
  if (!options.fullDocument) return html;
  const title = (options.title || 'Document').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${title}</title>`,
    '  <style>',
    '    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; max-width: 760px; margin: 2rem auto; padding: 0 1rem; color: #111827; }',
    '    pre, code { background: #f3f4f6; border-radius: 4px; font-family: ui-monospace, Menlo, monospace; }',
    '    pre { padding: 12px; overflow-x: auto; }',
    '    code { padding: 2px 5px; }',
    '    blockquote { border-left: 3px solid #d1d5db; margin: 1em 0; padding: 4px 14px; color: #4b5563; }',
    '    table { border-collapse: collapse; width: 100%; margin: 1em 0; }',
    '    th, td { border: 1px solid #e5e7eb; padding: 6px 10px; text-align: left; }',
    '    th { background: #f9fafb; }',
    '    img { max-width: 100%; height: auto; }',
    '  </style>',
    '</head>',
    '<body>',
    html,
    '</body>',
    '</html>',
  ].join('\n');
}

export function htmlToMarkdown(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return extractText(html);
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return serializeChildren(doc.body).replace(/\n{3,}/g, '\n\n').trim();
}

function serializeChildren(node: Node): string {
  return Array.from(node.childNodes).map(serializeNode).join('');
}

function serializeNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || '').replace(/\u200B/g, '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  const inner = serializeChildren(el);

  switch (tag) {
    case 'h1':
      return `# ${inner.trim()}\n\n`;
    case 'h2':
      return `## ${inner.trim()}\n\n`;
    case 'h3':
      return `### ${inner.trim()}\n\n`;
    case 'h4':
      return `#### ${inner.trim()}\n\n`;
    case 'p':
    case 'div':
      return inner.trim() ? `${inner.trim()}\n\n` : '\n';
    case 'br':
      return '\n';
    case 'hr':
      return '\n---\n\n';
    case 'strong':
    case 'b':
      return inner ? `**${inner}**` : '';
    case 'em':
    case 'i':
      return inner ? `*${inner}*` : '';
    case 'del':
    case 's':
    case 'strike':
      return inner ? `~~${inner}~~` : '';
    case 'u':
      return inner ? `<u>${inner}</u>` : '';
    case 'code': {
      if (el.parentElement?.tagName.toLowerCase() === 'pre') {
        return el.textContent || '';
      }
      return inner ? `\`${inner}\`` : '';
    }
    case 'pre': {
      const codeText = (el.textContent || '').replace(/\u200B/g, '').trimEnd();
      return `\n\`\`\`\n${codeText}\n\`\`\`\n\n`;
    }
    case 'blockquote': {
      const lines = inner
        .trim()
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
      return `${lines}\n\n`;
    }
    case 'a': {
      const href = el.getAttribute('href') || '';
      return href ? `[${inner}](${href})` : inner;
    }
    case 'img': {
      const src = el.getAttribute('src') || '';
      const alt = el.getAttribute('alt') || '';
      return src ? `![${alt}](${src})` : '';
    }
    case 'ul': {
      const isTask = el.getAttribute('data-task-list') === 'true';
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === 'li')
        .map((li) => {
          if (isTask) {
            const checkbox = li.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
            const checked = checkbox?.checked ? 'x' : ' ';
            const text = serializeChildren(li).trim();
            return `- [${checked}] ${text}`;
          }
          return `- ${serializeChildren(li).trim()}`;
        })
        .join('\n');
      return `${items}\n\n`;
    }
    case 'ol': {
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === 'li')
        .map((li, idx) => `${idx + 1}. ${serializeChildren(li).trim()}`)
        .join('\n');
      return `${items}\n\n`;
    }
    case 'table':
      return `${serializeTable(el)}\n\n`;
    case 'input':
      return '';
    default:
      return inner;
  }
}

function serializeTable(table: HTMLElement): string {
  const rows = Array.from(table.querySelectorAll('tr'));
  if (rows.length === 0) return '';

  const lines: string[] = [];
  rows.forEach((row, rowIdx) => {
    const cells = Array.from(row.querySelectorAll('th, td')).map((cell) =>
      serializeChildren(cell).replace(/\n+/g, ' ').trim()
    );
    lines.push(`| ${cells.join(' | ')} |`);
    if (rowIdx === 0) {
      lines.push(`| ${cells.map(() => '---').join(' | ')} |`);
    }
  });
  return lines.join('\n');
}

export function formatJSONExport(html: string): ExportJSONResult {
  const text = extractText(html);
  return {
    html,
    text,
    wordCount: countWords(text),
    charCount: countChars(text),
    exportedAt: new Date().toISOString(),
  };
}

export function getExportPayload(
  html: string,
  format: ExportFormat,
  options?: ExportHTMLOptions
): { content: string; mimeType: string; extension: string } {
  switch (format) {
    case 'html':
      return {
        content: formatHTMLExport(html, options),
        mimeType: 'text/html;charset=utf-8',
        extension: 'html',
      };
    case 'md':
      return {
        content: htmlToMarkdown(html),
        mimeType: 'text/markdown;charset=utf-8',
        extension: 'md',
      };
    case 'txt':
      return {
        content: extractText(html),
        mimeType: 'text/plain;charset=utf-8',
        extension: 'txt',
      };
    case 'json':
      return {
        content: JSON.stringify(formatJSONExport(html), null, 2),
        mimeType: 'application/json;charset=utf-8',
        extension: 'json',
      };
  }
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}
