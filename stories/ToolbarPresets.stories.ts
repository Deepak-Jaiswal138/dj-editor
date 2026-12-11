import type { Meta, StoryObj } from '@storybook/html';
import { DJEditor } from '../src';

const meta: Meta = {
  title: 'DJEditor/Toolbar Presets',
};

export default meta;

export const Minimal: StoryObj = {
  render: () => {
    const el = document.createElement('div');
    new DJEditor(el, {
      toolbar: 'minimal',
      height: 180,
      value: '<p>Minimal toolbar for comments and quick notes.</p>',
    });
    return el;
  },
};

export const FullWithCustomButton: StoryObj = {
  render: () => {
    const el = document.createElement('div');
    new DJEditor(el, {
      height: 260,
      toolbar: [
        'undo',
        'redo',
        '|',
        'heading',
        'fontSize',
        'fontFamily',
        '|',
        'bold',
        'italic',
        'underline',
        '|',
        'bulletList',
        'orderedList',
        'table',
        '|',
        {
          id: 'insert-date',
          label: 'Insert Date',
          title: 'Insert today’s date',
          onClick: (editor) => {
            editor.insertText(new Date().toLocaleDateString());
          },
        },
      ],
      value: '<p>Click <strong>Insert Date</strong> in the toolbar to test a custom toolbar button.</p>',
    });
    return el;
  },
};
