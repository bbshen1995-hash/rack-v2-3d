/* ============================================================
   零件庫：面板上的接頭、旋鈕、按鍵、燈
   每個零件加在「面」(face) 上。face = {g, w, h}，g 的 z=0 是面板外表面、+z 朝外；
   (u, v) 是從面板正前方看的座標，u 從左緣算、v 從上緣算，單位 mm。
   ============================================================ */
function makeFace(parent, w, h, x, y, z, rotY){
  const g = new T3.Group(); g.position.set(x, y, z); if (rotY) g.rotation.y = rotY;
  parent.add(g);
  return {g, w, h, X:u => u - w/2, Y:v => h - v};
}
/* 圓形接頭的凸緣：LatheGeometry 做成帶唇邊的環，朝 +z */
function ringGeo(rIn, rOut, hgt, lip){
  return geoKey('ring' + [rIn, rOut, hgt, lip].join(','), () => {
    const L = lip || 0.4;
    const pts = [new T3.Vector2(rIn, -0.2), new T3.Vector2(rIn, hgt - L), new T3.Vector2(rIn + L, hgt),
                 new T3.Vector2(rOut - L, hgt), new T3.Vector2(rOut, hgt - L), new T3.Vector2(rOut, -0.2)];
    const g = new T3.LatheGeometry(pts, 40); g.rotateX(Math.PI/2); return g;
  });
}
function ring(f, u, v, rIn, rOut, hgt, m){
  const me = mesh(ringGeo(rIn, rOut, hgt), m); me.position.set(f.X(u), f.Y(v), 0); f.g.add(me); return me;
}
/* 圓面：CircleGeometry 加貼圖，略內縮 */
function disc(f, u, v, r, m, z){
  const g = geoKey('disc' + r, () => new T3.CircleGeometry(r, 40));
  const me = mesh(g, m, false); me.position.set(f.X(u), f.Y(v), z || 0); f.g.add(me); return me;
}
/* 平面貼片：w×h 的平面加貼圖 */
function decal(f, u, v, w, h, m, z){
  const g = geoKey('pl' + w + 'x' + h, () => new T3.PlaneGeometry(w, h));
  const me = mesh(g, m, false); me.position.set(f.X(u), f.Y(v), z || 0); f.g.add(me); return me;
}

