/* ============================================================
   SKB 3i-2424M146U：iSeries 射出成型箱＋可拆射出成型機架框
   尺寸照工具 RACKS 與 geom()：外 673.1×674.1×397.5、內 609.6×609.6×355.6、軌深 508、
   框 538.6 寬 × 609.6 深 × 302.7 高、框底離箱底 47.4、第 1U 下緣 65.4、前後軌面 z=±254。
   外觀照 SKB 原廠產品頁 5 張照片（主線親看）：蚌殼式、上蓋沿後緣鉸鏈、正面與左右各 2 個扳機扣鎖、
   正面氣壓閥、三面 U 形把手、右側底部兩顆輪、蓋內蛋形泡棉＋四角方塊泡棉。
   ============================================================ */
const CASE = {W:673.1, D:674.1, H:397.5, iW:609.6, iD:609.6, iH:355.6, seam:318, railD:508};
const CAGE = (() => {
  const fc = (CASE.iD - CASE.railD) / 2;                  // 50.8，工具 derived 推算的前後淨空
  const w = PANEL_W + 56, h = 6 * U + 36, d = fc * 2 + CASE.railD;
  const y = (CASE.H - h) / 2;
  return {w, h, d, y, yBase:y + 18, zF:CASE.railD/2, zR:-CASE.railD/2, fc};
})();
const C_CASE = '#36393c';
function caseMat(){ return MATS.caseM || (MATS.caseM = texMat(canvasTex(200, 200, 3, x => { x.fillStyle = C_CASE; x.fillRect(0, 0, 200, 200); grain(x, 200, 200, 2.5, 71); }), 0.78, 0.05)); }
function caseMatT(op){ const m = caseMat().clone(); m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 0.95; return m; }

/* 水平圓角厚板：xz 平面圓角矩形往 +y 擠出（可帶洞） */
function hslab(parent, cx, y0, cz, w, d, h, r, bv, m, holes){
  const b = Math.min(bv || 0, h/2 - 0.01);
  const s = rrShape(w - 2*b, d - 2*b, Math.max(0.5, r - b));
  if (holes) for (const hp of holes) s.holes.push(hp);
  const g = new T3.ExtrudeGeometry(s, {depth:Math.max(0.01, h - 2*b), bevelEnabled:b > 0, bevelThickness:b, bevelSize:b, bevelSegments:3, curveSegments:10});
  g.translate(0, 0, b); g.rotateX(-Math.PI/2);
  const me = mesh(g, m); me.position.set(cx, y0, cz); parent.add(me); return me;
}
/* 圓角矩形框（外形減內形），垂直擠出 */
function hring(parent, y0, h, wo, dO, ro, wi, di, ri, m, bv){
  return hslab(parent, 0, y0, 0, wo, dO, h, ro, bv || 0, m, [rrHole(0, 0, wi, di, ri)]);
}

