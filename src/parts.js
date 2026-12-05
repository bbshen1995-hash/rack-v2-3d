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
  const t = canvasTex(2*r, 2*r, 64, x => { x.translate(r, r); draw(x); });
  const m = texMat(t, rough == null ? 0.5 : rough, metal || 0);
  if (emissive){ m.emissiveMap = t; m.emissive = new T3.Color(1, 1, 1); }
  return (FACE[key] = m);
}
/* ---------- Neutrik XLR／combo 尺寸（research/Neutrik-與-DN4816-面板量測.md） ----------
   D 系列：開孔 ⌀24、安裝孔 19.0×24.0（左上、右下）①
   A 系列：開孔 ⌀22、安裝孔 19.8×19.8 ①；DN4816 前後板實機是這型②
   Combo I 系列（NCJ6FI-S）：開孔 ⌀23.8、安裝孔 20.0×23.0 ①；DN4816-I 實機量得 20×20（CA）②
   針位：正面看母座 2 左 1 右、公座 1 左 2 右，3 在下（型錄 p.21 圖面量得，±0.3）① */
const NX = {
  pin:{dx:4.0, dy3:3.85},
  screw:{D:[9.5, 12.0], A:[9.9, 9.9], I:[10.0, 11.5], CA:[10.0, 10.0]},
};
function nxScrews(f, u, v, key, o){
  if (o.screws === false) return;
  const [sx, sy] = NX.screw[key], r = o.screwR || 2.2;
  screw(f.g, f.X(u - sx), f.Y(v - sy), 0, r, o.screwKind);
  screw(f.g, f.X(u + sx), f.Y(v + sy), 0, r, o.screwKind);
}
/* 依量測寬度橫向縮放的字：cap 為大寫字高（mm），w 為整串字寬 */
function txtFit(x, s, cx, cy, cap, w, o){
  const opt = Object.assign({font:FONT.hel, weight:700}, o || {}), size = cap / 0.72;
  x.save(); x.font = opt.weight + ' ' + size + 'px ' + opt.font; const mw = x.measureText(s).width; x.restore();
  txt(x, s, cx, cy, size, Object.assign(opt, {sx:w / mw}));
}
/* Midas 字標：粗筆畫實心的 m I D A S；(x0, y0) 左上，w×h 外框 */
function drawMidas(x, x0, y0, w, h, col){
  const e = 0.08, k = w / (5.55 * h);
  x.save(); x.translate(x0, y0); x.scale(k * h, h);
  const P = () => {
    x.beginPath();
    x.moveTo(e, 1); x.lineTo(e, 0.32); x.quadraticCurveTo(e, e, 0.3, e); x.lineTo(0.5, e); x.quadraticCurveTo(0.775, e, 0.775, 0.32); x.lineTo(0.775, 1);
    x.moveTo(0.775, 0.32); x.quadraticCurveTo(0.775, e, 1.05, e); x.lineTo(1.25, e); x.quadraticCurveTo(1.55 - e, e, 1.55 - e, 0.32); x.lineTo(1.55 - e, 1);
    x.moveTo(1.8, e); x.lineTo(1.8, 1 - e);
    x.moveTo(2.05 + e, e); x.lineTo(2.05 + e, 1 - e); x.lineTo(2.6, 1 - e); x.quadraticCurveTo(3.05 - e, 1 - e, 3.05 - e, 0.62); x.lineTo(3.05 - e, 0.38); x.quadraticCurveTo(3.05 - e, e, 2.6, e); x.closePath();
    x.moveTo(3.3 + e, 1); x.lineTo(3.3 + e, 0.38); x.quadraticCurveTo(3.3 + e, e, 3.72, e); x.lineTo(3.88, e); x.quadraticCurveTo(4.3 - e, e, 4.3 - e, 0.38); x.lineTo(4.3 - e, 1);
    x.moveTo(3.3 + e, 0.62); x.lineTo(4.3 - e, 0.62);
    x.moveTo(5.55 - e, e); x.lineTo(4.95, e); x.quadraticCurveTo(4.55 + e, e, 4.55 + e, 0.29); x.quadraticCurveTo(4.55 + e, 0.5, 4.95, 0.5); x.lineTo(5.15, 0.5);
    x.quadraticCurveTo(5.55 - e, 0.5, 5.55 - e, 0.75); x.quadraticCurveTo(5.55 - e, 1 - e, 5.15, 1 - e); x.lineTo(4.55 + e, 1 - e);
  };
  x.lineJoin = 'round'; x.lineCap = 'butt';
  P(); x.strokeStyle = col; x.lineWidth = 0.19; x.stroke();   // 實心粗筆畫（Sweetwater 背板照 r07②；12-05 前多畫一道暗中線，看起來像空心字）
  x.restore();
}
/* XLR 母座絕緣座（半徑 r ≈ 7.9） */
function drawXlrF(x, r, fill){
  circ(x, 0, 0, r, fill || '#141516');
  const g = x.createRadialGradient(0, -r*0.35, 0.5, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  circ(x, 0, 0, r, g);
  const P = NX.pin;
  [[-P.dx, 0, '2'], [P.dx, 0, '1'], [0, P.dy3, '3']].forEach(([px, py, n]) => {
    circ(x, px, py, 1.3, '#020202'); circ(x, px, py, 1.3, null, '#3b3c3e', 0.22);
    txt(x, n, n === '3' ? px + 2.1 : px, n === '3' ? py - 0.6 : py - 2.5, 1.5, {font:FONT.hel, color:'#2b2d30', weight:500});   // 實機是同色壓紋，幾乎看不見（r06②）
  });
  x.fillStyle = '#030303'; x.fillRect(-1.2, -r, 2.4, 1.9);    // 頂端鎖槽
}
/* combo 絕緣座（半徑 r ≈ 8.1）：十字開口＝6.35 導孔居中，XLR 1／2 在左右 ±4.35、3 在下 4.0（DN4816-I 實機②） */
function drawCombo(x, r, brand){
  circ(x, 0, 0, r, '#121314');
  const g = x.createRadialGradient(0, -r*0.4, 0.5, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
  circ(x, 0, 0, r, g);
  const k = '#020202';
  x.fillStyle = k; x.fillRect(-4.35, -0.75, 8.7, 1.5); x.fillRect(-0.85, 0, 1.7, 4.0);
  rrect(x, -4.35, 0, 2.3, 2.8, 0.5, k); rrect(x, 4.35, 0, 2.3, 2.8, 0.5, k); rrect(x, 0, 4.0, 2.6, 2.3, 0.5, k);
  circ(x, 0, 0, 3.25, k); circ(x, 0, 0, 3.25, null, '#3c3e41', 0.25);
  if (brand === 'ZWEE'){   // SC16-I：絕緣座 ⌀13.1、外圍一圈深色唇到 ⌀19.6，上方印 ZWEE（原廠照①）
    circ(x, 0, 0, r, null, '#050506', 3.1);
    txtFit(x, 'ZWEE', 0, -4.6, 1.2, 6.2, {font:FONT.hel, weight:800, color:'#34363a'});
    for (const [n, px, py] of [['2', -4.6, 2.6], ['1', 4.6, 2.6], ['3', 0, 5.6]]) txt(x, n, px, py, 1.6, {font:FONT.hel, color:'#3a3c40', weight:600});
  } else txtFit(x, 'NEUTRIK', 0, -4.9, 1.15, 10.4, {font:FONT.hel, weight:800, color:'#2f3134'});
  x.fillStyle = '#030303'; x.fillRect(-1.2, -r, 2.4, 1.6);
}
/* etherCON 正面：方形 RJ45 開口 */
function drawEthercon(x, r){
  circ(x, 0, 0, r, '#141516');
  rrect(x, 0, 0.8, 12.2, 11.2, 0.8, '#050505', '#55585b', 0.5);
  x.fillStyle = '#b88a2a'; for (let i = 0; i < 8; i++) x.fillRect(-4.4 + i*1.25, -4, 0.5, 2.2);
  x.fillStyle = '#0b0b0b'; x.fillRect(-2.5, 5, 5, 1.6);
}
/* XLR 公座絕緣座（半徑 r ≈ 7.0）：上方 N 字標與 NEUTRIK、針號、下緣小方槽（DN4816-O 實機②） */
function drawXlrM(x, r){
  circ(x, 0, 0, r, '#0d0e0f');
  circ(x, 0, 0, r - 0.25, null, '#26272a', 0.35);
  const c = '#25272a';   // 同色壓紋，實機照上幾乎看不見（r05、r06②）
  circ(x, 0, -5.0, 0.95, null, c, 0.22); txt(x, 'N', 0, -4.95, 1.25, {font:FONT.hel, color:c, weight:800});
  txtFit(x, 'NEUTRIK', 0, -2.9, 1.05, 9.6, {font:FONT.hel, weight:800, color:c});
  const P = NX.pin;
  for (const [px, py] of [[-P.dx, 0], [P.dx, 0], [0, P.dy3]]) circ(x, px, py, 1.25, '#18191a');
  txt(x, '1', -4.7, 2.1, 1.4, {font:FONT.hel, color:c, weight:500}); txt(x, '2', 4.7, 2.1, 1.4, {font:FONT.hel, color:c, weight:500}); txt(x, '3', 0, 1.6, 1.4, {font:FONT.hel, color:c, weight:500});
  x.fillStyle = '#030303'; x.fillRect(-0.9, r - 1.4, 1.8, 1.0);
}
/* PUSH 鎖扣片：圓頭舌片＋頂端鉚釘＋壓印 PUSH（D 系列 9.9×7.5①；DN4816 實機 9.8×5.2～5.6②） */
function pushTab(f, u, v, metal, w, h, arch){
  w = w || 9.8; h = h || 6.0;
  const m = metal ? M.nickel() : mat('pushBlk', '#2a2b2d', 0.45, 0.3);
  if (arch){
    /* DN4816 背板 SLAVE（r06②）：上緣大圓弧、下緣近直角，頂端圓形標誌，PUSH 壓印在下半 */
    const g = geoKey('pushArch' + w + 'x' + h, () => {
      const s = new T3.Shape(), x0 = -w/2, x1 = w/2, y0 = -h/2, y1 = h/2, rt = Math.min(h * 0.62, w/2 - 0.01), rb = 0.5;
      s.moveTo(x0 + rb, y0); s.lineTo(x1 - rb, y0); s.quadraticCurveTo(x1, y0, x1, y0 + rb);
      s.lineTo(x1, y1 - rt); s.quadraticCurveTo(x1, y1, x1 - rt, y1); s.lineTo(x0 + rt, y1);
      s.quadraticCurveTo(x0, y1, x0, y1 - rt); s.lineTo(x0, y0 + rb); s.quadraticCurveTo(x0, y0, x0 + rb, y0);
      const e = new T3.ExtrudeGeometry(s, {depth:0.7, bevelEnabled:true, bevelThickness:0.25, bevelSize:0.25, bevelSegments:2, curveSegments:10});
      e.translate(0, 0, 0.25); return e;
    });
    const me = mesh(g, m); me.position.set(f.X(u), f.Y(v), 0); f.g.add(me);
    const key = 'pushArchTxt' + w + 'x' + h;
    if (!FACE[key]) FACE[key] = texMat(canvasTex(w, h, 64, x => {
      x.strokeStyle = 'rgba(60,62,66,.9)'; x.lineWidth = 0.18; x.beginPath(); x.arc(w / 2, 1.45, 1.05, 0, Math.PI * 2); x.stroke();
      txt(x, 'N', w / 2, 1.85, 1.1, {font:FONT.hel, color:'rgba(60,62,66,.9)', weight:700});
      txtFit(x, 'PUSH', w / 2, h * 0.76, h * 0.3, w * 0.62, {font:FONT.hel, color:'rgba(52,54,58,.9)', weight:700});
    }), 0.5, 0, {transparent:true});
    decal(f, u, v, w, h, FACE[key], 1.22);
    return;
  }
  rbox(f.g, f.X(u), f.Y(v), 0, w, h, 1.4, Math.min(w, h) * 0.46, 0.35, m);
  cylZ(f.g, f.X(u), f.Y(v - h * 0.24), 1.4, 0.95, 0.45, m, 16);
  const key = 'pushTxt' + w + 'x' + h;
  if (!FACE[key]) FACE[key] = texMat(canvasTex(w, h, 64, x => {
    txtFit(x, 'PUSH', w / 2, h * 0.66, h * 0.28, w * 0.6, {font:FONT.hel, color:'rgba(38,38,40,.85)', weight:700});
  }), 0.5, 0, {transparent:true});
  decal(f, u, v, w, h, FACE[key], 1.45);
}

/* ---------- 接頭 ---------- */
/* Neutrik XLR 母座：series 'A' 黑色圓框（⌀22.1）；預設 D 系列鎳殼（背裝，外框在面板後看不到） */
function xlrF(f, u, v, o){
  const opt = o || {}, A = opt.series === 'A';
  if (A) ring(f, u, v, 7.9, opt.ringR || 11.05, 1.3, opt.housing || M.plastic());
  else ring(f, u, v, 7.9, 10.8, 1.2, opt.metal ? M.nickel() : M.plastic());
  disc(f, u, v, 7.9, opt.faceFill ? faceMat('xlrF' + opt.faceFill, 7.9, x => drawXlrF(x, 7.9, opt.faceFill)) : faceMat('xlrF', 7.9, x => drawXlrF(x, 7.9)), 0.06);   // 面板是實心盒，絕緣面放在表面、外圈之內
  if (A && opt.metalTab){
    /* r06②：片寬 8.6、高 5.4、中心在座上方 14.4；片下一條銀色彈片貼著外圈頂部（約 ±32°） */
    pushTab(f, u, v - 14.4, true, 8.6, 5.4, true);
    const sg = geoKey('pushStrap', () => {
      const s = new T3.Shape(), a0 = Math.PI/2 - 0.56, a1 = Math.PI/2 + 0.56;
      s.absarc(0, 0, 11.5, a0, a1, false); s.absarc(0, 0, 10.5, a1, a0, true);
      return new T3.ExtrudeGeometry(s, {depth:1.6, bevelEnabled:false, curveSegments:16});
    });
    const st = mesh(sg, M.nickel()); st.position.set(f.X(u), f.Y(v), 0); f.g.add(st);
    rbox(f.g, f.X(u), f.Y(v - 11.55), 0, 5.2, 0.9, 1.0, 0.3, 0.1, M.nickel());   // 片與彈片之間的頸部
  }
  else pushTab(f, u, v - (A ? 14.0 : 13.6), opt.metalTab, 9.8, A ? 5.6 : 7.2);
  nxScrews(f, u, v, A ? 'A' : 'D', opt);
}
/* Neutrik XLR 公座：殼內徑 ⌀14①；絕緣座退縮 4.2，三根 ⌀1.6 針（針徑④） */
function xlrM(f, u, v, o){
  const opt = o || {}, A = opt.series === 'A', blk = A || opt.shell === 'black';
  if (blk){ ring(f, u, v, 8.4, opt.ringR || 11.05, 1.3, opt.housing || M.plastic()); ring(f, u, v, 7.0, 8.4, 0.3, mat('xlrMlip', '#101112', 0.6, 0.1)); }
  if (A) rbox(f.g, f.X(u), f.Y(v - 7.7), 0.2, 4.6, 1.0, 1.1, 0.4, 0.15, M.nickel());   // 12 點鐘的亮銀鎖扣彈片（DN4816 前後板實機 r05、r06②）
  else ring(f, u, v, 7.0, 10.4, 1.2, M.nickel());

  disc(f, u, v, 7.0, faceMat('xlrM', 7.0, x => drawXlrM(x, 7.0)), 0.06);
  const pm = opt.pins === 'silver' ? M.nickel() : M.gold(), P = NX.pin;
  for (const [px, py] of [[-P.dx, 0], [P.dx, 0], [0, P.dy3]]) cylZ(f.g, f.X(u + px), f.Y(v + py), 0.06, 0.8, 1.1, pm, 12);   // 實物退縮 4 mm，這裡壓在外圈高度內
  nxScrews(f, u, v, A ? 'A' : 'D', opt);
}
/* Neutrik combo：series 'A' 為 DN4816-I 實機（外圈 ⌀22.3、PUSH 在中心上 14.5、螺絲 20×20）；預設 NCJ6FI-S（20×23） */
function combo(f, u, v, o){
  const opt = o || {}, A = opt.series === 'A';
  ring(f, u, v, 8.1, A ? 11.15 : 11.9, 1.4, M.plastic());
  disc(f, u, v, 8.1, opt.brand ? faceMat('combo' + opt.brand, 8.1, x => drawCombo(x, 8.1, opt.brand), 0.45) : faceMat('combo', 8.1, x => drawCombo(x, 8.1), 0.45), 0.06);
  pushTab(f, u, v - (opt.tabDy || (A ? 14.5 : 14.1)), opt.metalTab !== false, opt.tabW || 9.8, opt.tabH || (A ? 5.4 : 6.0));
  if (A) rbox(f.g, f.X(u), f.Y(v - 10.7), 0.6, 9.4, 1.2, 1.0, 0.5, 0.2, M.nickel());   // 片下彈片橫跨外圈頂
  nxScrews(f, u, v, A ? 'CA' : 'I', opt);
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
  /* dark：開口內只見黑色梳狀隔片、看不到金針（DN4816 背板 r06、r07②） */
  if (opt.dark && !FACE.rjDark) FACE.rjDark = texMat(canvasTex(16, 14, 40, x => {
    x.fillStyle = '#0b0c0d'; x.fillRect(0, 0, 16, 14);
    rrect(x, 8, 7.6, 12.2, 10.4, 0.4, '#040404');
    x.fillStyle = '#16171a'; for (let i = 0; i < 9; i++) x.fillRect(3.2 + i*1.15, 3.0, 0.55, 6.2);
    x.fillStyle = '#111'; x.fillRect(5.6, 11.2, 4.8, 1.6);
  }), 0.6, 0);
  decal(f, u, v, 14.6, 12.6, opt.dark ? FACE.rjDark : FACE.rj, 0.75);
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
    /* 實機（r07②）：亮銀方殼，開口上方兩角斜切，殼內與舌片都是黑色 */
    const g = x.createLinearGradient(0, 0, 0, 11); g.addColorStop(0, '#d9dcdf'); g.addColorStop(1, '#9fa4a9');
    x.fillStyle = g; x.fillRect(0, 0, 12, 11);
    x.strokeStyle = 'rgba(70,74,78,.8)'; x.lineWidth = 0.25; x.strokeRect(0.4, 0.4, 11.2, 10.2);
    x.fillStyle = '#070708'; x.beginPath(); x.moveTo(1.6, 9.8); x.lineTo(1.6, 3.4); x.lineTo(3.4, 1.4); x.lineTo(8.6, 1.4); x.lineTo(10.4, 3.4); x.lineTo(10.4, 9.8); x.closePath(); x.fill();
    x.fillStyle = '#232427'; x.fillRect(3.9, 3.8, 4.2, 4.2);
    x.fillStyle = '#4a4d52'; x.fillRect(4.4, 3.8, 0.6, 0.9); x.fillRect(7.0, 3.8, 0.6, 0.9); x.fillRect(4.4, 7.1, 0.6, 0.9); x.fillRect(7.0, 7.1, 0.6, 0.9);
  }), 0.4, 0.6);
  decal(f, u, v, 12, 11, FACE.usbB, 0.75);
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
function din5(f, u, v, o){
  ring(f, u, v, 7.4, 9.8, 1.4, M.nickel());
  disc(f, u, v, 7.5, faceMat('din', 7.5, x => {
    circ(x, 0, 0, 7.5, '#0d0e0f');
    for (let i = 0; i < 5; i++){ const a = Math.PI + i * Math.PI / 4; circ(x, Math.cos(a)*4.6, -Math.sin(a)*4.6 + 0.6, 0.75, '#000'); circ(x, Math.cos(a)*4.6, -Math.sin(a)*4.6 + 0.6, 0.4, '#b39550'); }
    x.fillStyle = '#000'; x.fillRect(-0.9, 5.4, 1.8, 1.8);
  }), -1.2);
  if (!(o && o.noScrew)) screw(f.g, f.X(u + 9.6), f.Y(v + 10.4), 0, 1.6);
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
/* Midas 的 SC 字標：左端小圓點起一道波浪線從 SC 下方穿過、右端箭頭（Sweetwater 背板照 r06②） */
function iconSCtag(x, cx, cy, s, col){
  const c = col || '#eee';
  x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = s*0.075; x.lineCap = 'round';
  txt(x, 'SC', cx + s*0.04, cy - s*0.06, s*0.6, {font:FONT.din, color:c, weight:700});
  x.beginPath(); x.moveTo(cx - s*0.46, cy + s*0.12);
  x.bezierCurveTo(cx - s*0.2, cy + s*0.5, cx + s*0.05, cy + s*0.05, cx + s*0.42, cy + s*0.2); x.stroke();
  x.beginPath(); x.moveTo(cx + s*0.56, cy + s*0.24); x.lineTo(cx + s*0.38, cy + s*0.1); x.lineTo(cx + s*0.38, cy + s*0.32); x.closePath(); x.fill();
  circ(x, cx - s*0.5, cy + s*0.1, s*0.08, null, c, s*0.05);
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
  /* 兩端各一個菱形框，框內是 − 與 +（DN4816 背板 r07②） */
  const d = s*0.17;
  for (const sg of [-1, 1]){
    const ex = cx + sg * (s*0.55 + d);
    x.beginPath(); x.moveTo(ex - d, cy); x.lineTo(ex, cy - d); x.lineTo(ex + d, cy); x.lineTo(ex, cy + d); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(ex - d*0.5, cy); x.lineTo(ex + d*0.5, cy); if (sg > 0){ x.moveTo(ex, cy - d*0.5); x.lineTo(ex, cy + d*0.5); } x.stroke();
  }
  x.restore();
}
/* 型號字：DN4816 實機是寬扁、細筆畫的圓角方形字（r05、r07②），系統字型沒有對應的，改用筆畫畫出。
   (cx, cy) 是字列中心，h 字高，wTot 總寬 */
function drawModelName(x, str, cx, cy, h, wTot, col){
  const G = {
    D:[1, [['M',0,0],['L',.6,0],['Q',1,0,1,.4],['L',1,.6],['Q',1,1,.6,1],['L',0,1],['Z']]],
    N:[1, [['M',0,1],['L',0,0],['L',1,1],['L',1,0]]],
    '4':[1, [['M',.78,1],['L',.78,0],['L',0,.66],['L',1,.66]]],
    '8':[1, [['M',.3,0],['L',.7,0],['Q',.92,0,.92,.24],['Q',.92,.48,.7,.48],['L',.3,.48],['Q',.08,.48,.08,.24],['Q',.08,0,.3,0],['Z'],
             ['M',.3,.48],['L',.7,.48],['Q',1,.48,1,.74],['Q',1,1,.7,1],['L',.3,1],['Q',0,1,0,.74],['Q',0,.48,.3,.48],['Z']]],
    '1':[.55, [['M',.05,.2],['L',.45,0],['L',.45,1]]],
    '6':[1, [['M',.95,0],['L',.32,0],['Q',0,0,0,.32],['L',0,.7],['Q',0,1,.3,1],['L',.7,1],['Q',1,1,1,.74],['Q',1,.48,.7,.48],['L',0,.48]]],
    '-':[.75, [['M',0,.52],['L',.75,.52]]],
    O:[1, [['M',.35,0],['L',.65,0],['Q',1,0,1,.35],['L',1,.65],['Q',1,1,.65,1],['L',.35,1],['Q',0,1,0,.65],['L',0,.35],['Q',0,0,.35,0],['Z']]],
    I:[.12, [['M',.06,0],['L',.06,1]]],
    S:[1, [['M',1,0],['L',.3,0],['Q',0,0,0,.24],['Q',0,.48,.3,.48],['L',.7,.48],['Q',1,.48,1,.74],['Q',1,1,.7,1],['L',0,1]]],
    C:[1, [['M',1,0],['L',.32,0],['Q',0,0,0,.32],['L',0,.68],['Q',0,1,.32,1],['L',1,1]]],
  };
  const gap = .42, chars = [...str];
  let tot = 0; chars.forEach((c, i) => { tot += (G[c] ? G[c][0] : .8) + (i < chars.length - 1 ? gap : 0); });
  const sx = wTot / tot, lw = h * 0.17, hh = h - lw, y0 = cy - hh / 2;
  x.save(); x.strokeStyle = col; x.lineWidth = lw; x.lineJoin = 'round'; x.lineCap = 'butt';
  let ox = cx - wTot / 2 + lw / 2;
  const span = wTot - lw;
  const kx = span / wTot;
  for (const c of chars){
    const gl = G[c]; if (!gl){ ox += .8 * sx; continue; }
    const gw = gl[0] * sx * kx, P = (u, v) => [ox + u * gw, y0 + v * hh];
    x.beginPath();
    for (const op of gl[1]){
      if (op[0] === 'M') x.moveTo(...P(op[1], op[2]));
      else if (op[0] === 'L') x.lineTo(...P(op[1], op[2]));
      else if (op[0] === 'Q'){ const [a, b] = P(op[1], op[2]), [e, f] = P(op[3], op[4]); x.quadraticCurveTo(a, b, e, f); }
      else x.closePath();
    }
    x.stroke();
    ox += (gl[0] + gap) * sx * kx;
  }
  x.restore();
}
