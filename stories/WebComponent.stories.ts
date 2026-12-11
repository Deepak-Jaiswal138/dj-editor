import type { Meta, StoryObj } from '@storybook/html';
import '../src/web-component';

const meta: Meta = {
  title: 'DJEditor/Web Component',
};

export default meta;

export const CustomElement: StoryObj = {
  render: () => {
    const wrap = document.createElement('div');
    const el = document.createElement('dj-editor');
    el.setAttribute('height', '240');
    el.setAttribute('font-size', '16px');
    el.setAttribute('toolbar', 'standard');
    el.setAttribute('placeholder', 'Type inside <dj-editor> Shadow DOM...');
    el.setAttribute('value', '<p>Rendered inside <code>&lt;dj-editor&gt;</code> Web Component!</p>');

    const output = document.createElement('div');
    output.style.marginTop = '10px';
    output.style.fontSize = '12.5px';
    output.style.color = '#4b5563';
    output.textContent = 'Word count: waiting for input...';

    el.addEventListener('dj-change', (e: Event) => {
      const detail = (e as CustomEvent).detail as { wordCount: number; charCount: number };
      output.textContent = `Words: ${detail.wordCount} · Chars: ${detail.charCount}`;
    });

    wrap.appendChild(el);
    wrap.appendChild(output);
    return wrap;
  },
};
