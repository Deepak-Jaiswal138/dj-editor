var D=Object.defineProperty;var q=(n,e,t)=>e in n?D(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var g=(n,e,t)=>q(n,typeof e!="symbol"?e+"":e,t);function H(n){const e=S(n);if(!e||e.rangeCount===0)return null;const t=e.getRangeAt(0);return n.contains(t.commonAncestorContainer)?t.cloneRange():null}function F(n,e){if(!e)return;const t=S(n);t&&(t.removeAllRanges(),t.addRange(e))}function S(n){const e=n.getRootNode();return e&&typeof e.getSelection=="function"?e.getSelection():typeof window<"u"?window.getSelection():null}function h(n,e){typeof document>"u"||typeof document.execCommand!="function"||document.execCommand(n,!1,e)}function $(n,e,t){switch(n.focus(),e){case"bold":h("bold");break;case"italic":h("italic");break;case"underline":h("underline");break;case"strikethrough":h("strikeThrough");break;case"subscript":h("subscript");break;case"superscript":h("superscript");break;case"clearFormat":h("removeFormat");break;case"code":{W(n,"code");break}case"heading":{h("formatBlock",`<${t||"p"}>`);break}case"blockquote":h("formatBlock","<blockquote>");break;case"codeBlock":h("formatBlock","<pre>");break;case"fontSize":{if(!t)break;B(n,"fontSize",t);break}case"fontFamily":{if(!t)break;B(n,"fontFamily",t);break}case"textColor":t&&h("foreColor",t);break;case"highlightColor":t&&h("hiliteColor",t);break;case"alignLeft":h("justifyLeft");break;case"alignCenter":h("justifyCenter");break;case"alignRight":h("justifyRight");break;case"alignJustify":h("justifyFull");break;case"bulletList":h("insertUnorderedList");break;case"orderedList":h("insertOrderedList");break;case"taskList":_(n);break;case"indent":h("indent");break;case"outdent":h("outdent");break;case"hr":h("insertHorizontalRule");break;case"link":{t?h("createLink",t):h("unlink");break}case"image":{t&&h("insertImage",t);break}case"table":{const[o,i]=(t||"3x3").split("x"),l=Math.max(1,Math.min(20,parseInt(o,10)||3)),s=Math.max(1,Math.min(12,parseInt(i,10)||3));U(n,l,s);break}case"undo":h("undo");break;case"redo":h("redo");break;default:h(e,t);break}}function W(n,e){const t=S(n);if(!t||t.rangeCount===0)return;const o=t.getRangeAt(0);if(!n.contains(o.commonAncestorContainer))return;const i=w(o.commonAncestorContainer,e,n);if(i){const s=i.parentNode;if(s){for(;i.firstChild;)s.insertBefore(i.firstChild,i);s.removeChild(i)}return}const l=document.createElement(e);if(o.collapsed){l.textContent="​",o.insertNode(l);const s=document.createRange();s.selectNodeContents(l),s.collapse(!1),t.removeAllRanges(),t.addRange(s)}else{const s=o.extractContents();l.appendChild(s),o.insertNode(l);const d=document.createRange();d.selectNodeContents(l),t.removeAllRanges(),t.addRange(d)}}function B(n,e,t){const o=S(n);if(!o||o.rangeCount===0)return;const i=o.getRangeAt(0);if(!n.contains(i.commonAncestorContainer))return;if(i.collapsed){const x=document.createElement("span");x.style[e]=t,x.textContent="​",i.insertNode(x);const u=document.createRange();u.selectNodeContents(x),u.collapse(!1),o.removeAllRanges(),o.addRange(u);return}const l=document.createElement("span");l.style[e]=t;const s=i.extractContents();l.appendChild(s),i.insertNode(l);const d=document.createRange();d.selectNodeContents(l),o.removeAllRanges(),o.addRange(d)}function _(n){h("insertHTML",'<ul data-task-list="true"><li><input type="checkbox" /> <span>Task item</span></li></ul><p><br></p>'),n.focus()}function U(n,e,t){let o="<table><thead><tr>";for(let i=0;i<t;i++)o+=`<th>Header ${i+1}</th>`;o+="</tr></thead><tbody>";for(let i=1;i<e;i++){o+="<tr>";for(let l=0;l<t;l++)o+="<td>Cell</td>";o+="</tr>"}o+="</tbody></table><p><br></p>",h("insertHTML",o)}function w(n,e,t){const o=e.toLowerCase();let i=n;for(;i&&i!==t;){if(i.nodeType===Node.ELEMENT_NODE&&i.tagName.toLowerCase()===o)return i;i=i.parentNode}return null}function j(n){try{return typeof document<"u"&&typeof document.queryCommandState=="function"?document.queryCommandState(n):!1}catch{return!1}}function V(n){const e=S(n),t=e&&e.rangeCount>0?e.getRangeAt(0).commonAncestorContainer:null,o=t?n.contains(t):!1;let i="p",l="",s="",d=!1,x=!1,u=!1,C="left";if(o&&t){for(const y of["h1","h2","h3","h4"])if(w(t,y,n)){i=y;break}d=!!w(t,"code",n),x=!!w(t,"blockquote",n),u=!!w(t,"a",n);const E=t.nodeType===Node.ELEMENT_NODE?t:t.parentElement;if(E&&typeof window<"u"){const y=window.getComputedStyle(E);l=E.style.fontSize||y.fontSize||"",s=E.style.fontFamily||"";const v=y.textAlign;(v==="center"||v==="right"||v==="justify")&&(C=v)}}return{bold:o&&j("bold"),italic:o&&j("italic"),underline:o&&j("underline"),strikethrough:o&&j("strikeThrough"),code:d,subscript:o&&j("subscript"),superscript:o&&j("superscript"),bulletList:o&&j("insertUnorderedList"),orderedList:o&&j("insertOrderedList"),blockquote:x,heading:i,fontSize:l,fontFamily:s,align:C,link:u}}const J=new Set(["script","style","iframe","object","embed","form","input","textarea","button","select","meta","link","base"]),K=/^(https?:|mailto:|tel:|data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,|\/|#)/i;function R(n){if(!n)return"";if(typeof DOMParser>"u")return n.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi,"");const t=new DOMParser().parseFromString(n,"text/html");return I(t.body),t.body.innerHTML}function I(n){const e=Array.from(n.children);for(const t of e){const o=t.tagName.toLowerCase();if(J.has(o)){t.remove();continue}for(const i of Array.from(t.attributes)){const l=i.name.toLowerCase(),s=i.value.trim();if(l.startsWith("on")){t.removeAttribute(i.name);continue}(l==="href"||l==="src")&&s&&!K.test(s)&&t.removeAttribute(i.name)}I(t)}}function Z(n){if(!n)return"";const e=n.replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi,"</$1> ");return typeof DOMParser>"u"?e.replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim():(new DOMParser().parseFromString(e,"text/html").body.textContent||"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim()}function A(n){const e=n.trim();return e?e.split(/\s+/).length:0}function z(n){return n.replace(/\n/g,"").length}const G=`
:host {
  display: block;
  width: 100%;
}

.dj-editor {
  --dj-accent: #2563eb;
  --dj-accent-soft: rgba(37, 99, 235, 0.12);
  --dj-bg: #ffffff;
  --dj-text: #111827;
  --dj-muted: #6b7280;
  --dj-toolbar-bg: #f9fafb;
  --dj-toolbar-hover: #e5e7eb;
  --dj-border: #e5e7eb;
  --dj-radius: 10px;
  --dj-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
  --dj-font-size: 16px;
  --dj-height: 280px;
  --dj-min-height: 140px;
  --dj-max-height: none;
  --dj-placeholder: #9ca3af;
  --dj-code-bg: #f3f4f6;
  --dj-blockquote-border: #d1d5db;

  display: flex;
  flex-direction: column;
  width: 100%;
  background: var(--dj-bg);
  color: var(--dj-text);
  border: 1px solid var(--dj-border);
  border-radius: var(--dj-radius);
  font-family: var(--dj-font-family);
  box-sizing: border-box;
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.dj-editor:focus-within {
  border-color: var(--dj-accent);
  box-shadow: 0 0 0 3px var(--dj-accent-soft);
}

.dj-editor[data-theme="dark"] {
  --dj-accent: #60a5fa;
  --dj-accent-soft: rgba(96, 165, 250, 0.16);
  --dj-bg: #111827;
  --dj-text: #f3f4f6;
  --dj-muted: #9ca3af;
  --dj-toolbar-bg: #1f2937;
  --dj-toolbar-hover: #374151;
  --dj-border: #374151;
  --dj-placeholder: #6b7280;
  --dj-code-bg: #1f2937;
  --dj-blockquote-border: #4b5563;
}

@media (prefers-color-scheme: dark) {
  .dj-editor[data-theme="auto"] {
    --dj-accent: #60a5fa;
    --dj-accent-soft: rgba(96, 165, 250, 0.16);
    --dj-bg: #111827;
    --dj-text: #f3f4f6;
    --dj-muted: #9ca3af;
    --dj-toolbar-bg: #1f2937;
    --dj-toolbar-hover: #374151;
    --dj-border: #374151;
    --dj-placeholder: #6b7280;
    --dj-code-bg: #1f2937;
    --dj-blockquote-border: #4b5563;
  }
}

.dj-editor.dj-disabled {
  opacity: 0.6;
  pointer-events: none;
}

.dj-editor.dj-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 99999;
  border-radius: 0;
  height: 100vh !important;
  max-height: 100vh !important;
}

.dj-editor.dj-fullscreen .dj-content-wrap {
  flex: 1 1 auto;
  height: auto !important;
  max-height: none !important;
}

/* Toolbar */
.dj-toolbar {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  background: var(--dj-toolbar-bg);
  border-bottom: 1px solid var(--dj-border);
  flex-wrap: wrap;
  user-select: none;
  z-index: 5;
}

.dj-toolbar.dj-toolbar-bottom {
  order: 3;
  border-bottom: none;
  border-top: 1px solid var(--dj-border);
}

.dj-toolbar.dj-toolbar-sticky {
  position: sticky;
  top: 0;
}

.dj-toolbar.dj-toolbar-nowrap {
  flex-wrap: nowrap;
  overflow-x: auto;
}

.dj-toolbar-sep {
  width: 1px;
  height: 20px;
  background: var(--dj-border);
  margin: 0 4px;
  flex-shrink: 0;
}

.dj-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 30px;
  height: 30px;
  padding: 0 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dj-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
  flex-shrink: 0;
}

.dj-btn:hover:not(:disabled) {
  background: var(--dj-toolbar-hover);
}

.dj-btn.dj-active {
  background: var(--dj-accent-soft);
  color: var(--dj-accent);
}

.dj-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dj-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--dj-border);
  border-radius: 6px;
  background: var(--dj-bg);
  color: var(--dj-text);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  outline: none;
  flex-shrink: 0;
}

