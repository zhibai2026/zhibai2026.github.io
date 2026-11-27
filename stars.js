(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const sky = document.getElementById('star-sky');
  const starLayer = document.getElementById('drawn-stars');
  const lineLayer = document.getElementById('constellation-lines');
  const status = document.getElementById('star-status');
  const addButton = document.getElementById('add-star');
  const undoButton = document.getElementById('undo-star');
  const resetButton = document.getElementById('reset-stars');
  const toggleButton = document.getElementById('toggle-lines');
  const maxStars = 80;
  let stars = [[160,285],[244,198],[337,234],[417,137],[483,212],[567,286],[488,352]].map(([x,y],i) => ({x,y,size:i % 3 === 0 ? 6 : 4}));
  let connected = true;

  function element(tag, attributes) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    return node;
  }
  // Fixed background dust gives the exported picture the same look as the page.
  for (let i = 0; i < 56; i++) {
    document.getElementById('dust').append(element('circle', {cx: 20 + ((i * 137 + 23) % 760), cy: 35 + ((i * 83 + 11) % 395), r: i % 4 === 0 ? 1.3 : .7}));
  }
  function render() {
    starLayer.replaceChildren();
    lineLayer.replaceChildren();
    if (connected && stars.length > 1) lineLayer.append(element('polyline', {points: stars.map(s => `${s.x},${s.y}`).join(' ')}));
    for (const s of stars) {
      const r = s.size;
      const g = element('g', {});
      g.append(element('circle', {cx:s.x,cy:s.y,r:r*3.2,fill:'#fbe2ad',opacity:.055}));
      g.append(element('circle', {cx:s.x,cy:s.y,r:r*1.9,fill:'#fbe2ad',opacity:.1}));
      g.append(element('path', {d:`M${s.x} ${s.y-r*1.8} L${s.x+r*.38} ${s.y-r*.38} L${s.x+r*1.8} ${s.y} L${s.x+r*.38} ${s.y+r*.38} L${s.x} ${s.y+r*1.8} L${s.x-r*.38} ${s.y+r*.38} L${s.x-r*1.8} ${s.y} L${s.x-r*.38} ${s.y-r*.38} Z`,fill:'#ffe5b5'}));
      g.append(element('circle', {cx:s.x,cy:s.y,r:1.7,fill:'#fff8e8'}));
      starLayer.append(g);
    }
    status.textContent = stars.length ? `已经点亮 ${stars.length} 颗星${stars.length === maxStars ? ' · 天空装满啦' : ''}` : '天空空出来了，添上第一颗星吧';
    undoButton.disabled = resetButton.disabled = stars.length === 0;
    addButton.disabled = stars.length >= maxStars;
    sky.setAttribute('aria-label', `你的星空，目前有 ${stars.length} 颗星`);
    toggleButton.setAttribute('aria-pressed', String(connected));
    toggleButton.textContent = `星座连线：${connected ? '开' : '关'}`;
  }
  function add(x, y) {
    if (stars.length >= maxStars) return;
    stars.push({x:Math.round(Math.max(18,Math.min(782,x))), y:Math.round(Math.max(50,Math.min(430,y))), size:3 + Math.random()*3});
    render();
  }
  sky.addEventListener('click', event => {
    const transform = sky.getScreenCTM();
    if (!transform) return;
    const point = sky.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(transform.inverse());
    add(local.x, local.y);
  });
  addButton.addEventListener('click', () => add(60+Math.random()*680,80+Math.random()*320));
  undoButton.addEventListener('click', () => { stars.pop(); render(); });
  resetButton.addEventListener('click', () => { stars = []; render(); });
  toggleButton.addEventListener('click', () => { connected = !connected; render(); });
  document.getElementById('save-sky').addEventListener('click', () => {
    const copy = sky.cloneNode(true);
    copy.setAttribute('width', '1600');
    copy.setAttribute('height', '1000');
    copy.removeAttribute('id');
    copy.querySelector('desc').textContent = '在知白酱的作品小屋创作的一片星空。';
    const data = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(copy);
    const url = URL.createObjectURL(new Blob([data], {type:'image/svg+xml;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'zhibai-little-sky.svg';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = '星空图片已准备好，请查看浏览器下载';
  });
  render();
})();
