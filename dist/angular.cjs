"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const djEditor = require("./dj-editor.cjs");
const webComponent = require("./web-component.cjs");
function createAngularEditorAdapter(hostElement, config = {}) {
  let onChangeFn = () => {
  };
  let onTouchedFn = () => {
  };
  const editor = new djEditor.DJEditor(hostElement, {
    ...config,
    onChange: (html, meta) => {
      var _a;
      onChangeFn(html);
      (_a = config.onChange) == null ? void 0 : _a.call(config, html, meta);
    },
    onBlur: () => {
      var _a;
      onTouchedFn();
      (_a = config.onBlur) == null ? void 0 : _a.call(config);
    }
  });
  return {
    editor,
    writeValue(html) {
      editor.setHTML(html ?? "", false);
    },
    registerOnChange(fn) {
      onChangeFn = fn;
    },
    registerOnTouched(fn) {
      onTouchedFn = fn;
    },
    setDisabledState(isDisabled) {
      editor.setDisabled(isDisabled);
    },
    updateConfig(partial) {
      editor.updateConfig(partial);
    },
    destroy() {
      editor.destroy();
    }
  };
}
webComponent.registerDJEditor();
exports.registerDJEditor = webComponent.registerDJEditor;
exports.createAngularEditorAdapter = createAngularEditorAdapter;
//# sourceMappingURL=angular.cjs.map