/* ---------- 扳機扣鎖（Trigger Latch）：在區域 +z 面上建，再轉到各面 ---------- */
function latch(parent, x, zFace, rotY, open){
  const g = new T3.Group(); g.position.set(x, 0, zFace).applyAxisAngle(new T3.Vector3(0, 1, 0), rotY); g.rotation.y = rotY; parent.add(g);   // 先轉再定位：側面的位置跟著轉
  const bm = mat('latchB', '#1d1f21', 0.55, 0.1);
  /* 箱身上的扣座 */
  rbox(g, 0, 262, -2, 50, 26, 8, 3, 1.5, bm);
  /* 鎖扣本體：鉸在扣座上，閉合時貼著箱面往上扣住蓋緣 */
  const piv = new T3.Group(); piv.position.set(0, 262, 6); g.add(piv);
  if (open) piv.rotation.x = 0.55;
  rbox(piv, 0, 40, 0, 44, 88, 9, 4, 1.6, bm);
  rbox(piv, 0, 82, -6, 44, 8, 12, 2, 1, bm);                       // 上緣勾住蓋唇的鉤
  for (const s of [-1, 1]) rbox(piv, s * 19.5, 40, 9, 5, 80, 3, 1.5, 0.8, bm);   // 兩側加強肋
  /* TSA 鎖芯、紅色指示窗與字 */
  const f = {g:piv, X:u => u, Y:v => v};
  cylZ(piv, 0, 52, 9, 6.2, 2, M.nickel(), 28);
  disc({g:piv, X:u => u, Y:v => v}, 0, 52, 4.6, faceMat('tsaKey', 4.6, x => { circ(x, 0, 0, 4.6, '#b8bcc0'); x.fillStyle = '#2a2b2c'; x.fillRect(-0.7, -3, 1.4, 6); circ(x, 0, -2.6, 1.1, '#2a2b2c'); }, 0.35, 0.9), 11.05);
  cylZ(piv, 0, 37, 9, 2.6, 1.2, mat('tsaRed', '#d4262b', 0.4, 0), 20);
  decal(f, 0, 30, 14, 5, texMat(canvasTex(14, 5, 30, x => { x.fillStyle = 'rgba(0,0,0,0)'; txt(x, 'TSA 002', 7, 2.6, 2.2, {font:FONT.hel, color:'#c9cbcd', weight:700}); }), 0.5, 0, {transparent:true}), 9.05);
  /* 扳機（下緣的按壓片） */
  rbox(piv, 0, 6, 4, 30, 10, 7, 2, 1, mat('trig', '#141516', 0.5, 0));
  return g;
}
/* U 形把手：兩個鉸座＋放下的握把（肋紋包膠） */
function handle(parent, x, zFace, rotY, span){
  const g = new T3.Group(); g.position.set(x, 0, zFace).applyAxisAngle(new T3.Vector3(0, 1, 0), rotY); g.rotation.y = rotY; parent.add(g);   // 先轉再定位：側面的位置跟著轉
  const hm = mat('handleB', '#1b1c1e', 0.6, 0.05), gm = mat('grip', '#121314', 0.9, 0);
  const half = span / 2;
  /* 把手凹槽：略深色的內凹面 */
  box(g, -half + 6, 112, -1.5, span - 12, 132, 1.6, mat('pocket', '#2b2e31', 0.85, 0));
  for (const s of [-1, 1]){
    rbox(g, s * half, 222, 0, 34, 70, 18, 4, 2, hm);                 // 鉸座
    for (let k = 0; k < 4; k++) box(g, s * half - 13 + k*7.6, 196, 18, 3.4, 52, 2, hm);   // 鉸座上的直肋
    rbox(g, s * (half - 2), 160, 6, 20, 78, 12, 4, 2, hm);           // 把手臂
  }
  /* 握把 */
  rbox(g, 0, 124, 4, span + 18, 26, 16, 8, 3, hm);
  for (let k = -Math.floor(span/2/18); k <= Math.floor(span/2/18); k++) box(g, k*18 - 6, 113, 18.5, 12, 22, 2.2, gm);
  return g;
}

