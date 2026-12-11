"use strict";
Object.defineProperties(exports, { __esModule: { value: true }, [Symbol.toStringTag]: { value: "Module" } });
const React = require("react");
const djEditor = require("./dj-editor.cjs");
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
    const containerRef = React.useRef(null);
    const editorRef = React.useRef(null);
    const lastEmittedHtml = React.useRef(value ?? defaultValue);
    const callbacksRef = React.useRef({ onChange, onFocus, onBlur, onReady, onSelectionChange });
    callbacksRef.current = { onChange, onFocus, onBlur, onReady, onSelectionChange };
    React.useImperativeHandle(ref, () => editorRef.current, []);
    React.useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const editor = new djEditor.DJEditor(el, {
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
    React.useEffect(() => {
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
    React.useEffect(() => {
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
exports.DJEditorReact = DJEditorReact;
exports.default = DJEditorReact;
//# sourceMappingURL=react.cjs.map
