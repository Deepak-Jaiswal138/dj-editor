import { describe, expect, it } from 'vitest';
import { countChars, countWords, extractText, sanitizeHTML } from '../src/core/sanitize';

describe('sanitizeHTML & text helpers', () => {
  it('strips script tags and inline event handlers while keeping safe formatting', () => {
    const dirty = '<p onclick="alert(1)">Hello <strong>world</strong><script>evil()</script></p>';
    const clean = sanitizeHTML(dirty);
    expect(clean).toContain('<p>Hello <strong>world</strong></p>');
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('onclick');
  });

  it('strips javascript: URLs from links', () => {
    const dirty = '<a href="javascript:alert(1)">Click</a><a href="https://example.com">Safe</a>';
    const clean = sanitizeHTML(dirty);
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('href="https://example.com"');
  });

  it('extracts text and counts words & chars accurately', () => {
    const html = '<p>Hello <b>rich</b> text</p><p>editor</p>';
    const text = extractText(html);
    expect(countWords(text)).toBe(4);
    expect(countChars('abc\ndef')).toBe(6);
  });
});
