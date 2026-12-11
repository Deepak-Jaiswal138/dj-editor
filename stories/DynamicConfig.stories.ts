import type { Meta, StoryObj } from '@storybook/html';
import { DJEditor } from '../src';

const meta: Meta = {
  title: 'DJEditor/Dynamic Runtime Config',
};

export default meta;

export const LiveControls: StoryObj = {
  render: () => {
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '12px';

    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.flexWrap = 'wrap';
    controls.style.gap = '8px';
    controls.style.padding = '10px';
    controls.style.background = '#f3f4f6';
    controls.style.borderRadius = '8px';

    const editorHost = document.createElement('div');
    const preview = document.createElement('pre');
    preview.style.padding = '10px';
    preview.style.background = '#111827';
    preview.style.color = '#e5e7eb';
    preview.style.borderRadius = '8px';
    preview.style.fontSize = '12px';
    preview.style.overflowX = 'auto';

    const editor = new DJEditor(editorHost, {
      value: '<p>Edit me and click the controls above to dynamically update <strong>height</strong>, <strong>font size</strong>, <strong>toolbar</strong>, and <strong>theme</strong> without losing your content!</p>',
      height: 220,
      fontSize: '16px',
      toolbar: 'standard',
      onChange: (html) => {
        preview.textContent = html;
      },
    });
    preview.textContent = editor.getHTML();

    const makeBtn = (label: string, onClick: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.padding = '6px 10px';
      b.style.borderRadius = '6px';
      b.style.border = '1px solid #d1d5db';
      b.style.background = '#ffffff';
      b.style.cursor = 'pointer';
      b.addEventListener('click', onClick);
      controls.appendChild(b);
    };

    makeBtn('Height: 160px', () => editor.setHeight(160));
    makeBtn('Height: 340px', () => editor.setHeight(340));
    makeBtn('Font: 13px', () => editor.setFontSize('13px'));
    makeBtn('Font: 20px', () => editor.setFontSize('20px'));
    makeBtn('Toolbar: Minimal', () => editor.setToolbar('minimal'));
    makeBtn('Toolbar: Full', () => editor.setToolbar('full'));
    makeBtn('Toolbar: Bottom', () => editor.setToolbar({ items: 'standard', position: 'bottom' }));
    makeBtn('Theme: Dark', () => editor.setTheme('dark'));
    makeBtn('Theme: Light', () => editor.setTheme('light'));
    makeBtn('Toggle ReadOnly', () => editor.setReadOnly(!editor.getConfig().readOnly));
    makeBtn('Preview Markdown', () => {
      preview.textContent = editor.exportMarkdown();
    });
    makeBtn('Preview JSON', () => {
      preview.textContent = JSON.stringify(editor.exportJSON(), null, 2);
    });
    makeBtn('Download .md', () => editor.downloadExport('md', 'notes.md'));

    wrapper.appendChild(controls);
    wrapper.appendChild(editorHost);
    wrapper.appendChild(preview);
    return wrapper;
  },
};
