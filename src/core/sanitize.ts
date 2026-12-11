const BLOCKED_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'textarea',
  'button',
  'select',
  'meta',
  'link',
  'base',
]);

const SAFE_URL_PROTOCOLS = /^(https?:|mailto:|tel:|data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,|\/|#)/i;

/**
 * Sanitizes an HTML string using the browser DOMParser (safe in SSR when DOMParser is absent).
 */
export function sanitizeHTML(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  sanitizeNode(doc.body);
  return doc.body.innerHTML;
}

function sanitizeNode(root: Element): void {
  const children = Array.from(root.children);
  for (const el of children) {
    const tag = el.tagName.toLowerCase();
    if (BLOCKED_TAGS.has(tag)) {
      el.remove();
      continue;
    }

    // Strip unsafe attributes
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();

      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        continue;
      }

      if ((name === 'href' || name === 'src') && val && !SAFE_URL_PROTOCOLS.test(val)) {
        el.removeAttribute(attr.name);
      }
    }

    sanitizeNode(el);
  }
}

export function extractText(html: string): string {
  if (!html) return '';
  const spaced = html.replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, '</$1> ');
  if (typeof DOMParser === 'undefined') {
    return spaced.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(spaced, 'text/html');
  return (doc.body.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countChars(text: string): number {
  return text.replace(/\n/g, '').length;
}