function buildCase(state){
  const g = new T3.Group();
  const op = state.shellOpacity;
  const cm = caseMatT(op);
  const inner = mat('caseInner', '#2b2d2f', 0.85, 0);
  const W = CASE.W, D = CASE.D, S = CASE.seam;
  const wo = 652, dO = 653, ro = 44;                                  // 主牆外形（扣鎖與把手另外凸出到 673/674）
  /* 箱底：底板＋底部裙邊 */
  hslab(g, 0, 0, 0, wo - 10, dO - 10, 24, ro, 8, cm);
  hring(g, 8, 26, wo + 4, dO + 4, ro + 2, wo - 30, dO - 30, ro - 14, cm, 3);
  /* 四面牆 */
  hring(g, 20, S - 20 - 24, wo, dO, ro, CASE.iW, CASE.iD, 14, cm, 0);
  /* 上緣唇（接縫帶） */
  hring(g, S - 26, 26, wo + 12, dO + 12, ro + 6, CASE.iW, CASE.iD, 14, cm, 4);
  /* 接縫帶上的短凹口（照片：蓋與箱交界上緣一排短槽） */
  const notchM = mat('notch', '#232527', 0.85, 0);
  for (const s of [-1, 1]) for (let k = -4; k <= 4; k++){
    if (Math.abs(k) === 4) continue;
    box(g, k*62 - 4, S - 20, s * (dO/2 + 6) - (s > 0 ? 1 : 0), 8, 14, 1.2, notchM);
    box(g, s * (wo/2 + 6) - (s > 0 ? 1 : 0), S - 20, k*62 - 4, 1.2, 14, 8, notchM);
  }
  /* 牆面直肋：靠四角兩道 */
  for (const s of [-1, 1]) for (const t of [-1, 1]){
    box(g, s*286 - 4, 34, t*(dO/2) - (t > 0 ? 0 : 4), 8, S - 64, 4, cm);
    box(g, s*(wo/2) - (s > 0 ? 0 : 4), 34, t*286 - 4, 4, S - 64, 8, cm);
  }
  /* 內壁顏色：裡面看起來略淺的塑膠 */
  box(g, -CASE.iW/2, 21, -CASE.iD/2, CASE.iW, 1, CASE.iD, inner);
  /* 扣鎖：正面 2、左右各 2（左側個數照片未拍全，比照右側，④） */
  const latches = [];
  for (const s of [-1, 1]) latches.push(latch(g, s * 250, dO/2 + 2, 0, state.lid !== 'closed'));
  for (const zz of [-250, 250]){ latches.push(latch(g, -zz, wo/2 + 2, Math.PI/2, state.lid !== 'closed')); latches.push(latch(g, zz, wo/2 + 2, -Math.PI/2, state.lid !== 'closed')); }
  /* 把手：正面、左、右 */
  handle(g, 0, dO/2 + 1, 0, 250);
  handle(g, 0, wo/2 + 1, Math.PI/2, 190);
  handle(g, 0, wo/2 + 1, -Math.PI/2, 190);
  /* 氣壓平衡閥：正面中央、接縫下方 */
  const vg = makeFace(g, 0, 0, 0, 0, dO/2 + 1);
  vg.X = u => u; vg.Y = v => v;
  cylZ(vg.g, 0, 288, 0, 15, 2.5, mat('valveB', '#1e2022', 0.6, 0), 36);
  knob(vg, 0, 288, 11.5, 7, {cap:'plain', taper:0.92});
  /* 掛鎖環：四個角、接縫高度，金屬片帶孔 */
  for (const sx of [-1, 1]) for (const sz of [-1, 1]){
    const lg = new T3.Group(); lg.position.set(sx * (wo/2 + 8), S - 4, sz * (dO/2 - 30)); g.add(lg);
    for (const dy of [-7, 7]){
      const sh = rrShape(16, 11, 2); sh.holes.push(circlePath(3, 0, 3));
      const geo = new T3.ExtrudeGeometry(sh, {depth:2.4, bevelEnabled:false}); geo.rotateY(sx > 0 ? 0 : Math.PI);
      const me = mesh(geo, M.nickel()); me.position.set(0, dy, 0); me.rotation.x = Math.PI/2; lg.add(me);
    }
  }
  /* 輪子：右側底部前後兩角（軸沿 z），嵌在輪罩裡 */
  for (const sz of [-1, 1]){
    rbox(g, wo/2 - 34, 40, sz * (dO/2 - 46) - 22, 60, 72, 44, 8, 3, mat('wheelWell', '#1f2123', 0.8, 0));
    const wg = new T3.Group(); wg.position.set(wo/2 - 18, 31, sz * (dO/2 - 46)); g.add(wg);
    const tire = mesh(new T3.CylinderGeometry(31, 31, 26, 36), M.rubber()); tire.rotation.x = Math.PI/2; wg.add(tire);
    const hub = mesh(new T3.CylinderGeometry(16, 16, 27, 24), mat('hub', '#2c2e30', 0.5, 0.2)); hub.rotation.x = Math.PI/2; wg.add(hub);
    const cap = mesh(new T3.CylinderGeometry(5, 5, 28, 16), M.nickel()); cap.rotation.x = Math.PI/2; wg.add(cap);
  }
  /* 伸縮拉桿收起時的握把（右側上緣，④：照片沒拍到拉桿位置） */
  rbox(g, wo/2 + 3, S - 46, -48, 10, 22, 96, 6, 2, mat('pullH', '#191a1c', 0.6, 0)).rotation.y = Math.PI/2;
  /* 底部腳墊 */
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) hslab(g, sx*250, -2, sz*250, 60, 60, 4, 10, 1, M.rubber());
  /* PE 泡棉：箱底墊、左右側墊（框與牆之間 35.5 mm） */
  const foamM = MATS.foam || (MATS.foam = texMat(canvasTex(120, 120, 4, x => { x.fillStyle = '#2f3134'; x.fillRect(0, 0, 120, 120); grain(x, 120, 120, 6, 72); }), 0.97, 0));
  const fl = (CASE.H - CASE.iH) / 2;
  box(g, -CASE.iW/2 + 1, fl, -CASE.iD/2 + 1, CASE.iW - 2, CAGE.y - fl, CASE.iD - 2, foamM);
  for (const s of [-1, 1]) box(g, s > 0 ? CAGE.w/2 + 0.5 : -CASE.iW/2 + 1, CAGE.y, -CASE.iD/2 + 1, (CASE.iW - CAGE.w)/2 - 1.5, S - 10 - CAGE.y, CASE.iD - 2, foamM);
  /* 上蓋：以後緣為軸 */
  const lidPiv = new T3.Group(); lidPiv.position.set(0, S, -dO/2 - 6); g.add(lidPiv);
  const lid = new T3.Group(); lid.position.set(0, 0, dO/2 + 6); lidPiv.add(lid);
  const LH = CASE.H - S;
  hring(lid, 0, LH - 10, wo + 12, dO + 12, ro + 6, CASE.iW, CASE.iD, 14, cm, 4);
  hslab(lid, 0, LH - 14, 0, wo + 12, dO + 12, 14, ro + 6, 6, cm);
  /* 蓋頂略凸的平台 */
  hslab(lid, 0, LH - 2, 0, wo - 70, dO - 70, 4, 30, 1.5, cm);
  /* 蓋內密封條（白色）與蛋形泡棉＋四角方塊 */
  hring(lid, -1, 3, CASE.iW + 14, CASE.iD + 14, 18, CASE.iW + 2, CASE.iD + 2, 14, mat('gasket', '#d9d7cf', 0.8, 0));
  const egg = MATS.egg || (MATS.egg = (() => {
    const t = canvasTex(60, 60, 10, x => {
      x.fillStyle = '#1f2123'; x.fillRect(0, 0, 60, 60);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){
        const cx = 7.5 + i*15 + (j % 2 ? 7.5 : 0), cy = 7.5 + j*15;
        const gr = x.createRadialGradient(cx - 2, cy - 2, 0.5, cx, cy, 7.5); gr.addColorStop(0, '#45484c'); gr.addColorStop(1, '#16171a');
        x.fillStyle = gr; x.beginPath(); x.arc(cx % 60, cy, 7.4, 0, Math.PI*2); x.fill();
      }
      grain(x, 60, 60, 4, 73);
    }, {});
    t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(10, 10);
    return texMat(t, 0.97, 0, {bumpMap:t, bumpScale:6});
  })());
  box(lid, -CASE.iW/2 + 2, LH - 14 - 34, -CASE.iD/2 + 2, CASE.iW - 4, 34, CASE.iD - 4, egg);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(lid, sx*(CASE.iW/2 - 2) - (sx > 0 ? 70 : 0), LH - 14 - 34 - 26, sz*(CASE.iD/2 - 2) - (sz > 0 ? 70 : 0), 70, 26, 70, foamM);
  /* 一體成型鉸鏈：後緣 5 節 */
  for (let k = -2; k <= 2; k++){
    const hk = mesh(new T3.CylinderGeometry(9, 9, 70, 20), cm); hk.rotation.z = Math.PI/2; hk.position.set(k*120, 0, 0); lidPiv.add(hk);
  }
  lidPiv.rotation.x = state.lid === 'open' ? -1.92 : 0;
  lid.visible = state.lid !== 'off';
  lidPiv.children.forEach(c => { if (c !== lid) c.visible = true; });
  g.userData = {lidPiv, latches};
  return g;
}

