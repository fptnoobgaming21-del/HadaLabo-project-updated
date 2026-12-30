/* Bộ hiển thị nhỏ: đọc <template id="view"> trong index.html và vẽ lại khi dữ liệu đổi.
   {{ ten }}                          chèn giá trị
   <x-if test="ten">...</x-if>        chỉ hiện khi đúng
   <x-each list="ds" as="p">...</x-each>   lặp danh sách (với <option>: data-each, data-as)
   style="..." là kiểu cố định; data-style="color: {{ mau }}" là kiểu đổi theo dữ liệu
   Thường không cần sửa file này. */
class View {
  constructor(props) { this.props = props || {}; this.state = {}; }

  setState(change) {
    const next = typeof change === 'function' ? change(this.state) : change;
    this.state = { ...this.state, ...next };
    if (!this.root || this.queued) return;
    this.queued = true;
    queueMicrotask(() => { this.queued = false; this.draw(); });
  }

  mount(root, template) { this.root = root; this.template = template.content; this.draw(); }

  draw() { View.patch(this.root, View.build(this.template, this.renderVals())); if (window.HL3) HL3.sync(); }

  static get(path, data) { return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data); }

  static fill(text, data) {
    const whole = text.match(/^\{\{\s*([\w.]+)\s*\}\}$/);
    if (whole) return View.get(whole[1], data);
    return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, p) => { const v = View.get(p, data); return v == null ? '' : v; });
  }

  static build(parent, data) {
    const out = [];
    parent.childNodes.forEach((n) => {
      if (n.nodeType === 3) { const v = View.fill(n.nodeValue, data); out.push({ text: v == null ? '' : String(v) }); return; }
      if (n.nodeType !== 1) return;
      const tag = n.localName;
      if (tag === 'x-if') { if (View.get(n.getAttribute('test'), data)) out.push(...View.build(n, data)); return; }
      if (tag === 'x-each') { (View.get(n.getAttribute('list'), data) || []).forEach((x) => out.push(...View.build(n, { ...data, [n.getAttribute('as')]: x }))); return; }
      if (n.dataset.each) { (View.get(n.dataset.each, data) || []).forEach((x) => out.push(View.element(n, tag, { ...data, [n.dataset.as]: x }))); return; }
      out.push(View.element(n, tag, data));
    });
    return out;
  }

  static element(n, tag, data) {
    const attrs = {}, on = {};
    for (const a of n.attributes) {
      if (a.name === 'data-each' || a.name === 'data-as') continue;
      const v = View.fill(a.value, data);
      if (a.name.startsWith('on')) on[a.name.slice(2)] = v; else attrs[a.name] = v;
    }
    if ('data-style' in attrs) { attrs.style = [attrs.style, attrs['data-style']].filter(Boolean).join('; '); delete attrs['data-style']; }
    if (on.change && (tag === 'input' || tag === 'textarea') && !/^(checkbox|radio|file)$/.test(attrs.type || '')) { on.input = on.input || on.change; }
    return { tag, attrs, on, kids: View.build(n, data) };
  }

  static patch(el, nodes) {
    nodes.forEach((v, i) => {
      let d = el.childNodes[i];
      if (v.text !== undefined) {
        if (d && d.nodeType === 3) { if (d.nodeValue !== v.text) d.nodeValue = v.text; } else { const t = document.createTextNode(v.text); if (d) el.replaceChild(t, d); else el.appendChild(t); }
        return;
      }
      if (!d || d.localName !== v.tag) { const e = v.tag === 'svg' || el.namespaceURI === View.SVG ? document.createElementNS(View.SVG, v.tag) : document.createElement(v.tag); if (d) el.replaceChild(e, d); else el.appendChild(e); d = e; }
      View.sync(d, v);
    });
    while (el.childNodes.length > nodes.length) el.lastChild.remove();
  }

  static sync(d, v) {
    const old = d._attrs || {};
    Object.keys(old).forEach((k) => { if (!(k in v.attrs)) d.removeAttribute(k); });
    for (const k in v.attrs) {
      let x = v.attrs[k];
      if (k === 'value') continue;
      if (k === 'checked' || k === 'disabled') { d[k] = !!x; continue; }
      if (x == null) x = '';
      if (old[k] !== x) d.setAttribute(k, x);
    }
    d._attrs = v.attrs;
    d._on = d._on || {};
    for (const k in v.on) { if (!(k in d._on)) d.addEventListener(k, (e) => { const f = d._on[k]; if (typeof f === 'function') f(e); }); }
    Object.keys(d._on).forEach((k) => { if (!(k in v.on)) d._on[k] = null; });
    Object.assign(d._on, v.on);
    View.patch(d, v.kids);
    if ('value' in v.attrs) {
      const x = v.attrs.value == null ? '' : String(v.attrs.value);
      if (d.localName === 'option') d.setAttribute('value', x); else if (d.value !== x) d.value = x;
    }
  }
}
View.SVG = 'http://www.w3.org/2000/svg';
