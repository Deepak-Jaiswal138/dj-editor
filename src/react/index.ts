'use client';

import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { DJEditor } from '../core/editor';
import type { DJEditorConfig, DJEditorInstance, EditorChangeMeta } from '../types';

export interface DJEditorReactProps extends Omit<DJEditorConfig, 'value'> {
  /** Controlled HTML value */
  value?: string;
  /** Uncontrolled initial HTML value */
  defaultValue?: string;
  /** Inline styles for the outer wrapper div */
  style?: React.CSSProperties;
}

export const DJEditorReact = React.forwardRef<DJEditorInstance | null, DJEditorReactProps>(
  function DJEditorReact(props, ref) {
    const {
      value,
      defaultValue,
      style,
      onChange,
      onFocus,
      onBlur,
      onReady,
      onSelectionChange,
      ...restConfig
    } = props;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const editorRef = useRef<DJEditor | null>(null);
    const lastEmittedHtml = useRef<string | undefined>(value ?? defaultValue);

    const callbacksRef = useRef({ onChange, onFocus, onBlur, onReady, onSelectionChange });
    callbacksRef.current = { onChange, onFocus, onBlur, onReady, onSelectionChange };

    useImperativeHandle(ref, () => editorRef.current as DJEditorInstance, []);

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const editor = new DJEditor(el, {
        ...restConfig,
        value: value ?? defaultValue ?? '',
        onChange: (html: string, meta: EditorChangeMeta) => {
          lastEmittedHtml.current = html;
          callbacksRef.current.onChange?.(html, meta);
        },
        onFocus: () => callbacksRef.current.onFocus?.(),
        onBlur: () => callbacksRef.current.onBlur?.(),
        onSelectionChange: (formats) => callbacksRef.current.onSelectionChange?.(formats),
        onReady: (ed) => callbacksRef.current.onReady?.(ed),
      });

      editorRef.current = editor;

      return () => {
        editor.destroy();
        editorRef.current = null;
      };
      // Mount once; dynamic updates are handled by the effect below
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Dynamically sync config changes
    useEffect(() => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.updateConfig(restConfig);
    }, [
      restConfig.height,
      restConfig.minHeight,
      restConfig.maxHeight,
      restConfig.resizable,
      restConfig.fontSize,
      restConfig.fontFamily,
      restConfig.fontSizeOptions,
      restConfig.fontFamilyOptions,
      restConfig.toolbar,
      restConfig.theme,
      restConfig.themeTokens,
      restConfig.readOnly,
      restConfig.disabled,
      restConfig.placeholder,
      restConfig.spellCheck,
      restConfig.maxLength,
      restConfig.showFooter,
      restConfig.sanitize,
      restConfig.className,
    ]);

    // Sync controlled value
    useEffect(() => {
      const editor = editorRef.current;
      if (!editor || value === undefined) return;
      if (value !== lastEmittedHtml.current && value !== editor.getHTML()) {
        lastEmittedHtml.current = value;
        editor.setHTML(value, false);
      }
    }, [value]);

    return React.createElement('div', {
      ref: containerRef,
      style,
    });
  }
);

export default DJEditorReact;