/* ---------- 機架框（射出成型：頂板、X 肋底盤、四根立柱軌） ---------- */
let railTexF = null;
function railHoleTex(){
  if (railTexF) return railTexF;
  const Hh = 6 * U;
  railTexF = canvasTex(22, Hh, 10, x => {
    x.fillStyle = '#1c1e20'; x.fillRect(0, 0, 22, Hh); grain(x, 22, Hh, 2, 74);
    for (let k = 0; k < 6; k++) for (const o of [6.35, 22.225, 38.1]){
      const cy = Hh - (k*U + U - o);
      circ(x, 11, cy, 2.7, '#050505'); circ(x, 11, cy, 2.7, null, '#5a5d61', 0.35);
      x.strokeStyle = 'rgba(160,160,160,.35)'; x.lineWidth = 0.25; for (let a = 0; a < 3; a++){ x.beginPath(); x.arc(11, cy, 2.1 - a*0.3, a, a + 2.2); x.stroke(); }
    }
    /* U 界線刻痕 */
    for (let k = 1; k < 6; k++){ x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(1, Hh - k*U - 0.2, 4, 0.4); }
  });
  return railTexF;
}
function buildCage(){
  const g = new T3.Group();
  const pm = mat('cagePlastic', '#1d1f21', 0.72, 0.02);
  const c = CAGE;
  /* 底盤 */
  hslab(g, 0, c.y, 0, c.w, c.d, 4, 18, 1, pm);
  hring(g, c.y, 18, c.w, c.d, 18, c.w - 10, c.d - 10, 14, pm, 1);
  hring(g, c.y + 2, 14, c.w - 80, c.d - 80, 10, c.w - 88, c.d - 88, 8, pm, 0);
  const diag = Math.hypot(c.w - 20, c.d - 20), ang = Math.atan2(c.d - 20, c.w - 20);
  for (const s of [-1, 1]){ const rb = boxC(g, 0, c.y + 9, 0, diag, 14, 6, pm); rb.rotation.y = s * ang; }
  boxC(g, 0, c.y + 9, 0, 6, 14, c.d - 10, pm); boxC(g, 0, c.y + 9, 0, c.w - 10, 14, 6, pm);
  /* 頂板（獨立成一組，介面可隱藏，方便從上方看箱內） */
  const top = new T3.Group(); g.add(top); g.userData.top = top;
  hslab(top, 0, c.y + c.h - 6, 0, c.w, c.d, 6, 18, 1.5, pm);
  hring(top, c.y + c.h - 16, 12, c.w, c.d, 18, c.w - 10, c.d - 10, 14, pm, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]){
    const b = mesh(geoKey('boss', () => new T3.CylinderGeometry(8, 9, 3, 24)), pm); b.position.set(sx*(c.w/2 - 24), c.y + c.h + 1.5, sz*(c.d/2 - 24)); top.add(b);
  }
  /* 立柱軌：孔面寬 22（孔心 ±232.55）＋外側腹板 */
  const railM = texMat(railHoleTex(), 0.7, 0.05);
  const Hh = 6 * U, y0 = c.yBase;
  for (const sx of [-1, 1]) for (const [zf, dir] of [[c.zF, 1], [c.zR, -1]]){
    const geo = new T3.BoxGeometry(22, Hh, 4);
    const mats = [pm, pm, pm, pm, dir > 0 ? railM : pm, dir > 0 ? pm : railM];
    const r = mesh(geo, mats); r.position.set(sx*232.55, y0 + Hh/2, zf - dir*2); g.add(r);
    box(g, sx*243.5 - (sx > 0 ? 0 : 4), y0, dir > 0 ? zf - 34 : zf, 4, Hh, 34, pm);   // 腹板
    /* 立柱上下的底座塊 */
    boxC(g, sx*237, c.y + 18 + 1, zf - dir*14, 32, 4, 34, pm);
    boxC(top, sx*237, c.y + c.h - 16 - 2, zf - dir*14, 32, 4, 34, pm);
  }
  return g;
}
