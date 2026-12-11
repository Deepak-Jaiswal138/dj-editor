import{D as g}from"./editor-BKn1VX5s.js";const b={title:"DJEditor/Dynamic Runtime Config"},s={render:()=>{const l=document.createElement("div");l.style.display="flex",l.style.flexDirection="column",l.style.gap="12px";const r=document.createElement("div");r.style.display="flex",r.style.flexWrap="wrap",r.style.gap="8px",r.style.padding="10px",r.style.background="#f3f4f6",r.style.borderRadius="8px";const i=document.createElement("div"),n=document.createElement("pre");n.style.padding="10px",n.style.background="#111827",n.style.color="#e5e7eb",n.style.borderRadius="8px",n.style.fontSize="12px",n.style.overflowX="auto";const e=new g(i,{value:"<p>Edit me and click the controls above to dynamically update <strong>height</strong>, <strong>font size</strong>, <strong>toolbar</strong>, and <strong>theme</strong> without losing your content!</p>",height:220,fontSize:"16px",toolbar:"standard",onChange:a=>{n.textContent=a}});n.textContent=e.getHTML();const t=(a,m)=>{const o=document.createElement("button");o.type="button",o.textContent=a,o.style.padding="6px 10px",o.style.borderRadius="6px",o.style.border="1px solid #d1d5db",o.style.background="#ffffff",o.style.cursor="pointer",o.addEventListener("click",m),r.appendChild(o)};return t("Height: 160px",()=>e.setHeight(160)),t("Height: 340px",()=>e.setHeight(340)),t("Font: 13px",()=>e.setFontSize("13px")),t("Font: 20px",()=>e.setFontSize("20px")),t("Toolbar: Minimal",()=>e.setToolbar("minimal")),t("Toolbar: Full",()=>e.setToolbar("full")),t("Toolbar: Bottom",()=>e.setToolbar({items:"standard",position:"bottom"})),t("Theme: Dark",()=>e.setTheme("dark")),t("Theme: Light",()=>e.setTheme("light")),t("Toggle ReadOnly",()=>e.setReadOnly(!e.getConfig().readOnly)),l.appendChild(r),l.appendChild(i),l.appendChild(n),l}};var d,p,c;s.parameters={...s.parameters,docs:{...(d=s.parameters)==null?void 0:d.docs,source:{originalSource:`{
  render: () => {
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '12px';
    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.flexWrap = 'wrap';
    controls.style.gap = '8px';
    controls.style.padding = '10px';
    controls.style.background = '#f3f4f6';
    controls.style.borderRadius = '8px';
    const editorHost = document.createElement('div');
    const preview = document.createElement('pre');
    preview.style.padding = '10px';
    preview.style.background = '#111827';
    preview.style.color = '#e5e7eb';
    preview.style.borderRadius = '8px';
    preview.style.fontSize = '12px';
    preview.style.overflowX = 'auto';
    const editor = new DJEditor(editorHost, {
      value: '<p>Edit me and click the controls above to dynamically update <strong>height</strong>, <strong>font size</strong>, <strong>toolbar</strong>, and <strong>theme</strong> without losing your content!</p>',
      height: 220,
      fontSize: '16px',
      toolbar: 'standard',
      onChange: html => {
        preview.textContent = html;
      }
    });
    preview.textContent = editor.getHTML();
    const makeBtn = (label: string, onClick: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.padding = '6px 10px';
      b.style.borderRadius = '6px';
      b.style.border = '1px solid #d1d5db';
      b.style.background = '#ffffff';
      b.style.cursor = 'pointer';
      b.addEventListener('click', onClick);
      controls.appendChild(b);
    };
    makeBtn('Height: 160px', () => editor.setHeight(160));
    makeBtn('Height: 340px', () => editor.setHeight(340));
    makeBtn('Font: 13px', () => editor.setFontSize('13px'));
    makeBtn('Font: 20px', () => editor.setFontSize('20px'));
    makeBtn('Toolbar: Minimal', () => editor.setToolbar('minimal'));
    makeBtn('Toolbar: Full', () => editor.setToolbar('full'));
    makeBtn('Toolbar: Bottom', () => editor.setToolbar({
      items: 'standard',
      position: 'bottom'
    }));
    makeBtn('Theme: Dark', () => editor.setTheme('dark'));
    makeBtn('Theme: Light', () => editor.setTheme('light'));
    makeBtn('Toggle ReadOnly', () => editor.setReadOnly(!editor.getConfig().readOnly));
    wrapper.appendChild(controls);
    wrapper.appendChild(editorHost);
    wrapper.appendChild(preview);
    return wrapper;
  }
}`,...(c=(p=s.parameters)==null?void 0:p.docs)==null?void 0:c.source}}};const x=["LiveControls"];export{s as LiveControls,x as __namedExportsOrder,b as default};
