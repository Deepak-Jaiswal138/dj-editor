import React, { useRef, useImperativeHandle, useEffect } from "react";
import { DJEditor } from "./dj-editor.js";
const DJEditorReact = React.forwardRef(
  function DJEditorReact2(props, ref) {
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
    const containerRef = useRef(null);
    const editorRef = useRef(null);
    const lastEmittedHtml = useRef(value ?? defaultValue);
    const callbacksRef = useRef({ onChange, onFocus, onBlur, onReady, onSelectionChange });
    callbacksRef.current = { onChange, onFocus, onBlur, onReady, onSelectionChange };
    useImperativeHandle(ref, () => editorRef.current, []);
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const editor = new DJEditor(el, {
        ...restConfig,
        value: value ?? defaultValue ?? "",
        onChange: (html, meta) => {
          var _a, _b;
          lastEmittedHtml.current = html;
          (_b = (_a = callbacksRef.current).onChange) == null ? void 0 : _b.call(_a, html, meta);
        },
        onFocus: () => {
          var _a, _b;
          return (_b = (_a = callbacksRef.current).onFocus) == null ? void 0 : _b.call(_a);
        },
        onBlur: () => {
          var _a, _b;
          return (_b = (_a = callbacksRef.current).onBlur) == null ? void 0 : _b.call(_a);
        },
        onSelectionChange: (formats) => {
          var _a, _b;
          return (_b = (_a = callbacksRef.current).onSelectionChange) == null ? void 0 : _b.call(_a, formats);
        },
        onReady: (ed) => {
          var _a, _b;
          return (_b = (_a = callbacksRef.current).onReady) == null ? void 0 : _b.call(_a, ed);
        }
      });
      editorRef.current = editor;
      return () => {
        editor.destroy();
        editorRef.current = null;
      };
    }, []);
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
      restConfig.className
    ]);
    useEffect(() => {
      const editor = editorRef.current;
      if (!editor || value === void 0) return;
      if (value !== lastEmittedHtml.current && value !== editor.getHTML()) {
        lastEmittedHtml.current = value;
        editor.setHTML(value, false);
      }
    }, [value]);
    return React.createElement("div", {
      ref: containerRef,
      style
    });
  }
);
export {
  DJEditorReact,
  DJEditorReact as default
};
//# sourceMappingURL=react.js.map
