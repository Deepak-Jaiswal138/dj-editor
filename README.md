# dj-text-editor

A lightweight, zero-runtime-dependency, **framework-agnostic** rich text editor library that works seamlessly in **React**, **Next.js**, **Angular**, **Vue**, **Svelte**, and **Vanilla JS/TS**.

Everything is dynamically configurable at initialization and at runtime—editor height, min/max height, resizable mode, toolbar layout & position, custom toolbar buttons, font size, font family, theme (`light` / `dark` / `auto`), custom CSS theme tokens, read-only mode, and character limits.

## Features

- **Framework-Agnostic Core + Web Component (`<dj-editor>`)**: Shadow DOM encapsulation with zero style conflicts.
- **First-Class Framework Exports**:
  - `dj-text-editor` — Core `DJEditor` class & `createEditor` helper
  - `dj-text-editor/web-component` — `<dj-editor>` Custom Element
  - `dj-text-editor/react` — `DJEditorReact` component (SSR-safe `'use client'` for Next.js App Router)
  - `dj-text-editor/angular` — `<dj-editor>` registration + `createAngularEditorAdapter` (`ControlValueAccessor` compatible)
- **Dynamic Everything at Runtime**:
  - `editor.setHeight('400px')` / `editor.updateConfig({ height, minHeight, maxHeight, resizable })`
  - `editor.setFontSize('18px')` / `editor.setFontFamily(...)` / `fontSizeOptions`
  - `editor.setToolbar('minimal' | 'standard' | 'full' | ToolbarItem[] | { items, position, sticky, wrap })`
  - `editor.setTheme('dark', { accentColor: '#10b981', borderRadius: '12px' })`
  - `editor.setReadOnly(true)` / `editor.setDisabled(true)`
- **Rich Editing**: Headings (`h1`–`h4`), Bold, Italic, Underline, Strikethrough, Inline Code, Subscript/Superscript, Text & Highlight Colors, Alignment, Bullet/Numbered/Task Lists, Indent/Outdent, Blockquote, Code Block, Link/Image/Table popovers, Horizontal Rule, Undo/Redo, HTML Source View, Fullscreen, and Word/Character Counter.
- **XSS-Safe**: Built-in HTML sanitizer (`sanitize: true` by default).

## Development with Storybook

```bash
npm install
npm run storybook
```

Build static Storybook:

```bash
npm run build-storybook
```

Run tests & library build:

```bash
npm test
npm run build
```

## Usage Examples

### 1. Vanilla JS / TypeScript

```ts
import { DJEditor } from 'dj-text-editor';

const editor = new DJEditor(document.getElementById('editor')!, {
  height: 300,
  fontSize: '16px',
  toolbar: 'standard',
  theme: 'light',
  onChange: (html, meta) => {
    console.log(html, meta.wordCount);
  },
});

// Dynamically update anything at runtime:
editor.setHeight(420);
editor.setFontSize('18px');
editor.setToolbar('full');
editor.setTheme('dark', { accentColor: '#60a5fa' });
```

### 2. React & Next.js (App Router)

```tsx
'use client';
import { useState } from 'react';
import { DJEditorReact } from 'dj-text-editor/react';

export function MyEditor() {
  const [html, setHtml] = useState('<p>Hello Next.js!</p>');
  const [height, setHeight] = useState(280);

  return (
    <DJEditorReact
      value={html}
      onChange={(nextHtml) => setHtml(nextHtml)}
      height={height}
      fontSize="16px"
      toolbar="standard"
      theme="light"
      resizable
    />
  );
}
```

### 3. Angular (Web Component or Reactive Forms)

```ts
// app.component.ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import 'dj-text-editor/angular';

@Component({
  selector: 'app-root',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <dj-editor
      [attr.height]="height"
      [attr.font-size]="fontSize"
      toolbar="standard"
      [value]="content"
      (dj-change)="onEditorChange($event)"
    ></dj-editor>
  `,
})
export class AppComponent {
  height = 300;
  fontSize = '16px';
  content = '<p>Hello Angular!</p>';

  onEditorChange(event: Event) {
    const detail = (event as CustomEvent).detail;
    this.content = detail.html;
  }
}
```

### 4. Plain HTML / Any Web Framework (`<dj-editor>`)

```html
<script type="module">
  import 'dj-text-editor/web-component';
</script>

<dj-editor
  height="300"
  font-size="16px"
  toolbar="full"
  theme="auto"
  placeholder="Write something..."
></dj-editor>
```
