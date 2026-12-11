import { describe, expect, it, vi } from 'vitest';
import { DJEditor, TOOLBAR_PRESETS } from '../src';

describe('DJEditor core', () => {
  it('initializes with default config and renders value', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const editor = new DJEditor(container, {
      value: '<p>Initial content</p>',
      height: 320,
      fontSize: '18px',
      theme: 'dark',
    });

    const root = container.querySelector('.dj-editor') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.style.getPropertyValue('--dj-height')).toBe('320px');
    expect(root.style.getPropertyValue('--dj-font-size')).toBe('18px');
    expect(editor.getHTML()).toBe('<p>Initial content</p>');
    expect(editor.getWordCount()).toBe(2);

    editor.destroy();
    expect(container.querySelector('.dj-editor')).toBeNull();
    container.remove();
  });

  it('dynamically updates height, fontSize, toolbar, theme, and readOnly without losing content', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const editor = new DJEditor(container, {
      value: '<p>Keep me safe</p>',
      toolbar: 'minimal',
    });

    const initialButtons = container.querySelectorAll('.dj-toolbar .dj-btn').length;

    editor.setHeight(450);
    editor.setFontSize('22px');
    editor.setTheme('dark', { accentColor: '#10b981' });
    editor.setToolbar('full');
    editor.setReadOnly(true);

    const root = container.querySelector('.dj-editor') as HTMLElement;
    const editable = container.querySelector('.dj-content') as HTMLElement;

    expect(root.style.getPropertyValue('--dj-height')).toBe('450px');
    expect(root.style.getPropertyValue('--dj-font-size')).toBe('22px');
    expect(root.style.getPropertyValue('--dj-accent')).toBe('#10b981');
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(editable.contentEditable).toBe('false');
    expect(container.querySelectorAll('.dj-toolbar .dj-btn').length).toBeGreaterThan(initialButtons);
    expect(editor.getHTML()).toBe('<p>Keep me safe</p>');

    editor.destroy();
    container.remove();
  });

  it('supports custom toolbar buttons and onChange callback', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const customSpy = vi.fn();
    const changeSpy = vi.fn();

    const editor = new DJEditor(container, {
      toolbar: [
        ...TOOLBAR_PRESETS.minimal,
        '|',
        {
          id: 'custom-btn',
          label: 'Magic',
          onClick: (ed) => customSpy(ed.getText()),
        },
      ],
      value: '<p>Hello</p>',
      onChange: changeSpy,
    });

    const buttons = Array.from(container.querySelectorAll('.dj-toolbar .dj-btn'));
    const magicBtn = buttons.find((b) => b.textContent?.includes('Magic')) as HTMLButtonElement;
    expect(magicBtn).toBeTruthy();

    magicBtn.click();
    expect(customSpy).toHaveBeenCalledWith('Hello');

    editor.setHTML('<p>Updated</p>', true);
    expect(changeSpy).toHaveBeenCalledWith('<p>Updated</p>', {
      text: 'Updated',
      wordCount: 1,
      charCount: 7,
    });

    editor.destroy();
    container.remove();
  });
});