.dj-select:focus {
  border-color: var(--dj-accent);
}

.dj-color-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.dj-color-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  border: none;
  padding: 0;
}

/* Content Area */
.dj-content-wrap {
  position: relative;
  order: 2;
  height: var(--dj-height);
  min-height: var(--dj-min-height);
  max-height: var(--dj-max-height);
  overflow-y: auto;
  background: var(--dj-bg);
  display: flex;
  flex-direction: column;
}

.dj-content-wrap.dj-resizable {
  resize: vertical;
}

.dj-content {
  flex: 1 1 auto;
  padding: 14px 16px;
  outline: none;
  font-size: var(--dj-font-size);
  font-family: var(--dj-font-family);
  line-height: 1.6;
  color: var(--dj-text);
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.dj-content[data-empty="true"]::before {
  content: attr(data-placeholder);
  color: var(--dj-placeholder);
  pointer-events: none;
  position: absolute;
  left: 16px;
  top: 14px;
}

.dj-content p {
  margin: 0 0 0.65em 0;
}
.dj-content p:last-child {
  margin-bottom: 0;
}

.dj-content h1, .dj-content h2, .dj-content h3, .dj-content h4 {
  margin: 0.7em 0 0.35em 0;
  font-weight: 600;
  line-height: 1.3;
}
.dj-content h1 { font-size: 1.85em; }
.dj-content h2 { font-size: 1.5em; }
.dj-content h3 { font-size: 1.25em; }
.dj-content h4 { font-size: 1.1em; }

.dj-content blockquote {
  margin: 0.75em 0;
  padding: 4px 14px;
  border-left: 3px solid var(--dj-blockquote-border);
  color: var(--dj-muted);
}

.dj-content pre {
  margin: 0.75em 0;
  padding: 10px 12px;
  background: var(--dj-code-bg);
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
  overflow-x: auto;
}

.dj-content code {
  padding: 2px 5px;
  background: var(--dj-code-bg);
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
}

.dj-content pre code {
  padding: 0;
  background: transparent;
}

.dj-content a {
  color: var(--dj-accent);
  text-decoration: underline;
}

.dj-content ul, .dj-content ol {
  margin: 0.5em 0;
  padding-left: 1.5em;
}

.dj-content ul[data-task-list="true"] {
  list-style: none;
  padding-left: 0.4em;
}

.dj-content ul[data-task-list="true"] li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.dj-content img {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
}

.dj-content hr {
  border: none;
  border-top: 1px solid var(--dj-border);
  margin: 1em 0;
}

.dj-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 0.75em 0;
}