/* ---------- 接頭正面的貼圖（快取） ---------- */
const FACE = {};
function faceMat(key, r, draw, rough, metal, emissive){
  if (FACE[key]) return FACE[key];
  const t = canvasTex(2*r, 2*r, 40, x => { x.translate(r, r); draw(x); });
  const m = texMat(t, rough == null ? 0.5 : rough, metal || 0);
  if (emissive){ m.emissiveMap = t; m.emissive = new T3.Color(1, 1, 1); }
  return (FACE[key] = m);
}
/* XLR 母座正面：三孔 */
function drawXlrF(x, r){
  circ(x, 0, 0, r, '#151617');
  const g = x.createRadialGradient(0, -r*0.3, 1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
  circ(x, 0, 0, r, g);
  for (const [px, py] of [[-4.45, -2.1], [4.45, -2.1], [0, 4.3]]){ circ(x, px, py, 1.25, '#000'); circ(x, px, py, 1.25, null, '#3a3b3c', 0.25); }
  /* 定位槽 */
  x.fillStyle = '#000'; x.fillRect(-1, -r + 0.6, 2, 1.6);
}
/* combo 正面：XLR 三孔＋中間 6.3 mm 孔 */
function drawCombo(x, r){
  circ(x, 0, 0, r, '#121314');
  circ(x, 0, 0, r - 0.6, null, '#2b2c2e', 0.5);
  for (const [px, py] of [[-5.6, -2.9], [5.6, -2.9], [0, 6.2]]){ circ(x, px, py, 1.15, '#000'); }
  circ(x, 0, 0, 4.4, '#000'); circ(x, 0, 0, 4.4, null, '#4a4b4d', 0.35);
  circ(x, 0, 0, 3.2, '#050505');
  x.fillStyle = '#000'; x.fillRect(-1, -r + 0.8, 2, 1.8);
  txt(x, 'NEUTRIK', 0, r - 1.7, 0.9, {font:FONT.hel, color:'#3c3d3f', weight:700});
}
/* etherCON 正面：方形 RJ45 開口 */
function drawEthercon(x, r){
  circ(x, 0, 0, r, '#141516');
  rrect(x, 0, 0.8, 12.2, 11.2, 0.8, '#050505', '#55585b', 0.5);
  x.fillStyle = '#b88a2a'; for (let i = 0; i < 8; i++) x.fillRect(-4.4 + i*1.25, -4, 0.5, 2.2);
  x.fillStyle = '#0b0b0b'; x.fillRect(-2.5, 5, 5, 1.6);
}
/* XLR 公座：黑色絕緣體＋三針（針另外做幾何） */
function drawXlrM(x, r){
  circ(x, 0, 0, r, '#0e0f10');
  circ(x, 0, 0, r - 0.3, null, '#2a2b2d', 0.4);
  for (const [px, py] of [[-4.45, -2.1], [4.45, -2.1], [0, 4.3]]) circ(x, px, py, 1.5, '#1c1d1e');
  x.fillStyle = '#000'; x.fillRect(-1.3, -r, 2.6, 2.2);
  txt(x, '1', 5.6, 1.3, 1.1, {font:FONT.hel, color:'#3a3b3d'}); txt(x, '2', -5.6, 1.3, 1.1, {font:FONT.hel, color:'#3a3b3d'}); txt(x, '3', 2.4, 6.3, 1.1, {font:FONT.hel, color:'#3a3b3d'});
}
/* PUSH 鎖扣片（金屬彈片） */
function pushTab(f, u, v, metal){
  const m = metal ? M.nickel() : mat('pushBlk', '#2a2b2d', 0.45, 0.3);
  rbox(f.g, f.X(u), f.Y(v), 0, 7.4, 4.2, 1.6, 1.4, 0.3, m);
  if (!FACE.pushTxt) FACE.pushTxt = texMat(canvasTex(7.4, 4.2, 40, x => {
    x.fillStyle = 'rgba(0,0,0,0)'; txt(x, 'PUSH', 3.7, 2.2, 2.1, {font:FONT.din, color:'#2b2b2b', weight:700});
  }), 0.5, 0, {transparent:true});
  decal(f, u, v, 7.4, 4.2, FACE.pushTxt, 1.65);
}

/* ---------- 接頭 ---------- */
/* Neutrik D 型 XLR 母座（含 PUSH） */
function xlrF(f, u, v, o){
  const opt = o || {};
  ring(f, u, v, 10.2, 12.3, 1.4, opt.metal ? M.nickel() : M.plastic());
  disc(f, u, v, 10.3, faceMat('xlrF', 10.3, x => drawXlrF(x, 10.3)), -0.6);
  pushTab(f, u, v - 13.6, opt.metalTab);
  if (opt.screws !== false){ screw(f.g, f.X(u - 9.8), f.Y(v - 12.2), 0, 1.6, opt.screwKind); screw(f.g, f.X(u + 9.8), f.Y(v + 12.2), 0, 1.6, opt.screwKind); }
}
/* XLR 公座：金屬殼＋三根針 */
function xlrM(f, u, v, o){
  const opt = o || {};
  ring(f, u, v, 9.6, 12.3, 1.2, opt.shell === 'black' ? M.plastic() : M.nickel());
  ring(f, u, v, 8.6, 9.6, 0.4, M.nickel());
  disc(f, u, v, 9.7, faceMat('xlrM', 9.7, x => drawXlrM(x, 9.7)), -2.4);
  const pm = opt.pins === 'silver' ? M.nickel() : M.gold();
  for (const [px, py] of [[-4.45, -2.1], [4.45, -2.1], [0, 4.3]]) cylZ(f.g, f.X(u + px), f.Y(v + py), -2.4, 0.8, 3.4, pm, 12);
  if (opt.screws !== false){ screw(f.g, f.X(u - 9.8), f.Y(v - 12.2), 0, 1.6, opt.screwKind); screw(f.g, f.X(u + 9.8), f.Y(v + 12.2), 0, 1.6, opt.screwKind); }
}
/* Neutrik combo（XLR＋6.3 mm） */
function combo(f, u, v, o){
  const opt = o || {};
  ring(f, u, v, 11.2, 13.0, 1.5, M.plastic());
  disc(f, u, v, 11.3, faceMat('combo', 11.3, x => drawCombo(x, 11.3), 0.45), -0.7);
  pushTab(f, u, v - 14.1, opt.metalTab !== false);
  if (opt.screws !== false){ screw(f.g, f.X(u - 10.3), f.Y(v - 12.6), 0, 1.6, opt.screwKind); screw(f.g, f.X(u + 10.3), f.Y(v + 12.6), 0, 1.6, opt.screwKind); }
}
/* etherCON */
function ethercon(f, u, v, o){
  ring(f, u, v, 10.6, 12.3, 1.5, M.plastic());
  ring(f, u, v, 9.4, 10.6, 0.6, M.nickel());
  disc(f, u, v, 10.6, faceMat('econ', 10.6, x => drawEthercon(x, 10.6)), -0.8);
  pushTab(f, u, v - 13.6, true);
  screw(f.g, f.X(u - 9.8), f.Y(v - 12.2), 0, 1.6); screw(f.g, f.X(u + 9.8), f.Y(v + 12.2), 0, 1.6);
}
/* 6.3 mm TRS 插孔：金屬螺帽 */
function trs(f, u, v, o){
  const opt = o || {};
  const rn = opt.r || 6.4;
  ring(f, u, v, 3.3, rn, opt.h || 1.8, opt.nut === 'black' ? M.plastic() : M.nickel());
  ring(f, u, v, 3.3, 4.2, (opt.h || 1.8) + 0.4, opt.nut === 'gold' ? M.gold() : M.nickel());
  disc(f, u, v, 3.4, M.hole(), -1.5);
}
/* RJ45 母座 */
function rj45(f, u, v, o){
  const opt = o || {};
  rbox(f.g, f.X(u), f.Y(v), -0.2, 16.4, 14.2, 0.9, 0.6, 0.15, M.nickel());
  if (!FACE.rj) FACE.rj = texMat(canvasTex(16, 14, 40, x => {
    x.fillStyle = '#0b0c0d'; x.fillRect(0, 0, 16, 14);
    rrect(x, 8, 7.6, 12.2, 10.4, 0.4, '#040404');
    x.fillStyle = '#c59a3a'; for (let i = 0; i < 8; i++) x.fillRect(3.8 + i*1.15, 3.4, 0.45, 2.6);
    x.fillStyle = '#111'; x.fillRect(5.6, 11.2, 4.8, 1.6);
  }), 0.6, 0);
  decal(f, u, v, 14.6, 12.6, FACE.rj, 0.75);
  if (opt.leds){
    led(f, u - 5.6, v - 5.4, '#38d26b', opt.ledsOn, 0.9, 'sq');
    led(f, u + 5.6, v - 5.4, '#f2b632', opt.ledsOn, 0.9, 'sq');
  }
}
/* RJ-11 */
function rj11(f, u, v){
  rbox(f.g, f.X(u), f.Y(v), -0.2, 11.6, 10, 0.8, 0.5, 0.15, M.nickel());
  if (!FACE.rj11) FACE.rj11 = texMat(canvasTex(11, 9.4, 40, x => {
    x.fillStyle = '#0b0c0d'; x.fillRect(0, 0, 11, 9.4); rrect(x, 5.5, 5, 8, 6.8, 0.3, '#030303');
    x.fillStyle = '#c59a3a'; for (let i = 0; i < 4; i++) x.fillRect(3.3 + i*1.3, 2.4, 0.45, 2);
  }), 0.6, 0);
  decal(f, u, v, 10.6, 9, FACE.rj11, 0.65);
}
/* USB-B 與 USB-A */
function usbB(f, u, v){
  rbox(f.g, f.X(u), f.Y(v), -0.2, 12.4, 11.4, 0.9, 1.2, 0.15, M.nickel());
  if (!FACE.usbB) FACE.usbB = texMat(canvasTex(12, 11, 40, x => {
    x.fillStyle = '#060606'; x.beginPath(); x.moveTo(2, 9.6); x.lineTo(2, 3.6); x.lineTo(3.6, 1.6); x.lineTo(8.4, 1.6); x.lineTo(10, 3.6); x.lineTo(10, 9.6); x.closePath(); x.fill();
    x.fillStyle = '#e8e8e6'; x.fillRect(4, 4.2, 4, 3.6);
    x.fillStyle = '#c59a3a'; x.fillRect(4.6, 4.2, 0.7, 1.1); x.fillRect(6.7, 4.2, 0.7, 1.1); x.fillRect(4.6, 6.7, 0.7, 1.1); x.fillRect(6.7, 6.7, 0.7, 1.1);
  }), 0.5, 0.2);
  decal(f, u, v, 11, 10, FACE.usbB, 0.75);
}
function usbA(f, u, v){
  rbox(f.g, f.X(u), f.Y(v), -0.2, 15.6, 7.6, 0.9, 0.6, 0.15, M.nickel());
  if (!FACE.usbA) FACE.usbA = texMat(canvasTex(14.6, 6.6, 40, x => {
    x.fillStyle = '#050505'; x.fillRect(0.6, 0.6, 13.4, 5.4);
    x.fillStyle = '#e9e9e6'; x.fillRect(1.6, 1.6, 11.4, 1.8);
  }), 0.5, 0.2);
  decal(f, u, v, 14.6, 6.6, FACE.usbA, 0.75);
}
/* 5-pin DIN */
function din5(f, u, v){
  ring(f, u, v, 7.4, 9.8, 1.4, M.nickel());
  disc(f, u, v, 7.5, faceMat('din', 7.5, x => {
    circ(x, 0, 0, 7.5, '#0d0e0f');
    for (let i = 0; i < 5; i++){ const a = Math.PI + i * Math.PI / 4; circ(x, Math.cos(a)*4.6, -Math.sin(a)*4.6 + 0.6, 0.75, '#000'); circ(x, Math.cos(a)*4.6, -Math.sin(a)*4.6 + 0.6, 0.4, '#b39550'); }
    x.fillStyle = '#000'; x.fillRect(-0.9, 5.4, 1.8, 1.8);
  }), -1.2);
  screw(f.g, f.X(u + 9.6), f.Y(v + 10.4), 0, 1.6);
}
/* IEC C14 電源座＋翹板開關（WING 背板的一體式模組） */
function iecSwitch(f, u, v){
  rbox(f.g, f.X(u), f.Y(v), 0, 28, 58, 2.2, 1.2, 0.4, M.plastic());
  /* 翹板 */
  const rk = new T3.Group(); rk.position.set(f.X(u), f.Y(v - 13), 2.2); f.g.add(rk);
  rbox(rk, 0, 0, -0.2, 17, 14, 1.2, 1, 0.2, mat('rockBez', '#111213', 0.5, 0));
  const rock = box(rk, -7.5, -6, 0, 15, 12, 3.2, mat('rock', '#1a1b1c', 0.4, 0)); rock.rotation.x = 0.16;
  if (!FACE.rockIO) FACE.rockIO = texMat(canvasTex(15, 12, 40, x => {
    x.fillStyle = '#1a1b1c'; x.fillRect(0, 0, 15, 12);
    x.strokeStyle = '#e9e9e6'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(7.5, 1.8); x.lineTo(7.5, 4.6); x.stroke();
    circ(x, 7.5, 8.6, 1.5, null, '#e9e9e6', 0.6);
  }), 0.45, 0);
  const rf = mesh(geoKey('pl15x12', () => new T3.PlaneGeometry(15, 12)), FACE.rockIO, false);
  rf.position.set(0, 0, 3.25); rf.rotation.x = 0.16; rk.add(rf);
  /* C14 插座 */
  if (!FACE.c14) FACE.c14 = texMat(canvasTex(24, 17, 30, x => {
    x.fillStyle = '#111'; x.fillRect(0, 0, 24, 17);
    x.fillStyle = '#030303'; x.beginPath(); x.moveTo(2, 2); x.lineTo(22, 2); x.lineTo(22, 11); x.lineTo(18, 15); x.lineTo(6, 15); x.lineTo(2, 11); x.closePath(); x.fill();
  }), 0.6, 0);
  decal(f, u, v + 12, 24, 17, FACE.c14, 2.25);
  for (const dx of [-7, 0, 7]){ const p = box(f.g, f.X(u + dx) - 0.9, f.Y(v + 12 + (dx === 0 ? -3 : 1.5)) - 2.2, -2, 1.8, 4.4, 4, M.nickel()); }
  screw(f.g, f.X(u), f.Y(v - 26.5), 2.2, 1.5); screw(f.g, f.X(u), f.Y(v + 26.5), 2.2, 1.5);
}
/* BNC 母座 */
function bnc(f, u, v){
  cylZ(f.g, f.X(u), f.Y(v), 0, 5.6, 1.2, M.nickel(), 6);       // 六角螺帽
  cylZ(f.g, f.X(u), f.Y(v), 1.2, 4.7, 8, M.nickel(), 28);
  for (const s of [-1, 1]) cylZ(f.g, f.X(u + s*4.9), f.Y(v), 4.5, 0.6, 1.2, M.nickel(), 8).rotation.set(0, Math.PI/2, 0);
  disc(f, u, v, 3.6, mat('bncIn', '#ece9dd', 0.6, 0), 9.15);
  cylZ(f.g, f.X(u), f.Y(v), 6, 0.6, 3.1, M.gold(), 8);
}
/* TNC 母座（螺紋）＋可選天線 */
function tnc(f, u, v){
  cylZ(f.g, f.X(u), f.Y(v), 0, 7.2, 1.6, M.nickel(), 6);
  const th = cylZ(f.g, f.X(u), f.Y(v), 1.6, 5.4, 9, texMat(threadTex(), 0.35, 1), 28);
  disc(f, u, v, 4.1, mat('tncIn', '#e7e3d6', 0.6, 0), 10.65);
}
let _thread = null;
function threadTex(){
  if (_thread) return _thread;
  _thread = canvasTex(8, 8, 32, x => {
    x.fillStyle = '#c4c8cc'; x.fillRect(0, 0, 8, 8);
    x.fillStyle = '#6f7478'; for (let i = 0; i < 8; i += 0.9) x.fillRect(0, i, 8, 0.35);
  });
  _thread.wrapS = _thread.wrapT = T3.RepeatWrapping; _thread.repeat.set(3, 1.6);
  return _thread;
}
/* DC 圓孔（桶形） */
function dcJack(f, u, v, o){
  const opt = o || {};
  if (opt.locking){ cylZ(f.g, f.X(u), f.Y(v), 0, 6.2, 1.4, M.nickel(), 6); cylZ(f.g, f.X(u), f.Y(v), 1.4, 4.6, 4.5, texMat(threadTex(), 0.35, 1), 24); disc(f, u, v, 2.9, M.hole(), 5.95); }
  else { ring(f, u, v, 2.8, 5.2, 1.4, M.nickel()); disc(f, u, v, 2.9, M.hole(), -1); }
  cylZ(f.g, f.X(u), f.Y(v), -1, 0.7, opt.locking ? 6.6 : 2, M.nickel(), 8);
}
/* 美規 NEMA 5-15R 單插座 */
function nema(f, u, v, o){
  const opt = o || {};
  const w = opt.w || 27, h = opt.h || 33;
  rbox(f.g, f.X(u), f.Y(v), 0, w, h, opt.d || 2.4, 3.2, 0.6, M.plastic());
  if (!FACE.nema) FACE.nema = texMat(canvasTex(20, 26, 40, x => {
    x.fillStyle = '#151617'; x.fillRect(0, 0, 20, 26);
    const g = x.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(0,0,0,.15)'); x.fillStyle = g; x.fillRect(0, 0, 20, 26);
    x.fillStyle = '#000'; rrect(x, 6.2, 9, 1.8, 7.8, 0.5, '#000'); rrect(x, 13.8, 9, 1.8, 9.4, 0.5, '#000');   // 中性線那條較長
    x.beginPath(); x.moveTo(8.2, 21.6); x.arc(10, 21.6, 1.8, Math.PI, 0); x.lineTo(11.8, 23.4); x.lineTo(8.2, 23.4); x.closePath(); x.fill();
  }), 0.55, 0);
  decal(f, u, v, 20, 26, FACE.nema, (opt.d || 2.4) + 0.02);
}
/* 滑動開關 */
function slideSw(f, u, v, pos){
  rbox(f.g, f.X(u), f.Y(v), -0.3, 11.5, 4.6, 0.5, 0.6, 0, M.hole());
  rbox(f.g, f.X(u + (pos || 0) * 3.2), f.Y(v), 0, 4.2, 3.6, 2.4, 0.5, 0.2, mat('slideK', '#1e1f21', 0.5, 0.2));
}
/* 旋鈕：側面滾花＋頂面指示線 */
function knob(f, u, v, r, hgt, o){
  const opt = o || {};
  const side = MATS['knurl'] || (MATS['knurl'] = texMat(knurl(), 0.55, 0.15));
  const capKey = 'knobCap' + (opt.cap || 'line') + (opt.capColor || '');
  if (!FACE[capKey]) FACE[capKey] = texMat(canvasTex(20, 20, 30, x => {
    const g = x.createRadialGradient(8, 8, 1, 10, 10, 10); g.addColorStop(0, opt.capColor || '#2c2e30'); g.addColorStop(1, '#151617');
    x.fillStyle = g; x.fillRect(0, 0, 20, 20);
    if (opt.cap !== 'plain'){ x.fillStyle = '#f2f2ee'; x.fillRect(9.4, 1.2, 1.2, 7.2); }
    circ(x, 10, 10, 9.6, null, 'rgba(255,255,255,.12)', 0.4);
  }), 0.5, 0.1);
  const g = new T3.CylinderGeometry(r * (opt.taper || 0.94), r, hgt, 36, 1, false);
  g.rotateX(Math.PI/2);
  const me = mesh(g, [side, FACE[capKey], side]);
  me.position.set(f.X(u), f.Y(v), hgt/2); f.g.add(me);
  me.rotation.z = opt.rot || 0;
  if (opt.skirt) cylZ(f.g, f.X(u), f.Y(v), 0, r + 1.6, 1.2, mat('skirt', '#1a1b1c', 0.5, 0.2), 36);
  return me;
}
/* LED：亮或暗；sq 為方形 */
function led(f, u, v, color, on, r, shape){
  const key = 'led' + color + (on ? 1 : 0);
  const m = MATS[key] || (MATS[key] = new T3.MeshStandardMaterial({
    color:on ? lin(color) : lin(color).multiplyScalar(0.18), emissive:on ? lin(color) : new T3.Color(0, 0, 0),
    emissiveIntensity:on ? 1.6 : 0, roughness:0.25, metalness:0, toneMapped:!on}));
  if (shape === 'sq') return boxC(f.g, f.X(u), f.Y(v), 0.4, 2*(r || 1), 2*(r || 1)*0.75, 0.8, m);
  const me = mesh(geoKey('ledg' + (r || 1.5), () => { const g = new T3.SphereGeometry(r || 1.5, 16, 8, 0, Math.PI*2, 0, Math.PI/2); g.rotateX(Math.PI/2); g.scale(1, 1, 0.6); return g; }), m, false);
  me.position.set(f.X(u), f.Y(v), 0); f.g.add(me); return me;
}
/* 按鍵：圓角方鍵，頂面字樣（可背光） */
function key(f, u, v, w, h, label, o){
  const opt = o || {};
  const k = 'key' + [w, h, label, opt.ring || '', opt.fill || '', opt.fs || ''].join('|');
  let capM = FACE[k];
  if (!capM){
    const t = canvasTex(w, h, 30, x => {
      x.fillStyle = opt.fill || '#26282b'; x.fillRect(0, 0, w, h);
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      if (opt.ring) rrect(x, w/2, h/2, w - 1.1, h - 1.1, Math.min(w, h)*0.22, null, opt.ring, 0.7);
      const lines = String(label || '').split('\n');
      lines.forEach((s, i) => txt(x, s, w/2, h/2 + (i - (lines.length - 1)/2) * (opt.fs || 2.1) * 1.08, opt.fs || 2.1, {font:FONT.din, color:opt.tc || '#f1f1ee', weight:700}));
    });
    t.repeat.set(1/w, 1/h); t.offset.set(0.5, 0.5);
    capM = FACE[k] = texMat(t, 0.55, 0, opt.glow ? {emissive:new T3.Color(1, 1, 1), emissiveMap:t, emissiveIntensity:0.55} : {});
  }
  const sideM = mat('keySide', '#1c1d1f', 0.6, 0);
  const bv = 0.5, d = opt.d || 2.6;
  const s = rrShape(w - 2*bv, h - 2*bv, Math.min(w, h)*0.18);
  const g = new T3.ExtrudeGeometry(s, {depth:d - 2*bv, bevelEnabled:true, bevelThickness:bv, bevelSize:bv, bevelSegments:2, curveSegments:6});
  g.translate(0, 0, bv);
  const me = mesh(g, [capM, sideM]); me.position.set(f.X(u), f.Y(v), 0); f.g.add(me);
  return me;
}
/* 發光平面（螢幕、LCD、七段） */
function screenPlane(f, u, v, w, h, tex, intensity, z){
  const m = new T3.MeshStandardMaterial({map:tex, emissiveMap:tex, emissive:new T3.Color(1, 1, 1), emissiveIntensity:intensity == null ? 0.9 : intensity, roughness:0.35, metalness:0});
  return decal(f, u, v, w, h, m, z || 0.2);
}
/* 玻璃蓋板：低不透明度的光滑平面，帶一點反射 */
function glass(f, u, v, w, h, z){
  const m = MATS.glass || (MATS.glass = new T3.MeshStandardMaterial({color:0x0a0c0e, roughness:0.06, metalness:0.0, transparent:true, opacity:0.18, envMapIntensity:1.4, depthWrite:false}));
  return decal(f, u, v, w, h, m, z || 0.6);
}
/* 機架螺絲：黑色盤頭＋尼龍墊片 */
function rackScrew(f, u, v, z){
  const z0 = z || 0;
  cylZ(f.g, f.X(u), f.Y(v), z0, 5.6, 1, mat('nylon', '#e6e2d6', 0.7, 0), 24);
  cylZ(f.g, f.X(u), f.Y(v), z0 + 1, 4.6, 1.6, mat('rsHead', '#18191a', 0.45, 0.6), 24);
  screw(f.g, f.X(u), f.Y(v), z0 + 2.6, 4.2, 'black');
}

/* ---------- 面板貼圖共用：拉絲陽極鋁底 ---------- */
function brushed(x, w, h, base, amt){
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = Math.round(h * 9 * (amt || 1));
  for (let i = 0; i < n; i++){
    const y = rnd() * h, a = 0.015 + rnd() * 0.03;
    x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + a*1.4 + ')';
    x.fillRect(0, y, w, 0.08 + rnd()*0.12);
  }
}
/* 面板上的接頭凹孔陰影（畫在面板貼圖上，讓接頭看起來嵌進去） */
function holeShadow(x, cx, cy, r){
  const g = x.createRadialGradient(cx, cy, r*0.8, cx, cy, r*1.25);
  g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r*1.25, 0, Math.PI*2); x.fill();
}
/* 19 吋鎖耳槽孔（貼圖上畫成深色長圓） */
function earSlot(x, cx, cy, w, h){
  rrect(x, cx, cy, w, h, h/2, '#050506');
  rrect(x, cx, cy, w, h, h/2, null, 'rgba(255,255,255,.12)', 0.3);
}
/* 散熱長孔列 */
function slots(x, x0, y0, n, pitch, w, h, vertical){
  for (let i = 0; i < n; i++){
    const cx = vertical ? x0 : x0 + i*pitch, cy = vertical ? y0 + i*pitch : y0;
    rrect(x, cx, cy, w, h, Math.min(w, h)/2, '#060607');
  }
}
/* 小圖示 */
function iconHeadphone(x, cx, cy, s, col){
  x.save(); x.strokeStyle = col || '#eee'; x.fillStyle = col || '#eee'; x.lineWidth = s*0.13;
  x.beginPath(); x.arc(cx, cy + s*0.1, s*0.42, Math.PI, 0); x.stroke();
  x.fillRect(cx - s*0.52, cy + s*0.05, s*0.22, s*0.42); x.fillRect(cx + s*0.30, cy + s*0.05, s*0.22, s*0.42);
  x.restore();
}
function iconNet(x, cx, cy, s, col){
  x.save(); x.fillStyle = col || '#eee';
  x.fillRect(cx - s*0.15, cy - s*0.45, s*0.3, s*0.22); x.fillRect(cx - s*0.04, cy - s*0.23, s*0.08, s*0.2);
  x.fillRect(cx - s*0.5, cy - s*0.05, s, s*0.07);
  x.fillRect(cx - s*0.46, cy - s*0.05, s*0.07, s*0.2); x.fillRect(cx + s*0.39, cy - s*0.05, s*0.07, s*0.2);
  x.fillRect(cx - s*0.6, cy + s*0.14, s*0.32, s*0.22); x.fillRect(cx + s*0.28, cy + s*0.14, s*0.32, s*0.22);
  x.restore();
}
function iconUsb(x, cx, cy, s, col){
  x.save(); x.strokeStyle = col || '#eee'; x.fillStyle = col || '#eee'; x.lineWidth = s*0.08;
  x.beginPath(); x.moveTo(cx - s*0.5, cy); x.lineTo(cx + s*0.38, cy); x.stroke();
  x.beginPath(); x.moveTo(cx + s*0.55, cy); x.lineTo(cx + s*0.36, cy - s*0.12); x.lineTo(cx + s*0.36, cy + s*0.12); x.closePath(); x.fill();
  circ(x, cx - s*0.5, cy, s*0.1, col || '#eee');
  x.beginPath(); x.moveTo(cx - s*0.2, cy); x.lineTo(cx - s*0.02, cy - s*0.25); x.lineTo(cx + s*0.15, cy - s*0.25); x.stroke();
  x.beginPath(); x.moveTo(cx - s*0.05, cy); x.lineTo(cx + s*0.12, cy + s*0.22); x.lineTo(cx + s*0.22, cy + s*0.22); x.stroke();
  circ(x, cx + s*0.17, cy - s*0.25, s*0.07, col || '#eee'); x.fillRect(cx + s*0.2, cy + s*0.17, s*0.1, s*0.1);
  x.restore();
}
/* StageCONNECT 符號：兩個相扣的環（WING 背板）與 -SC- 字標（Midas） */
function iconSC(x, cx, cy, s, col){
  x.save(); x.strokeStyle = col || '#eee'; x.lineWidth = s*0.12;
  x.beginPath(); x.ellipse(cx - s*0.05, cy - s*0.22, s*0.22, s*0.22, 0, Math.PI*0.1, Math.PI*1.9); x.stroke();
  x.beginPath(); x.ellipse(cx + s*0.05, cy + s*0.22, s*0.22, s*0.22, 0, -Math.PI*0.9, Math.PI*0.9); x.stroke();
  x.restore();
}
function iconSCtag(x, cx, cy, s, col){
  x.save(); x.strokeStyle = col || '#eee'; x.lineWidth = s*0.08;
  x.beginPath(); x.moveTo(cx - s*0.75, cy); x.lineTo(cx - s*0.42, cy); x.moveTo(cx + s*0.42, cy); x.lineTo(cx + s*0.75, cy); x.stroke();
  txt(x, 'SC', cx, cy + s*0.04, s*0.62, {font:FONT.din, color:col || '#eee', weight:700});
  circ(x, cx - s*0.45, cy, s*0.07, col || '#eee'); circ(x, cx + s*0.45, cy, s*0.07, col || '#eee');
  x.restore();
}
function iconPower(x, cx, cy, s, col){
  x.save(); x.strokeStyle = col || '#eee'; x.lineWidth = s*0.12; x.lineCap = 'round';
  x.beginPath(); x.arc(cx, cy + s*0.05, s*0.38, -Math.PI*0.32, Math.PI*1.32); x.stroke();
  x.beginPath(); x.moveTo(cx, cy - s*0.45); x.lineTo(cx, cy + 0.02); x.stroke();
  x.restore();
}
function iconDCpol(x, cx, cy, s, col){
  x.save(); x.strokeStyle = col || '#eee'; x.fillStyle = col || '#eee'; x.lineWidth = s*0.08;
  circ(x, cx, cy, s*0.22, null, col || '#eee', s*0.08); circ(x, cx, cy, s*0.07, col || '#eee');
  x.beginPath(); x.moveTo(cx - s*0.22, cy); x.lineTo(cx - s*0.55, cy); x.moveTo(cx + s*0.22, cy); x.lineTo(cx + s*0.55, cy); x.stroke();
  txt(x, '−', cx - s*0.72, cy, s*0.4, {font:FONT.hel, color:col}); txt(x, '+', cx + s*0.72, cy, s*0.4, {font:FONT.hel, color:col});
  x.restore();
}
