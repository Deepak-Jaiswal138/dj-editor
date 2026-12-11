import { describe, expect, it } from 'vitest';
import { DJEditor, formatHTMLExport, htmlToMarkdown } from '../src';

describe('Export functionality', () => {
  it('converts rich HTML to clean Markdown', () => {
    const html = [
      '<h1>Title</h1>',
      '<p>Hello <strong>world</strong> and <em>italic</em> <code>code</code>.</p>',
      '<blockquote><p>A quote</p></blockquote>',
      '<ul><li>One</li><li>Two</li></ul>',
      '<p><a href="https://example.com">Link</a></p>',
      '<table><thead><tr><th>Name</th><th>Role</th></tr></thead><tbody><tr><td>Alex</td><td>Dev</td></tr></tbody></table>',
    ].join('');

    const md = htmlToMarkdown(html);
    expect(md).toContain('# Title');
    expect(md).toContain('Hello **world** and *italic* `code`.');
    expect(md).toContain('> A quote');
    expect(md).toContain('- One\n- Two');
    expect(md).toContain('[Link](https://example.com)');
    expect(md).toContain('| Name | Role |');
    expect(md).toContain('| --- | --- |');
    expect(md).toContain('| Alex | Dev |');
  });

  it('formats full HTML document when requested', () => {
    const full = formatHTMLExport('<p>Body</p>', { fullDocument: true, title: 'Report' });
    expect(full).toContain('<!DOCTYPE html>');
    expect(full).toContain('<title>Report</title>');
    expect(full).toContain('<p>Body</p>');
  });

  it('exposes exportHTML, exportMarkdown, exportText, exportJSON and toolbar export popover on DJEditor', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const editor = new DJEditor(container, {
      toolbar: 'full',
      value: '<h2>Notes</h2><p>Export <strong>test</strong></p>',
    });

    expect(editor.exportHTML()).toBe('<h2>Notes</h2><p>Export <strong>test</strong></p>');
    expect(editor.exportHTML({ fullDocument: true })).toContain('<!DOCTYPE html>');
    expect(editor.exportMarkdown()).toBe('## Notes\n\nExport **test**');
    expect(editor.exportText()).toBe('Notes Export test');

    const json = editor.exportJSON();
    expect(json.wordCount).toBe(3);
    expect(json.html).toContain('<h2>Notes</h2>');
    expect(json.exportedAt).toBeTruthy();

    const exportBtn = container.querySelector('.dj-btn[aria-label="Export Document"]') as HTMLButtonElement;
    expect(exportBtn).toBeTruthy();
    exportBtn.click();

    const popover = container.querySelector('.dj-popover');
    expect(popover).toBeTruthy();
    expect(popover?.querySelector('select[aria-label="Export format"]')).toBeTruthy();

    editor.destroy();
    container.remove();
  });
});