.dj-content th, .dj-content td {
  border: 1px solid var(--dj-border);
  padding: 6px 10px;
  text-align: left;
  min-width: 60px;
}

.dj-content th {
  background: var(--dj-toolbar-bg);
  font-weight: 600;
}

/* Source HTML textarea */
.dj-source {
  width: 100%;
  height: 100%;
  min-height: inherit;
  flex: 1 1 auto;
  padding: 12px 14px;
  border: none;
  outline: none;
  resize: none;
  background: var(--dj-bg);
  color: var(--dj-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  line-height: 1.5;
  box-sizing: border-box;
}

/* Footer */
.dj-footer {
  order: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  font-size: 12px;
  color: var(--dj-muted);
  background: var(--dj-toolbar-bg);
  border-top: 1px solid var(--dj-border);
}

.dj-footer-limit-warn {
  color: #ef4444;
  font-weight: 600;
}

/* Inline popover for link/image/table */
.dj-popover {
  position: relative;
  order: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  background: var(--dj-toolbar-bg);
  border-bottom: 1px solid var(--dj-border);
  flex-wrap: wrap;
}

.dj-popover input {
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--dj-border);
  border-radius: 6px;
  background: var(--dj-bg);
  color: var(--dj-text);
  font-size: 13px;
  outline: none;
  min-width: 180px;
}

