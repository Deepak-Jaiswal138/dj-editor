import{D as d}from"./editor-BKn1VX5s.js";const u={title:"DJEditor/Toolbar Presets"},t={render:()=>{const e=document.createElement("div");return new d(e,{toolbar:"minimal",height:180,value:"<p>Minimal toolbar for comments and quick notes.</p>"}),e}},n={render:()=>{const e=document.createElement("div");return new d(e,{height:260,toolbar:["undo","redo","|","heading","fontSize","fontFamily","|","bold","italic","underline","|","bulletList","orderedList","table","|",{id:"insert-date",label:"Insert Date",title:"Insert today’s date",onClick:c=>{c.insertText(new Date().toLocaleDateString())}}],value:"<p>Click <strong>Insert Date</strong> in the toolbar to test a custom toolbar button.</p>"}),e}};var o,r,a;t.parameters={...t.parameters,docs:{...(o=t.parameters)==null?void 0:o.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement('div');
    new DJEditor(el, {
      toolbar: 'minimal',
      height: 180,
      value: '<p>Minimal toolbar for comments and quick notes.</p>'
    });
    return el;
  }
}`,...(a=(r=t.parameters)==null?void 0:r.docs)==null?void 0:a.source}}};var i,l,s;n.parameters={...n.parameters,docs:{...(i=n.parameters)==null?void 0:i.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement('div');
    new DJEditor(el, {
      height: 260,
      toolbar: ['undo', 'redo', '|', 'heading', 'fontSize', 'fontFamily', '|', 'bold', 'italic', 'underline', '|', 'bulletList', 'orderedList', 'table', '|', {
        id: 'insert-date',
        label: 'Insert Date',
        title: 'Insert today’s date',
        onClick: editor => {
          editor.insertText(new Date().toLocaleDateString());
        }
      }],
      value: '<p>Click <strong>Insert Date</strong> in the toolbar to test a custom toolbar button.</p>'
    });
    return el;
  }
}`,...(s=(l=n.parameters)==null?void 0:l.docs)==null?void 0:s.source}}};const b=["Minimal","FullWithCustomButton"];export{n as FullWithCustomButton,t as Minimal,b as __namedExportsOrder,u as default};
