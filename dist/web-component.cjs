"use strict";
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const djEditor = require("./dj-editor.cjs");
const BaseHTMLElement = typeof HTMLElement !== "undefined" ? HTMLElement : class {
};
class DJEditorElement extends BaseHTMLElement {
  constructor() {
    super();
    __publicField(this, "editor", null);
    __publicField(this, "shadow", null);
    __publicField(this, "_config", {});
    __publicField(this, "_suppressAttrValueSync", false);
    if (typeof this.attachShadow === "function") {
      this.shadow = this.attachShadow({ mode: "open" });
    }
  }
  static get observedAttributes() {
    return [
      "value",
      "placeholder",
      "height",
      "min-height",
      "max-height",
      "font-size",
      "font-family",
      "theme",
      "toolbar",
      "read-only",
      "disabled",
      "resizable",
      "show-footer",
      "max-length"
    ];
  }
  connectedCallback() {
    if (!this.shadow || this.editor) return;
    const initialConfig = this.buildConfigFromAttributes();
    this.editor = new djEditor.DJEditor(this.shadow, {
      ...initialConfig,
      ...this._config,
      onChange: (html, meta) => {
        var _a, _b;
        this._suppressAttrValueSync = true;
        this._config.value = html;
        this._suppressAttrValueSync = false;
        (_b = (_a = this._config).onChange) == null ? void 0 : _b.call(_a, html, meta);
        this.dispatchEvent(
          new CustomEvent("dj-change", {
            detail: { html, ...meta },
            bubbles: true,
            composed: true
          })
        );
      },
      onFocus: () => {
        var _a, _b;
        (_b = (_a = this._config).onFocus) == null ? void 0 : _b.call(_a);
        this.dispatchEvent(new CustomEvent("dj-focus", { bubbles: true, composed: true }));
      },
      onBlur: () => {
        var _a, _b;
        (_b = (_a = this._config).onBlur) == null ? void 0 : _b.call(_a);
        this.dispatchEvent(new CustomEvent("dj-blur", { bubbles: true, composed: true }));
      },
      onReady: (ed) => {
        var _a, _b;
        (_b = (_a = this._config).onReady) == null ? void 0 : _b.call(_a, ed);
        this.dispatchEvent(new CustomEvent("dj-ready", { detail: { editor: ed }, bubbles: true, composed: true }));
      }
    });
  }
  disconnectedCallback() {
    var _a;
    (_a = this.editor) == null ? void 0 : _a.destroy();
    this.editor = null;
  }
  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.editor) return;
    if (name === "value" && this._suppressAttrValueSync) return;
    const patch = this.attributeToConfigPatch(name, newVal);
    if (patch) {
      this.editor.updateConfig(patch);
    }
  }
  buildConfigFromAttributes() {
    const cfg = {};
    for (const attr of DJEditorElement.observedAttributes) {
      if (this.hasAttribute(attr)) {
        Object.assign(cfg, this.attributeToConfigPatch(attr, this.getAttribute(attr)));
      }
    }
    return cfg;
  }
  attributeToConfigPatch(name, val) {
    switch (name) {
      case "value":
        return { value: val ?? "" };
      case "placeholder":
        return { placeholder: val ?? "" };
      case "height":
        return val ? { height: /^\d+$/.test(val) ? Number(val) : val } : null;
      case "min-height":
        return val ? { minHeight: /^\d+$/.test(val) ? Number(val) : val } : null;
      case "max-height":
        return val ? { maxHeight: /^\d+$/.test(val) ? Number(val) : val } : null;
      case "font-size":
        return val ? { fontSize: val } : null;
      case "font-family":
        return val ? { fontFamily: val } : null;
      case "theme":
        return val ? { theme: val } : null;
      case "toolbar": {
        if (!val) return null;
        if (val === "minimal" || val === "standard" || val === "full") {
          return { toolbar: val };
        }
        try {
          return { toolbar: JSON.parse(val) };
        } catch {
          return { toolbar: val.split(",").map((s) => s.trim()) };
        }
      }
      case "read-only":
        return { readOnly: val !== null && val !== "false" };
      case "disabled":
        return { disabled: val !== null && val !== "false" };
      case "resizable":
        return { resizable: val !== null && val !== "false" };
      case "show-footer":
        return { showFooter: val !== "false" };
      case "max-length":
        return val ? { maxLength: Number(val) } : { maxLength: void 0 };
      default:
        return null;
    }
  }
  // ---- JS Property API ----
  get value() {
    return this.editor ? this.editor.getHTML() : this._config.value || "";
  }
  set value(html) {
    this._config.value = html;
    if (this.editor && this.editor.getHTML() !== html) {
      this.editor.setHTML(html, false);
    }
  }
  get config() {
    return this.editor ? this.editor.getConfig() : this._config;
  }
  set config(next) {
    var _a;
    this._config = { ...this._config, ...next };
    (_a = this.editor) == null ? void 0 : _a.updateConfig(next);
  }
  set toolbar(toolbar) {
    var _a;
    this._config.toolbar = toolbar;
    (_a = this.editor) == null ? void 0 : _a.setToolbar(toolbar);
  }
  set themeTokens(tokens) {
    var _a;
    this._config.themeTokens = tokens;
    (_a = this.editor) == null ? void 0 : _a.updateConfig({ themeTokens: tokens });
  }
  getEditor() {
    return this.editor;
  }
  updateConfig(partial) {
    var _a;
    this._config = { ...this._config, ...partial };
    (_a = this.editor) == null ? void 0 : _a.updateConfig(partial);
  }
  getHTML() {
    return this.editor ? this.editor.getHTML() : "";
  }
  setHTML(html, emitChange = true) {
    var _a;
    (_a = this.editor) == null ? void 0 : _a.setHTML(html, emitChange);
  }
  getText() {
    return this.editor ? this.editor.getText() : "";
  }
}
function registerDJEditor(tagName = "dj-editor") {
  if (typeof window === "undefined" || typeof customElements === "undefined") return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, DJEditorElement);
  }
}
registerDJEditor();
exports.DJEditorElement = DJEditorElement;
exports.registerDJEditor = registerDJEditor;
//# sourceMappingURL=web-component.cjs.map
