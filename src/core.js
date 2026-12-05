'use strict';
/* ============================================================
   120426 Rack V2 細節 3D 模型：核心
   單位 mm。世界座標：x 向右（從箱子正面看）、y 向上（0 在地面）、z 朝正面觀者（箱體中心 z=0）。
   機櫃工具的座標是 z=0 在箱體最前、往後遞增；換算為 worldZ = extD/2 − toolZ。
   燈光、色調映射、背景與地面格線照工具（SKB 機櫃裝機模擬器 src/app.html 第 509–531 行）。
   ============================================================ */
const T3 = THREE;
const U = 44.45, PANEL_W = 482.6;
function lin(hex){ return new T3.Color(hex).convertSRGBToLinear(); }

/* 觸控裝置（手機、平板）記憶體上限低：iPhone Safari 的畫布總量約幾百 MB，原本 102 張貼圖畫布合計 6720 萬像素（約 256 MB）會超量，分頁開不起來。
   觸控裝置貼圖密度減半、單邊上限 4096 px、陰影圖 2048，貼圖上傳 GPU 後把畫布縮成 1×1 釋放。桌機不變。 */
const LOWMEM = matchMedia('(pointer:coarse)').matches;
const TEX_Q = LOWMEM ? 0.5 : 1, TEX_MAX = LOWMEM ? 4096 : 8000;

const cv = document.getElementById('cv');
const renderer = new T3.WebGLRenderer({canvas:cv, antialias:true, preserveDrawingBuffer:true});
renderer.outputEncoding = T3.sRGBEncoding;
renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
const MAXANISO = renderer.capabilities.getMaxAnisotropy();
const scene = new T3.Scene();
scene.background = lin('#e2e6ea');
const camera = new T3.PerspectiveCamera(32, 1, 5, 60000);
scene.add(new T3.HemisphereLight(lin('#fffef2'), lin('#8a918c'), 0.6));
const sun = new T3.DirectionalLight(lin('#fff7df'), 1.15);
sun.castShadow = true; sun.shadow.mapSize.set(LOWMEM ? 2048 : 4096, LOWMEM ? 2048 : 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 1.2;
scene.add(sun); scene.add(sun.target);
const fill = new T3.DirectionalLight(lin('#e9f2f2'), 0.3); scene.add(fill);
/* 工具只有主光與冷補光；箱內很暗，另加一盞弱的背面補光，讓後裝面板看得到字 */
const back = new T3.DirectionalLight(lin('#f4f1ea'), 0.35); scene.add(back);
/* 金屬件需要環境反射才不會死黑：用一張程式產生的漸層當環境貼圖 */
(function envMap(){
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#fbfbf8'); g.addColorStop(0.45, '#d9dde0'); g.addColorStop(0.55, '#9ea4a8'); g.addColorStop(1, '#5c6166');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(60, 30, 120, 40); x.fillRect(320, 40, 140, 30);
  const t = new T3.CanvasTexture(c); t.mapping = T3.EquirectangularReflectionMapping; t.encoding = T3.sRGBEncoding;
  const pm = new T3.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(t).texture;
})();

/* ---------- 材質 ---------- */
const MATS = {};
function mat(key, hex, rough, metal, extra){
  const k = key || [hex, rough, metal, JSON.stringify(extra || {})].join('|');
  if (MATS[k]) return MATS[k];
  const m = new T3.MeshStandardMaterial(Object.assign({color:lin(hex), roughness:rough, metalness:metal || 0, envMapIntensity:0.6}, extra || {}));
  if (m.opacity < 1){ m.transparent = true; m.depthWrite = false; }
  return (MATS[k] = m);
}
const M = {
  black:     () => mat('black', '#1b1c1e', 0.55, 0.45),
  blackMat:  () => mat('blackMat', '#202124', 0.8, 0.15),
  blackGl:   () => mat('blackGl', '#0d0e10', 0.25, 0.2),
  chassis:   () => mat('chassis', '#26282b', 0.7, 0.3),
  plastic:   () => mat('plastic', '#141516', 0.6, 0),
  rubber:    () => mat('rubber', '#0f1011', 0.92, 0),
  nickel:    () => mat('nickel', '#c3c7cb', 0.32, 1),
  steel:     () => mat('steel', '#9aa3aa', 0.38, 0.6),
  zinc:      () => mat('zinc', '#aeb3b6', 0.45, 0.85),
  gold:      () => mat('gold', '#d9b25a', 0.28, 1),
  hole:      () => mat('hole', '#050505', 1, 0),
  white:     () => mat('white', '#e9eaea', 0.55, 0),
};
/* 自帶貼圖的材質不快取 */
function texMat(tex, rough, metal, extra){
  return new T3.MeshStandardMaterial(Object.assign({map:tex, roughness:rough, metalness:metal || 0, envMapIntensity:0.6}, extra || {}));
}

/* ---------- 幾何快取與基本件 ---------- */
const GEO = {};
function geoKey(k, f){ return GEO[k] || (GEO[k] = f()); }
function mesh(geo, m, cast){
  const me = new T3.Mesh(geo, m);
  const tr = Array.isArray(m) ? m[0].transparent : m.transparent;
  me.castShadow = cast !== false && !tr; me.receiveShadow = true;
  return me;
}
/* 盒子，(x0,y0,z0) 是最小角 */
function box(parent, x0, y0, z0, dx, dy, dz, m){
  const me = mesh(new T3.BoxGeometry(dx, dy, dz), m);
  me.position.set(x0 + dx/2, y0 + dy/2, z0 + dz/2); parent.add(me); return me;
}
/* 以中心定位的盒子 */
function boxC(parent, cx, cy, cz, dx, dy, dz, m){
  const me = mesh(geoKey('b' + [dx, dy, dz].join(','), () => new T3.BoxGeometry(dx, dy, dz)), m);
  me.position.set(cx, cy, cz); parent.add(me); return me;
}
/* 沿 z 軸的圓柱（面板上的旋鈕、接頭都朝 +z） */
function cylZ(parent, cx, cy, z0, r, len, m, seg, r2){
  const s = seg || 28;
  const g = geoKey('cz' + [r, r2 == null ? r : r2, len, s].join(','), () => { const g = new T3.CylinderGeometry(r2 == null ? r : r2, r, len, s); g.rotateX(Math.PI/2); return g; });
  const me = mesh(g, m); me.position.set(cx, cy, z0 + len/2); parent.add(me); return me;
}
/* 圓角矩形外形 */
function rrShape(w, h, r, cx, cy){
  const s = new T3.Shape(); rrPath(s, w, h, r, cx || 0, cy || 0); return s;
}
function rrPath(p, w, h, r, cx, cy){
  r = Math.max(0.01, Math.min(r, w/2 - 0.01, h/2 - 0.01));
  const x = cx - w/2, y = cy - h/2;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y);
  return p;
}
/* 圓角盒：xy 平面圓角矩形往 +z 擠出，邊緣倒角；(cx,cy) 中心、z0 起點 */
function rbox(parent, cx, cy, z0, w, h, d, r, bevel, m, holes){
  const bv = Math.min(bevel || 0, d/2 - 0.01, w/4, h/4);
  const s = rrShape(w - 2*bv, h - 2*bv, Math.max(0.2, r - bv));
  if (holes) for (const hp of holes) s.holes.push(hp);
  const g = new T3.ExtrudeGeometry(s, {depth:Math.max(0.01, d - 2*bv), bevelEnabled:bv > 0, bevelThickness:bv, bevelSize:bv, bevelSegments:2, curveSegments:6});
  g.translate(0, 0, bv);
  const me = mesh(g, m); me.position.set(cx, cy, z0); parent.add(me); return me;
}
function circlePath(cx, cy, r, seg){
  const p = new T3.Path(); p.absarc(cx, cy, r, 0, Math.PI*2, true); return p;
}
function rrHole(cx, cy, w, h, r){
  const p = new T3.Path(); rrPath(p, w, h, r, cx, cy); return p;
}

