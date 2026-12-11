import type { Meta, StoryObj } from '@storybook/html';
import { DJEditor } from '../src';
import type { ThemeMode, ToolbarPosition, ToolbarPreset } from '../src';

interface PlaygroundArgs {
  value: string;
  placeholder: string;
  height: number;
  minHeight: number;
  maxHeight: number;
  resizable: boolean;
  fontSize: string;
  theme: ThemeMode;
  toolbarPreset: ToolbarPreset;
  toolbarPosition: ToolbarPosition;
  readOnly: boolean;
  disabled: boolean;
  showFooter: boolean;
  maxLength: number;
  accentColor: string;
}

const meta: Meta<PlaygroundArgs> = {
  title: 'DJEditor/Playground',
  tags: ['autodocs'],
  argTypes: {
    value: { control: 'text' },
    placeholder: { control: 'text' },
    height: { control: { type: 'range', min: 120, max: 600, step: 20 } },
    minHeight: { control: { type: 'range', min: 80, max: 400, step: 20 } },
    maxHeight: { control: { type: 'range', min: 200, max: 800, step: 20 } },
    resizable: { control: 'boolean' },
    fontSize: {
      control: 'select',
      options: ['12px', '14px', '16px', '18px', '20px', '24px', '28px'],
    },
    theme: {
      control: 'radio',
      options: ['light', 'dark', 'auto'],
    },
    toolbarPreset: {
      control: 'radio',
      options: ['minimal', 'standard', 'full'],
    },
    toolbarPosition: {
      control: 'radio',
      options: ['top', 'bottom', 'none'],
    },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    showFooter: { control: 'boolean' },
    maxLength: { control: { type: 'number', min: 0, max: 5000, step: 50 } },
    accentColor: { control: 'color' },
  },
  args: {
    value:
      '<h2>Welcome to DJ Editor</h2><p>This rich text editor is <strong>framework-agnostic</strong> and works in <em>React</em>, <em>Next.js</em>, <em>Angular</em>, and any web framework.</p><ul><li>Dynamic height &amp; resizable</li><li>Dynamic toolbar &amp; custom buttons</li><li>Dynamic font size, theme &amp; tokens</li></ul>',
    placeholder: 'Start writing something amazing...',
    height: 280,
    minHeight: 140,
    maxHeight: 500,
    resizable: true,
    fontSize: '16px',
    theme: 'light',
    toolbarPreset: 'standard',
    toolbarPosition: 'top',
    readOnly: false,
    disabled: false,
    showFooter: true,
    maxLength: 0,
    accentColor: '#2563eb',
  },
  render: (args) => {
    const container = document.createElement('div');
    new DJEditor(container, {
      value: args.value,
      placeholder: args.placeholder,
      height: args.height,
      minHeight: args.minHeight,
      maxHeight: args.maxHeight,
      resizable: args.resizable,
      fontSize: args.fontSize,
      theme: args.theme,
      toolbar: {
        items: args.toolbarPreset,
        position: args.toolbarPosition,
      },
      readOnly: args.readOnly,
      disabled: args.disabled,
      showFooter: args.showFooter,
      maxLength: args.maxLength > 0 ? args.maxLength : undefined,
      themeTokens: {
        accentColor: args.accentColor,
      },
    });
    return container;
  },
};

export default meta;
type Story = StoryObj<PlaygroundArgs>;

export const Default: Story = {};

export const DarkTheme: Story = {
  args: {
    theme: 'dark',
    toolbarPreset: 'full',
    accentColor: '#60a5fa',
  },
};