.dj-popover input:focus {
  border-color: var(--dj-accent);
}

.dj-popover-btn {
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: 6px;
  background: var(--dj-accent);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.dj-popover-btn.dj-secondary {
  background: var(--dj-toolbar-hover);
  color: var(--dj-text);
}
`,O=new WeakSet;function Q(n){if(O.has(n))return;const t=("createElement"in n?n:n.ownerDocument||document).createElement("style");t.setAttribute("data-dj-editor-styles","true"),t.textContent=G,"head"in n&&n.head?n.head.appendChild(t):n.appendChild(t),O.add(n)}const c=n=>`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`,P={bold:c('<path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>'),italic:c('<line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/>'),underline:c('<path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3"/><line x1="4" y1="21" x2="20" y2="21"/>'),strikethrough:c('<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/>'),code:c('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'),subscript:c('<path d="m4 5 8 8"/><path d="m12 5-8 8"/><path d="M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"/>'),superscript:c('<path d="m4 19 8-8"/><path d="m12 19-8-8"/><path d="M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06"/>'),clearFormat:c('<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>'),alignLeft:c('<line x1="21" y1="6" x2="3" y2="6"/><line x1="15" y1="12" x2="3" y2="12"/><line x1="17" y1="18" x2="3" y2="18"/>'),alignCenter:c('<line x1="21" y1="6" x2="3" y2="6"/><line x1="17" y1="12" x2="7" y2="12"/><line x1="19" y1="18" x2="5" y2="18"/>'),alignRight:c('<line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="9" y2="12"/><line x1="21" y1="18" x2="7" y2="18"/>'),alignJustify:c('<line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="3" y2="12"/><line x1="21" y1="18" x2="3" y2="18"/>'),bulletList:c('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),orderedList:c('<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>'),taskList:c('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'),indent:c('<polyline points="3 8 7 12 3 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>'),outdent:c('<polyline points="7 8 3 12 7 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>'),blockquote:c('<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>'),codeBlock:c('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m10 9-3 3 3 3"/><path d="m14 9 3 3-3 3"/>'),link:c('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),image:c('<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),table:c('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>'),hr:c('<line x1="3" y1="12" x2="21" y2="12"/>'),undo:c('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>'),redo:c('<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>'),source:c('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>'),fullscreen:c('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'),textColor:c('<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8 12h8"/>'),highlightColor:c('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>')},k={minimal:["bold","italic","underline","|","bulletList","orderedList","|","link","clearFormat"],standard:["undo","redo","|","heading","fontSize","|","bold","italic","underline","strikethrough","code","|","textColor","highlightColor","|","alignLeft","alignCenter","alignRight","|","bulletList","orderedList","blockquote","|","link","image","clearFormat"],full:["undo","redo","|","heading","fontSize","fontFamily","|","bold","italic","underline","strikethrough","code","subscript","superscript","clearFormat","|","textColor","highlightColor","|","alignLeft","alignCenter","alignRight","alignJustify","|","bulletList","orderedList","taskList","indent","outdent","|","blockquote","codeBlock","link","image","table","hr","|","source","fullscreen"]},X=[{label:"12px",value:"12px"},{label:"14px",value:"14px"},{label:"16px",value:"16px"},{label:"18px",value:"18px"},{label:"20px",value:"20px"},{label:"24px",value:"24px"},{label:"28px",value:"28px"},{label:"32px",value:"32px"}],Y=[{label:"Default",value:"inherit"},{label:"Sans Serif",value:"Inter, system-ui, -apple-system, sans-serif"},{label:"Serif",value:'Georgia, "Times New Roman", serif'},{label:"Monospace",value:"ui-monospace, SFMono-Regular, Menlo, monospace"}],L={bold:"Bold (Ctrl+B)",italic:"Italic (Ctrl+I)",underline:"Underline (Ctrl+U)",strikethrough:"Strikethrough",code:"Inline Code",subscript:"Subscript",superscript:"Superscript",clearFormat:"Clear Formatting",alignLeft:"Align Left",alignCenter:"Align Center",alignRight:"Align Right",alignJustify:"Justify",bulletList:"Bullet List",orderedList:"Numbered List",taskList:"Task List",indent:"Increase Indent",outdent:"Decrease Indent",blockquote:"Blockquote",codeBlock:"Code Block",link:"Insert Link",image:"Insert Image",table:"Insert Table",hr:"Horizontal Rule",undo:"Undo (Ctrl+Z)",redo:"Redo (Ctrl+Shift+Z)",source:"Toggle HTML Source",fullscreen:"Toggle Fullscreen",textColor:"Text Color",highlightColor:"Highlight Color"};function ee(n){if(!n)return{items:k.standard,position:"top",sticky:!1,wrap:!0};if(typeof n=="string")return{items:k[n]||k.standard,position:"top",sticky:!1,wrap:!0};if(Array.isArray(n))return{items:n,position:"top",sticky:!1,wrap:!0};const e=n;return{items:Array.isArray(e.items)?e.items:k[e.items]||k.standard,position:e.position||"top",sticky:!!e.sticky,wrap:e.wrap!==!1}}function te(n){const{doc:e,config:t,editor:o,onCommand:i,onOpenPopover:l,onToggleSource:s,onToggleFullscreen:d}=n,x=ee(t.toolbar),u=e.createElement("div");u.className="dj-toolbar",u.setAttribute("role","toolbar"),u.setAttribute("aria-label","Rich text formatting"),x.position==="bottom"&&u.classList.add("dj-toolbar-bottom"),x.sticky&&u.classList.add("dj-toolbar-sticky"),x.wrap||u.classList.add("dj-toolbar-nowrap"),x.position==="none"&&(u.style.display="none");const C=new Map,E=[];let y=null,v=null,T=null;for(const a of x.items){if(a==="|"){const r=e.createElement("span");r.className="dj-toolbar-sep",r.setAttribute("aria-hidden","true"),u.appendChild(r);continue}if(typeof a=="object"){const r=e.createElement("button");r.type="button",r.className="dj-btn",r.title=a.title||a.label,r.setAttribute("aria-label",a.title||a.label),r.innerHTML=a.icon?`${a.icon}<span>${a.label}</span>`:a.label,r.addEventListener("mousedown",b=>b.preventDefault()),r.addEventListener("click",()=>a.onClick(o)),u.appendChild(r),E.push({btn:r,spec:a});continue}if(a==="heading"){const r=e.createElement("select");r.className="dj-select",r.title="Text Style",r.setAttribute("aria-label","Text Style");const b=[{label:"Paragraph",value:"p"},{label:"Heading 1",value:"h1"},{label:"Heading 2",value:"h2"},{label:"Heading 3",value:"h3"},{label:"Heading 4",value:"h4"}];for(const p of b){const f=e.createElement("option");f.value=p.value,f.textContent=p.label,r.appendChild(f)}r.addEventListener("change",()=>i("heading",r.value)),u.appendChild(r),y=r;continue}if(a==="fontSize"){const r=e.createElement("select");r.className="dj-select",r.title="Font Size",r.setAttribute("aria-label","Font Size");const p=(t.fontSizeOptions||X).map(f=>typeof f=="string"?{label:f,value:f}:f);for(const f of p){const M=e.createElement("option");M.value=f.value,M.textContent=f.label,t.fontSize&&f.value===t.fontSize&&(M.selected=!0),r.appendChild(M)}r.addEventListener("change",()=>i("fontSize",r.value)),u.appendChild(r),v=r;continue}if(a==="fontFamily"){const r=e.createElement("select");r.className="dj-select",r.title="Font Family",r.setAttribute("aria-label","Font Family");const b=t.fontFamilyOptions||Y;for(const p of b){const f=e.createElement("option");f.value=p.value,f.textContent=p.label,t.fontFamily&&p.value===t.fontFamily&&(f.selected=!0),r.appendChild(f)}r.addEventListener("change",()=>i("fontFamily",r.value)),u.appendChild(r),T=r;continue}if(a==="textColor"||a==="highlightColor"){const r=e.createElement("div");r.className="dj-color-wrap";const b=e.createElement("button");b.type="button",b.className="dj-btn",b.title=L[a],b.setAttribute("aria-label",L[a]),b.innerHTML=P[a]||a;const p=e.createElement("input");p.type="color",p.className="dj-color-input",p.value=a==="textColor"?"#111827":"#fef08a",p.title=L[a],p.addEventListener("input",()=>i(a,p.value)),r.appendChild(b),r.appendChild(p),u.appendChild(r);continue}const m=e.createElement("button");m.type="button",m.className="dj-btn",m.title=L[a]||a,m.setAttribute("aria-label",L[a]||a),m.innerHTML=P[a]||a,m.addEventListener("mousedown",r=>r.preventDefault()),a==="link"||a==="image"||a==="table"?m.addEventListener("click",()=>l(a)):a==="source"?m.addEventListener("click",()=>s()):a==="fullscreen"?m.addEventListener("click",()=>d()):m.addEventListener("click",()=>i(a)),u.appendChild(m),C.set(a,m)}return{element:u,updateActiveState(a,m){const r=(b,p)=>{const f=C.get(b);f&&f.classList.toggle("dj-active",p)};r("bold",a.bold),r("italic",a.italic),r("underline",a.underline),r("strikethrough",a.strikethrough),r("code",a.code),r("subscript",a.subscript),r("superscript",a.superscript),r("bulletList",a.bulletList),r("orderedList",a.orderedList),r("blockquote",a.blockquote),r("link",a.link),r("alignLeft",a.align==="left"),r("alignCenter",a.align==="center"),r("alignRight",a.align==="right"),r("alignJustify",a.align==="justify"),r("source",m.sourceMode),r("fullscreen",m.fullscreen),y&&(y.value=a.heading||"p"),v&&a.fontSize&&Array.from(v.options).find(p=>p.value===a.fontSize)&&(v.value=a.fontSize),T&&a.fontFamily&&Array.from(T.options).find(p=>p.value===a.fontFamily)&&(T.value=a.fontFamily);for(const{btn:b,spec:p}of E)p.isActive&&b.classList.toggle("dj-active",p.isActive(o))}}}function N(n,e){return n==null?e:typeof n=="number"?`${n}px`:n}class ne{constructor(e,t={}){g(this,"host");g(this,"doc");g(this,"config");g(this,"rootEl");g(this,"toolbarCtrl");g(this,"contentWrapEl");g(this,"editableEl");g(this,"sourceEl",null);g(this,"popoverEl",null);g(this,"footerEl",null);g(this,"sourceMode",!1);g(this,"fullscreen",!1);g(this,"savedRange",null);g(this,"destroyed",!1);g(this,"onDocSelectionChange",()=>{this.destroyed||this.sourceMode||this.syncToolbarState()});var i,l;this.host=e,this.doc=e instanceof ShadowRoot?e.ownerDocument:e.ownerDocument||document,this.config={placeholder:"Start writing...",height:280,minHeight:140,fontSize:"16px",theme:"light",toolbar:"standard",spellCheck:!0,sanitize:!0,showFooter:!0,...t};const o=e instanceof ShadowRoot?e:this.doc;Q(o),this.rootEl=this.doc.createElement("div"),this.rootEl.className="dj-editor",this.contentWrapEl=this.doc.createElement("div"),this.contentWrapEl.className="dj-content-wrap",this.editableEl=this.doc.createElement("div"),this.editableEl.className="dj-content",this.editableEl.setAttribute("role","textbox"),this.editableEl.setAttribute("aria-multiline","true"),this.contentWrapEl.appendChild(this.editableEl),this.rootEl.appendChild(this.contentWrapEl),this.rebuildToolbar(),this.applyAllConfig(),this.config.value?this.setHTML(this.config.value,!1):this.syncEmptyState(),this.bindEditableEvents(),this.host.appendChild(this.rootEl),this.config.autoFocus&&!this.config.readOnly&&!this.config.disabled&&queueMicrotask(()=>this.focus()),(l=(i=this.config).onReady)==null||l.call(i,this)}rebuildToolbar(){this.toolbarCtrl&&this.toolbarCtrl.element.remove(),this.toolbarCtrl=te({doc:this.doc,config:this.config,editor:this,onCommand:(e,t)=>this.execCommand(e,t),onOpenPopover:e=>this.openPopover(e),onToggleSource:()=>this.toggleSourceView(),onToggleFullscreen:()=>this.toggleFullscreen()}),this.rootEl.insertBefore(this.toolbarCtrl.element,this.contentWrapEl)}applyAllConfig(){const e=this.config;this.rootEl.className=`dj-editor${e.className?` ${e.className}`:""}`,e.disabled&&this.rootEl.classList.add("dj-disabled"),this.fullscreen&&this.rootEl.classList.add("dj-fullscreen"),this.rootEl.setAttribute("data-theme",e.theme||"light");const t=this.rootEl.style;t.setProperty("--dj-height",N(e.height,"280px")),t.setProperty("--dj-min-height",N(e.minHeight,"140px")),t.setProperty("--dj-max-height",e.maxHeight!==void 0?N(e.maxHeight,"none"):"none"),t.setProperty("--dj-font-size",e.fontSize||"16px"),e.fontFamily&&t.setProperty("--dj-font-family",e.fontFamily);const o=e.themeTokens;o&&(o.accentColor&&t.setProperty("--dj-accent",o.accentColor),o.backgroundColor&&t.setProperty("--dj-bg",o.backgroundColor),o.textColor&&t.setProperty("--dj-text",o.textColor),o.toolbarBg&&t.setProperty("--dj-toolbar-bg",o.toolbarBg),o.borderColor&&t.setProperty("--dj-border",o.borderColor),o.borderRadius&&t.setProperty("--dj-radius",o.borderRadius),o.fontFamily&&t.setProperty("--dj-font-family",o.fontFamily),o.placeholderColor&&t.setProperty("--dj-placeholder",o.placeholderColor)),this.contentWrapEl.classList.toggle("dj-resizable",!!e.resizable);const i=!e.readOnly&&!e.disabled;this.editableEl.contentEditable=i?"true":"false",this.editableEl.spellcheck=e.spellCheck!==!1,this.editableEl.setAttribute("data-placeholder",e.placeholder||""),this.editableEl.setAttribute("aria-readonly",String(!!e.readOnly)),this.syncFooter()}bindEditableEvents(){this.editableEl.addEventListener("input",()=>{this.enforceMaxLength(),this.syncEmptyState(),this.syncFooter(),this.emitChange()}),this.editableEl.addEventListener("focus",()=>{var e,t;(t=(e=this.config).onFocus)==null||t.call(e),this.syncToolbarState()}),this.editableEl.addEventListener("blur",()=>{var e,t;this.savedRange=H(this.editableEl),(t=(e=this.config).onBlur)==null||t.call(e)}),this.editableEl.addEventListener("keyup",()=>this.syncToolbarState()),this.editableEl.addEventListener("mouseup",()=>this.syncToolbarState()),this.editableEl.addEventListener("keydown",e=>{if(e.key==="Tab"&&(e.preventDefault(),this.execCommand(e.shiftKey?"outdent":"indent")),(e.metaKey||e.ctrlKey)&&!e.altKey){const t=e.key.toLowerCase();t==="b"?(e.preventDefault(),this.execCommand("bold")):t==="i"?(e.preventDefault(),this.execCommand("italic")):t==="u"&&(e.preventDefault(),this.execCommand("underline"))}}),this.doc.addEventListener("selectionchange",this.onDocSelectionChange)}enforceMaxLength(){const e=this.config.maxLength;if(!e||e<=0)return;const t=this.getText();if(t.length>e){const o=t.slice(0,e);this.editableEl.textContent=o,this.placeCaretAtEnd()}}placeCaretAtEnd(){var o;const e=this.doc.createRange();e.selectNodeContents(this.editableEl),e.collapse(!1);const t=(o=this.doc.defaultView)==null?void 0:o.getSelection();t&&(t.removeAllRanges(),t.addRange(e))}syncEmptyState(){const e=(this.editableEl.textContent||"").replace(/\u200B/g,"").trim(),t=!!this.editableEl.querySelector("img, table, hr, pre, ul, ol");this.editableEl.setAttribute("data-empty",e.length===0&&!t?"true":"false")}syncToolbarState(){var t,o;const e=V(this.editableEl);this.toolbarCtrl.updateActiveState(e,{sourceMode:this.sourceMode,fullscreen:this.fullscreen}),(o=(t=this.config).onSelectionChange)==null||o.call(t,e)}syncFooter(){if(!this.config.showFooter){this.footerEl&&(this.footerEl.remove(),this.footerEl=null);return}this.footerEl||(this.footerEl=this.doc.createElement("div"),this.footerEl.className="dj-footer",this.rootEl.appendChild(this.footerEl));const e=this.getText(),t=A(e),o=z(e),i=this.config.maxLength,l=`${t} ${t===1?"word":"words"} · ${o} ${o===1?"char":"chars"}`,s=i?`${o} / ${i}`:this.config.readOnly?"Read-only":"",d=!!(i&&o>=i*.9);this.footerEl.innerHTML=`<span>${l}</span><span class="${d?"dj-footer-limit-warn":""}">${s}</span>`}emitChange(){if(!this.config.onChange)return;const e=this.getHTML(),t=this.getText(),o={text:t,wordCount:A(t),charCount:z(t)};this.config.onChange(e,o)}openPopover(e){this.closePopover(),this.savedRange=H(this.editableEl);const t=this.doc.createElement("div");if(t.className="dj-popover",e==="link"||e==="image"){const o=this.doc.createElement("input");o.type="url",o.placeholder=e==="link"?"https://example.com":"https://example.com/image.png";const i=this.doc.createElement("button");i.type="button",i.className="dj-popover-btn",i.textContent=e==="link"?"Apply Link":"Insert Image";const l=()=>{const d=o.value.trim();F(this.editableEl,this.savedRange),d&&this.execCommand(e,d),this.closePopover()};if(i.addEventListener("click",l),o.addEventListener("keydown",d=>{d.key==="Enter"?(d.preventDefault(),l()):d.key==="Escape"&&this.closePopover()}),t.appendChild(o),t.appendChild(i),e==="link"){const d=this.doc.createElement("button");d.type="button",d.className="dj-popover-btn dj-secondary",d.textContent="Remove",d.addEventListener("click",()=>{F(this.editableEl,this.savedRange),this.execCommand("link",""),this.closePopover()}),t.appendChild(d)}const s=this.doc.createElement("button");s.type="button",s.className="dj-popover-btn dj-secondary",s.textContent="Cancel",s.addEventListener("click",()=>this.closePopover()),t.appendChild(s),this.rootEl.insertBefore(t,this.contentWrapEl),this.popoverEl=t,o.focus();return}if(e==="table"){const o=this.doc.createElement("input");o.type="number",o.min="1",o.max="20",o.value="3",o.style.minWidth="70px",o.style.width="70px";const i=this.doc.createElement("input");i.type="number",i.min="1",i.max="12",i.value="3",i.style.minWidth="70px",i.style.width="70px";const l=this.doc.createElement("button");l.type="button",l.className="dj-popover-btn",l.textContent="Insert Table",l.addEventListener("click",()=>{F(this.editableEl,this.savedRange),this.execCommand("table",`${o.value}x${i.value}`),this.closePopover()});const s=this.doc.createElement("button");s.type="button",s.className="dj-popover-btn dj-secondary",s.textContent="Cancel",s.addEventListener("click",()=>this.closePopover());const d=this.doc.createElement("span");d.textContent="Rows × Cols:",d.style.fontSize="12.5px",t.appendChild(d),t.appendChild(o),t.appendChild(i),t.appendChild(l),t.appendChild(s),this.rootEl.insertBefore(t,this.contentWrapEl),this.popoverEl=t,o.focus()}}closePopover(){this.popoverEl&&(this.popoverEl.remove(),this.popoverEl=null)}getHTML(){const e=this.sourceMode&&this.sourceEl?this.sourceEl.value:this.editableEl.innerHTML;return this.config.sanitize!==!1?R(e):e}setHTML(e,t=!0){const o=this.config.sanitize!==!1?R(e):e;this.editableEl.innerHTML=o,this.sourceMode&&this.sourceEl&&(this.sourceEl.value=o),this.syncEmptyState(),this.syncFooter(),t&&this.emitChange()}getText(){return Z(this.getHTML())}insertHTML(e){if(this.config.readOnly||this.config.disabled)return;const t=this.config.sanitize!==!1?R(e):e;this.editableEl.focus(),typeof document<"u"&&typeof document.execCommand=="function"?document.execCommand("insertHTML",!1,t):this.editableEl.innerHTML+=t,this.syncEmptyState(),this.syncFooter(),this.emitChange()}insertText(e){this.config.readOnly||this.config.disabled||(this.editableEl.focus(),typeof document<"u"&&typeof document.execCommand=="function"?document.execCommand("insertText",!1,e):this.editableEl.textContent=(this.editableEl.textContent||"")+e,this.syncEmptyState(),this.syncFooter(),this.emitChange())}clear(){this.setHTML("",!0)}focus(){this.sourceMode&&this.sourceEl?this.sourceEl.focus():this.editableEl.focus()}blur(){this.sourceMode&&this.sourceEl?this.sourceEl.blur():this.editableEl.blur()}isEmpty(){return this.editableEl.getAttribute("data-empty")==="true"}getWordCount(){return A(this.getText())}getCharCount(){return z(this.getText())}getConfig(){return{...this.config}}updateConfig(e){const t=e.toolbar!==void 0||e.fontSizeOptions!==void 0||e.fontFamilyOptions!==void 0||e.fontSize!==void 0||e.fontFamily!==void 0;this.config={...this.config,...e},e.value!==void 0&&this.setHTML(e.value,!1),t&&this.rebuildToolbar(),this.applyAllConfig(),this.syncToolbarState()}setHeight(e){this.updateConfig({height:e})}setFontSize(e){this.updateConfig({fontSize:e})}setFontFamily(e){this.updateConfig({fontFamily:e})}setToolbar(e){this.updateConfig({toolbar:e})}setTheme(e,t){this.updateConfig({theme:e,...t?{themeTokens:t}:{}})}setReadOnly(e){this.updateConfig({readOnly:e})}setDisabled(e){this.updateConfig({disabled:e})}execCommand(e,t){this.config.readOnly||this.config.disabled||this.sourceMode||($(this.editableEl,e,t),this.syncEmptyState(),this.syncFooter(),this.syncToolbarState(),this.emitChange())}toggleSourceView(e){const t=e!==void 0?e:!this.sourceMode;t!==this.sourceMode&&(this.sourceMode=t,this.sourceMode?(this.sourceEl=this.doc.createElement("textarea"),this.sourceEl.className="dj-source",this.sourceEl.value=this.editableEl.innerHTML,this.sourceEl.readOnly=!!this.config.readOnly,this.sourceEl.addEventListener("input",()=>{this.emitChange()}),this.editableEl.style.display="none",this.contentWrapEl.appendChild(this.sourceEl)):this.sourceEl&&(this.setHTML(this.sourceEl.value,!0),this.sourceEl.remove(),this.sourceEl=null,this.editableEl.style.display=""),this.syncToolbarState())}toggleFullscreen(e){this.fullscreen=e!==void 0?e:!this.fullscreen,this.rootEl.classList.toggle("dj-fullscreen",this.fullscreen),this.syncToolbarState()}destroy(){this.destroyed||(this.destroyed=!0,this.doc.removeEventListener("selectionchange",this.onDocSelectionChange),this.closePopover(),this.rootEl.remove())}}export{ne as D};