/* ---------- 貼圖：以 mm 座標在 canvas 上畫 ---------- */
/* draw(ctx) 時 ctx 已縮放成 1 單位 = 1 mm，原點在左上 */
function canvasTex(wmm, hmm, ppm, draw, opts){
  const o = opts || {};
  const k = Math.min(ppm * TEX_Q, TEX_MAX / wmm, TEX_MAX / hmm);
  const c = document.createElement('canvas');
  c.width = Math.max(4, Math.round(wmm * k)); c.height = Math.max(4, Math.round(hmm * k));
  const x = c.getContext('2d');
  x.scale(c.width / wmm, c.height / hmm);
  draw(x, wmm, hmm);
  const t = new T3.CanvasTexture(c);
  t.encoding = o.linear ? T3.LinearEncoding : T3.sRGBEncoding; t.anisotropy = MAXANISO;
  t.minFilter = T3.LinearMipmapLinearFilter;
  if (LOWMEM) t.onUpdate = () => { c.width = 1; c.height = 1; };
  return t;
}
/* 字：f = 字型名、s = 字高 mm、w = 字重 */
const FONT = {
  din: '"DIN Alternate","DIN Condensed","Helvetica Neue",Arial,sans-serif',
  dinc:'"DIN Condensed","DIN Alternate","Helvetica Neue",Arial,sans-serif',
  hel: '"Helvetica Neue",Helvetica,Arial,sans-serif',
  av:  '"Avenir Next","Avenir","Helvetica Neue",sans-serif',
  fut: 'Futura,"Avenir Next","Helvetica Neue",sans-serif',
  mono:'Menlo,Monaco,monospace',
};
function txt(x, s, px, py, size, opt){
  const o = opt || {};
  x.save();
  x.font = (o.italic ? 'italic ' : '') + (o.weight || 700) + ' ' + size + 'px ' + (o.font || FONT.din);
  x.fillStyle = o.color || '#e8e8e6';
  x.textAlign = o.align || 'center'; x.textBaseline = o.base || 'middle';
  if (o.ls){ try { x.letterSpacing = o.ls + 'px'; } catch(e){} }
  if (o.sx){ x.translate(px, py); x.scale(o.sx, 1); x.fillText(s, 0, 0); }
  else x.fillText(s, px, py);
  x.restore();
}
function rrect(x, cx, cy, w, h, r, fill, stroke, lw){
  x.beginPath(); rrPath(x, w, h, r, cx, cy); x.closePath();
  if (fill){ x.fillStyle = fill; x.fill(); }
  if (stroke){ x.strokeStyle = stroke; x.lineWidth = lw || 0.4; x.stroke(); }
}
function circ(x, cx, cy, r, fill, stroke, lw){
  x.beginPath(); x.arc(cx, cy, r, 0, Math.PI*2);
  if (fill){ x.fillStyle = fill; x.fill(); }
  if (stroke){ x.strokeStyle = stroke; x.lineWidth = lw || 0.4; x.stroke(); }
}
/* 細顆粒紋路：在既有底色上灑雜點，做成噴砂或皮革紋的感覺 */
function grain(x, w, h, amt, seed){
  let s = seed || 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = Math.min(60000, Math.round(w * h * amt));
  for (let i = 0; i < n; i++){
    const v = rnd() < 0.5 ? 255 : 0;
    x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.025 + rnd()*0.035) + ')';
    x.fillRect(rnd()*w, rnd()*h, 0.25 + rnd()*0.35, 0.25 + rnd()*0.35);
  }
}
/* 十字螺絲頭貼圖 */
let screwTexCache = {};
function screwTex(kind){
  if (screwTexCache[kind]) return screwTexCache[kind];
  return (screwTexCache[kind] = canvasTex(10, 10, 24, x => {
    const g = x.createRadialGradient(4, 4, 0.5, 5, 5, 5.2);
    if (kind === 'black' || kind === 'torxBlack'){ g.addColorStop(0, '#5a5d60'); g.addColorStop(1, '#141516'); }
    else { g.addColorStop(0, '#f2f3f4'); g.addColorStop(1, '#8d9296'); }
    x.fillStyle = g; x.fillRect(0, 0, 10, 10);
    x.strokeStyle = kind === 'black' ? '#050505' : '#3c4044'; x.lineWidth = 1.1; x.lineCap = 'round';
    if (kind === 'torx' || kind === 'torxBlack'){   // 六角星槽（DN4816 面板螺絲②；SC16-I 是黑色款①）
      x.fillStyle = kind === 'torxBlack' ? '#060607' : '#2f3336'; x.beginPath();
      for (let k = 0; k < 12; k++){ const a = k * Math.PI / 6 - Math.PI / 2, rr = k % 2 ? 1.45 : 2.55; x.lineTo(5 + Math.cos(a) * rr, 5 + Math.sin(a) * rr); }
      x.closePath(); x.fill();
    } else { x.beginPath(); x.moveTo(2.6, 5); x.lineTo(7.4, 5); x.moveTo(5, 2.6); x.lineTo(5, 7.4); x.stroke(); }
  }));
}
/* 面板上的盤頭螺絲：圓頂朝 +z */
function screw(parent, cx, cy, z0, r, kind){
  const key = 'screw' + r;
  const g = geoKey(key, () => {
    const g = new T3.SphereGeometry(r, 18, 8, 0, Math.PI*2, 0, Math.PI*0.42);
    g.scale(1, 0.55, 1); g.rotateX(Math.PI/2);   // 先壓圓頂軸（y）再轉到 +z；12-05 前誤壓 z，轉完變成垂直壓扁（Gemini 盲核指出）
    /* 球面 UV 換成平面投影，十字才會正 */
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i)/(2*r), 0.5 + p.getY(i)/(2*r));
    return g;
  });
  const mk = 'screwM' + (kind || 'silver');
  const m = MATS[mk] || (MATS[mk] = texMat(screwTex(kind || 'silver'), 0.35, kind === 'black' || kind === 'torxBlack' ? 0.4 : 0.9));
  const me = mesh(g, m, false);
  me.position.set(cx, cy, z0 - r*0.55*Math.cos(Math.PI*0.42)); parent.add(me); return me;
}
/* 旋鈕側面的滾花：直條紋貼圖 */
let knurlTex = null;
function knurl(){
  if (knurlTex) return knurlTex;
  knurlTex = canvasTex(64, 4, 8, x => {
    x.fillStyle = '#1a1b1c'; x.fillRect(0, 0, 64, 4);
    x.fillStyle = '#3a3c3f'; for (let i = 0; i < 64; i += 1.6) x.fillRect(i, 0, 0.6, 4);
  });
  knurlTex.wrapS = T3.RepeatWrapping;
  return knurlTex;
}
