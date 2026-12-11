import { describe, expect, it } from 'vitest';
import '../src/web-component';
import type { DJEditorElement } from '../src/web-component';

describe('<dj-editor> Web Component', () => {
  it('mounts in Shadow DOM and reacts to attribute updates', () => {
    const el = document.createElement('dj-editor') as DJEditorElement;
    el.setAttribute('height', '200');
    el.setAttribute('font-size', '15px');
    el.setAttribute('value', '<p>Shadow content</p>');
    document.body.appendChild(el);

    expect(el.shadowRoot).toBeTruthy();
    expect(el.getHTML()).toBe('<p>Shadow content</p>');

    el.setAttribute('height', '360');
    el.setAttribute('theme', 'dark');

    const root = el.shadowRoot?.querySelector('.dj-editor') as HTMLElement;
    expect(root.style.getPropertyValue('--dj-height')).toBe('360px');
    expect(root.getAttribute('data-theme')).toBe('dark');

    el.remove();
  });
});
