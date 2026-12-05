/* ============================================================
   內部走線（2026-12-04 討論的方案，示意，④）
   - StageCONNECT：WING → DN4816-I SLAVE；DN4816-I MASTER → DN4816-O SLAVE，往左側出線。
     四個線頭都是 Switchcraft AAA LP 低矮型（AAA3FBLP／AAA3MBLP），兩條線都是 Cordial CDMX 1（12-05 定案）。
   - 供電：DN4816-I 由 WING 的 StageCONNECT 供電；DN4816-O 自備 12 V 變壓器（DC 座在第 5U，間隙 133 mm）。
   - PL-PLUS C 只用背板右半的第二組插座，低矮型直角插頭朝下出線；左半三個寬插座空著（正對 StageCONNECT）。
   - 變壓器三顆（DN4816-O、MI-909T ×2）用 Dual Lock 貼在機架框底部（他 12-05 說明），線走右側通道。
   - 路由器 TP-Link TL-WR3002X（12-05 加入）：同樣用 Dual Lock 貼在底部、放左前方，只接 WING。
     LAN 孔一條短跳線到 WING 背板網路孔；電源是原廠 USB-C 充電頭插 PL-PLUS C 背板第 8 孔。
     為了讓出位置：MI-909T 第二顆的變壓器移到 WING 背板前的後排，WING 電源線改貼底板走、從前方勾回 IEC 插頭。
   raXlr（Neutrik RX 直角頭，照型錄外形圖）12-05 起不再使用，保留供比較。
   ============================================================ */
const WM = {
  sc:   () => mat('wSC', '#34506b', 0.55, 0.05),     // StageCONNECT 線：灰藍外被
  pw:   () => mat('wPW', '#141516', 0.72, 0),        // 電源線
  dc:   () => mat('wDC', '#1b1c1d', 0.62, 0),        // DC 線
  xlr:  () => mat('wXlr', '#141516', 0.38, 0.65),    // Neutrik 黑色金屬殼
  boot: () => mat('wBoot', '#0d0e0f', 0.85, 0),
  plug: () => mat('wPlug', '#18191a', 0.6, 0),
  brick:() => mat('wBrick', '#1c1d1f', 0.5, 0.05),
  dl:   () => mat('wDL', '#0e0f10', 0.95, 0),         // Dual Lock：黑色蘑菇頭扣件
  dlSeam:() => mat('wDLs', '#050505', 1, 0),
  net:  () => mat('wNet', '#6f8a5b', 0.6, 0),          // 網路跳線：顏色只為了在圖上和電源線分開，不是實物顏色④
  rt:   () => mat('wRt', '#18191b', 0.55, 0.05),       // TL-WR3002X 機身：霧面黑塑膠
  rjClear:() => mat('wRjC', '#cfd8dc', 0.15, 0, {opacity:0.55}),
};
/* Dual Lock 扣合後總厚 5.7 mm（3M SJ3550 規格表 0.23 in ±15%，3M 產品頁 5.8 mm①）；他用的確切型號未問（④） */
const DL_T = 5.7;
/* 底板上方可貼東西的高度：X 形肋與內圈肋頂面（buildCage：c.y + 2 + 14） */
const RIB_TOP = CAGE.y + 16;
/* 一對 Dual Lock 條（25.4 mm 寬），貼在物件底面：g 的 y=0 是物件底面 */
function dualLock(g, xs, z0, len){
  for (const sx of xs){
    box(g, sx - 12.7, -DL_T, z0, 25.4, DL_T, len, WM.dl());
    box(g, sx - 12.75, -DL_T / 2 - 0.25, z0 - 0.05, 25.5, 0.5, len + 0.1, WM.dlSeam());   // 兩片扣合的接縫
  }
}
/* 把某台器材背板上的 (u, v, 凸出量) 換成走線群組的座標；n 為背板朝外的法向量 */
function rearAnchor(dev, u, v, ref){
  const r = dev.userData.rear;
  const a = new T3.Vector3(r.X(u), r.Y(v), 0), b = new T3.Vector3(r.X(u), r.Y(v), 1);
  r.g.localToWorld(a); r.g.localToWorld(b); ref.worldToLocal(a); ref.worldToLocal(b);
  return {p:a, n:b.sub(a).normalize()};
}
/* 群組座標系：x＝出線方向 e、y＝n × e、z＝背板法向 n */
function orientG(parent, p, n, e){
  const g = new T3.Group(), up = new T3.Vector3().crossVectors(n, e);
  g.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(e, up, n)); g.position.copy(p); parent.add(g); g.updateMatrix();
  return g;
}
const toParent = (g, x, y, z) => new T3.Vector3(x, y, z).applyMatrix4(g.matrix);
function sideCyl(g, x0, len, r0, r1, z, m){       // 沿區域 x 軸的錐形圓柱（尾套）
  const c = mesh(new T3.CylinderGeometry(r1, r0, len, 20), m); c.rotation.z = -Math.PI/2; c.position.set(x0 + len/2, 0, z); g.add(c); return c;
}
/* 直角 XLR 頭（Neutrik RX 系列，型錄 XLR Cable Connectors p.5 外形圖①）：
   NC3FRX 母頭插入段 ⌀15.8、高 41.0；NC3MRX 公頭插入段 ⌀19、高 38.5；兩者機身 ⌀20.4、長 69.3（從插入段背側量到尾套端）。
   插進面板座的深度取 12 mm（④），所以露出高度＝型錄高 − 12。機身是圓筒、轉角圓弧，母頭背側有解鎖片。 */
function raXlr(parent, A, e, ring, sex){
  const g = orientG(parent, A.p, A.n, e), fem = sex !== 'M';
  const rs = fem ? 7.9 : 9.5, R = 10.2, zc = (fem ? 41.0 : 38.5) - 12 - R, xEnd = 69.3 - rs;
  cylZ(g, 0, 0, 0, rs, zc, WM.xlr(), 28);                                   // 插入段（露出部分）
  const elbow = mesh(new T3.SphereGeometry(R, 24, 16), WM.xlr()); elbow.position.set(0, 0, zc); g.add(elbow);   // 圓弧轉角
  sideCyl(g, 0, 29, R, R, zc, WM.xlr());                                    // 圓筒機身
  if (fem) box(g, -rs - 1.4, -3, zc - 14, 1.6, 6, 9, mat('wLatch', '#6d7175', 0.35, 0.9));   // 解鎖片（背側）
  const rg = mesh(new T3.CylinderGeometry(R + 0.3, R + 0.3, 3, 24), mat('ring' + ring, ring, 0.5, 0)); rg.rotation.z = Math.PI/2; rg.position.set(30.5, 0, zc); g.add(rg);
  sideCyl(g, 32, xEnd - 32, R - 0.4, 6.6, zc, WM.boot());                   // 夾頭式尾套
  for (const k of [0, 1, 2]) sideCyl(g, 37 + k * 7, 1.2, R - 0.8 - k * 0.9, R - 0.8 - k * 0.9, zc, mat('wBootGroove', '#060607', 0.8, 0));
  return {end:toParent(g, xEnd, 0, zc), dir:toParent(g, xEnd + 15, 0, zc)};
}
/* Switchcraft AAA LP 低矮型頭（原廠圖面 AAA_M_LP／AAA_F_LP_SERIES Rev C①），從插合面量起：
   公頭 AAA3MBLP：外殼 ⌀18.9 長 14.0、握把 ⌀19.7（滾花）到 28.5、應力消除環 ⌀15.1 到 35.6。
   母頭 AAA3FBLP：外殼 ⌀15.8 長 21.2（上方解鎖片，含片總高 22.0）、握把 ⌀19.7 到 35.7、應力消除環 ⌀15.1 到 42.8。
   線從應力消除環側面出（孔 ⌀5.46），出線方向可轉 360°②。插入深度取 12 mm（④）。e 為出線方向（垂直背板）。 */
function aaaLP(parent, A, e, sex){
  const g = orientG(parent, A.p, A.n, e), INS = 12, fem = sex === 'F';
  const hL = fem ? 21.2 : 14.0, hR = fem ? 7.9 : 9.45, gEnd = fem ? 35.7 : 28.5, zc = gEnd + 3.55 - INS;
  cylZ(g, 0, 0, 0, hR, hL - INS, WM.xlr(), 28);                                      // 外殼露出段
  if (fem) rbox(g, 0, hR + 1.2, hL - INS - 7, 5.2, 2.6, 6, 1.0, 0.4, mat('wLatchAAA', '#2a2c2e', 0.5, 0.4));   // 解鎖片
  cylZ(g, 0, 0, hL - INS, 9.85, gEnd - hL, texMat(knurl(), 0.6, 0.05), 32);          // 滾花握把
  cylZ(g, 0, 0, gEnd - INS, 7.55, 7.1, WM.boot(), 24);                               // 應力消除環
  sideCyl(g, 5.5, 4.5, 3.0, 2.7, zc, WM.boot());                                     // 側出線口
  return {end:toParent(g, 10, 0, zc), dir:toParent(g, 20, 0, zc)};
}
/* 低矮型直角美規插頭（厚約 19 mm），回傳出線點 */
function raNema(parent, A, e){
  const g = orientG(parent, A.p, A.n, e);
  rbox(g, 3, 0, 0, 34, 28, 19, 5, 2.2, WM.plug());
  sideCyl(g, 20, 13, 5.2, 3.8, 9.5, WM.boot());
  return {end:toParent(g, 33, 0, 9.5), dir:toParent(g, 48, 0, 9.5)};
}
/* 直頭 DC 插頭（鎖定式有螺紋環），回傳出線點 */
function dcPlug(parent, A, locking){
  const e = Math.abs(A.n.y) < 0.9 ? new T3.Vector3(0, 1, 0) : new T3.Vector3(1, 0, 0);
  const g = orientG(parent, A.p, A.n, e);
  let z = 0;
  if (locking){ cylZ(g, 0, 0, 0, 7.4, 9, texMat(knurl(), 0.35, 0.9), 28); z = 9; }
  cylZ(g, 0, 0, z, 5.6, 16, WM.plug(), 24); z += 16;
  cylZ(g, 0, 0, z, 4.4, 12, WM.boot(), 20, 2.6); z += 12;
  return {end:toParent(g, 0, 0, z), dir:toParent(g, 0, 0, z + 14)};
}
/* IEC C13 直頭（插 WING 的 C14 座） */
function c13Plug(parent, A){
  const g = orientG(parent, A.p, A.n, new T3.Vector3(0, 1, 0));
  rbox(g, 0, 0, 0, 23, 17, 30, 3, 1.5, WM.plug());
  rbox(g, 0, 0, 30, 19, 14, 10, 4, 1.5, WM.plug());
  cylZ(g, 0, 0, 40, 5.2, 14, WM.boot(), 20, 3.8);
  return {end:toParent(g, 0, 0, 54), dir:toParent(g, 0, 0, 70)};
}
/* 線：從插頭出線點沿出線方向帶一段，再經過各轉折點 */
let PEND = null;          // buildWiring 期間收集所有線，最後一起做擠壓
function cableRun(parent, from, pts, r, m, to){
  const all = [from.end, from.dir, ...pts.map(p => new T3.Vector3(...p))];
  if (to) all.push(to.dir, to.end);
  const c = new T3.CatmullRomCurve3(all, false, 'centripetal');
  if (PEND) { PEND.push({parent, c, r, m, fix0: from.end.distanceTo(from.dir) + 3, fix1: to ? to.end.distanceTo(to.dir) + 3 : 0}); return; }
  parent.add(mesh(new T3.TubeGeometry(c, Math.max(80, all.length * 26), r, 10), m));
}
/* 線材擠壓（12-05）：手排的控制點在右側通道會讓幾條線互相穿過（最深 7 mm）。真實的線會被彼此、機殼與底板推開後貼在一起。
   做法：每條線按 3 mm 取樣，插頭直出段固定不動；反覆做 (1) 輕度平滑 (2) 線與線推開到半徑和＋0.4 mm
   (3) 推出變壓器、路由器外殼 (4) 不低於底板肋條頂。網格分桶，11 條線約 30 ms。 */
function settleCables(list, boxes, floorY){
  const P = list.map(o => {
    const L = o.c.getLength(), n = Math.max(40, Math.round(L / 3)), step = L / n;
    return {o, pts: o.c.getSpacedPoints(n), a: Math.min(n, Math.ceil(o.fix0 / step)), b: Math.max(0, n - Math.ceil(o.fix1 / step))};
  });
  const C = 12, K = (x, y, z) => (Math.floor(x / C) + 512) * 1048576 + (Math.floor(y / C) + 512) * 1024 + (Math.floor(z / C) + 512);
  const tmp = new T3.Vector3();
  for (let it = 0; it < 36; it++){
    for (const q of P) for (let i = Math.max(1, q.a); i <= Math.min(q.pts.length - 2, q.b); i++){
      const p = q.pts[i], u = q.pts[i - 1], w = q.pts[i + 1];
      p.set(p.x * 0.6 + (u.x + w.x) * 0.2, p.y * 0.6 + (u.y + w.y) * 0.2, p.z * 0.6 + (u.z + w.z) * 0.2);
    }
    const grid = new Map();
    P.forEach((q, ci) => q.pts.forEach((p, i) => { const k = K(p.x, p.y, p.z); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(ci, i); }));
    P.forEach((q, ci) => q.pts.forEach((p, i) => {
      const fi = i < q.a || i > q.b, cx = Math.floor(p.x / C), cy = Math.floor(p.y / C), cz = Math.floor(p.z / C);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++){
        const a = grid.get((cx + dx + 512) * 1048576 + (cy + dy + 512) * 1024 + (cz + dz + 512)); if (!a) continue;
        for (let t = 0; t < a.length; t += 2){
          const cj = a[t]; if (cj <= ci) continue;
          const Q = P[cj], j = a[t + 1], p2 = Q.pts[j], fj = j < Q.a || j > Q.b;
          if (fi && fj) continue;
          const need = q.o.r + Q.o.r + 0.4; tmp.subVectors(p, p2); const d = tmp.length();
          if (d >= need) continue;
          if (d < 1e-6) tmp.set(0, 1, 0); else tmp.multiplyScalar(1 / d);
          const push = need - d, sa = fi ? 0 : fj ? 1 : 0.5, sb = fj ? 0 : fi ? 1 : 0.5;
          p.addScaledVector(tmp, push * sa); p2.addScaledVector(tmp, -push * sb);
        }
      }
    }));
    for (const q of P) for (let i = q.a; i <= q.b; i++){
      const p = q.pts[i], r = q.o.r + 0.3;
      if (p.y < floorY + r) p.y = floorY + r;
      for (const b of boxes){
        if (p.x <= b[0] - r || p.x >= b[3] + r || p.y <= b[1] - r || p.y >= b[4] + r || p.z <= b[2] - r || p.z >= b[5] + r) continue;
        const o = [p.x - (b[0] - r), (b[3] + r) - p.x, (b[4] + r) - p.y, (b[5] + r) - p.z, p.z - (b[2] - r)];
        const m = Math.min(...o), k = o.indexOf(m);
        if (k === 0) p.x -= m; else if (k === 1) p.x += m; else if (k === 2) p.y += m; else if (k === 3) p.z += m; else p.z -= m;
      }
    }
  }
  for (const q of P) q.o.parent.add(mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(q.pts, false, 'centripetal'), Math.round(q.pts.length * 1.5), q.o.r, 10), q.o.m));
}
/* 變壓器：DN4816-O 原廠附 12V 2.5A 30W，料號 000-DVZ02-00010，黑殼白字標籤（③）；
   MI-909T 原廠附 12~15V 0.5A（①手冊）。Midas 外型照 Sweetwater 附件照（②）；MIPRO 沒有照片，外殼依瓦數級距推定（④），
   30W 約 105×48×32、6W 約 72×44×28；+x 端面是 C8 八字 AC 插座（插著 C7 頭）與 DC 出線尾套。 */
function brick(parent, cx, cz, kind){
  const big = kind === 'midas', sc = kind === 'sc16';   // sc16：SC16-I 選項的 12 V 2.5 A 變壓器，外形推定④
  const y0 = RIB_TOP + DL_T, W = big ? 105 : sc ? 98 : 72, H = big ? 32 : sc ? 30 : 28, D = big ? 48 : 44;
  const g = new T3.Group(); g.position.set(cx, y0, cz); parent.add(g);
  rbox(g, 0, H/2, -D/2, W, H, D, big ? 6 : 5, 2.2, WM.brick());
  /* 上下殼接縫 */
  box(g, -W/2 + 1.5, H*0.42, -D/2 - 0.05, W - 3, 0.6, D + 0.1, mat('brickSeam', '#0b0c0d', 0.8, 0));
  const LW = big ? 72 : sc ? 62 : 50, LH = big ? 34 : 32;
  const lab = texMat(canvasTex(LW, LH, 16, x => {
    x.fillStyle = '#1c1d1f'; x.fillRect(0, 0, LW, LH);
    const c = '#e4e5e6', t = (s, v, cap, w) => w ? txtFit(x, s, LW/2, v, cap, w, {color:c}) : txt(x, s, LW/2, v, cap / 0.72, {font:FONT.hel, color:c, weight:500});
    rrect(x, LW/2, LH/2, LW - 4, LH - 4, 1.5, null, '#8a8d90', 0.35);
    if (big){ t('SWITCHING POWER ADAPTER', 7, 2.4, 52); t('P/N 000-DVZ02-00010', 13, 2.0); t('INPUT: 100-240V~ 50/60Hz 0.8A', 19, 1.8); t('OUTPUT: 12V ⎓ 2.5A  30W', 25, 2.2, 50); }
    else if (sc){ t('SWITCHING ADAPTER', 8, 2.4, 44); t('INPUT: 100-240V~ 50/60Hz 1.0A', 15, 1.8); t('OUTPUT: 12V ⎓ 2.5A  30W', 22, 2.2, 48); }
    else { t('SWITCHING ADAPTER', 8, 2.4, 38); t('INPUT: 100-240V~ 50/60Hz', 15, 1.8); t('OUTPUT: 12-15V ⎓ 0.5A', 22, 2.2, 38); }
  }), 0.6, 0);
  /* Midas 原廠變壓器頂面素面、只有一顆小燈，銘牌在底面（Sweetwater 附件照②）；MIPRO 外型仍是推定④ */
  if (!big){ const pl = mesh(geoKey('brickLab' + kind, () => new T3.PlaneGeometry(LW, LH)), lab, false); pl.rotation.x = -Math.PI/2; pl.position.set(-W*0.06, H + 0.05, 0); g.add(pl); }
  else { const lamp = mesh(new T3.CylinderGeometry(1.1, 1.1, 0.4, 12), mat('brickLamp', '#1e2022', 0.35, 0.1)); lamp.position.set(-W/2 + 7, H + 0.1, D/2 - 9); g.add(lamp); }
  /* +x 端面：C8 八字插座（凹座）＋插著的 C7 頭；DC 出線尾套 */
  const ink = mat('brickInlet', '#060607', 0.7, 0);
  const az = big ? 0 : -10;   // Midas 的 C8 在端面正中
  box(g, W/2 - 0.8, H/2 - 4, az - 5, 1.0, 8, 10, ink);
  box(g, W/2, H/2 - 3.6, az - 4.6, 9, 7.2, 9.2, WM.boot());
  const s2 = mesh(new T3.CylinderGeometry(2.6, 3.4, 8, 16), WM.boot()); s2.rotation.z = -Math.PI/2; s2.position.set(W/2 + 10, H/2, az); g.add(s2);
  /* DC 出線：Midas 從 C8 插座的另一端出（附件照②），MIPRO 推定同側④ */
  const dx = big ? -1 : 1;
  const s1 = mesh(new T3.CylinderGeometry(2.6, 4.4, 13, 18), WM.boot()); s1.rotation.z = -dx * Math.PI/2; s1.position.set(dx * (W/2 + 6), H/2, big ? 0 : 8); g.add(s1);
  /* 底面兩條 Dual Lock 貼在機架框底部（12-05 他說明；原本畫的束帶拿掉） */
  dualLock(g, big ? [-28, 28] : [-18, 18], -D/2 + 4, D - 8);
  g.updateMatrix();
  const dcEnd = new T3.Vector3(dx * (W/2 + 12), H/2, big ? 0 : 8).applyMatrix4(g.matrix), acEnd = new T3.Vector3(W/2 + 12, H/2, az).applyMatrix4(g.matrix);
  return {box:[cx - W/2, y0, cz - D/2, cx + W/2, y0 + H, cz + D/2], dc:{end:dcEnd, dir:dcEnd.clone().add(new T3.Vector3(dx * 16, 0, 0))}, ac:{end:acEnd, dir:acEnd.clone().add(new T3.Vector3(16, 0, 0))}};
}
/* 一個平面：local +z 朝外，u 從觀看者左邊量、v 從上緣量（和器材面板同一套慣例） */
function faceAt(parent, x, y, z, rotY, w, h){
  const fg = new T3.Group(); fg.position.set(x, y, z); fg.rotation.y = rotY; parent.add(fg);
  return {g:fg, w, h, X:u => u - w/2, Y:v => h/2 - v};
}
/* TP-Link TL-WR3002X（他 2025-12-20 在 PChome 購入，訂單 20251220332636）
   尺寸 104 × 90 × 28 mm：TP-Link 台灣頁 FAQ 與比較表、美國頁比較表①；台灣頁規格表另寫 10.5 × 9.13 × 3 cm，差 1～2 mm。
   各面配置照原廠快速安裝指南（7106511594 REV1.0.1）外觀圖①：
     格柵面：直條散熱格柵，中央一條 LED（藍：連線、紅：未連網）。
     接孔面：由左而右 USB-C 電源（5V⎓3A，接原廠 USB-C 充電頭）、USB 3.0、1 Gbps LAN、2.5 Gbps WAN（預設 WAN，可手動改 LAN）。
     兩側：一側 WPS/Reset 鍵＋ECO 三段開關（Boost／Balance／ECO）＋斜紋散熱條；另一側 tp-link 字樣＋斜紋散熱條＋microSD 槽。
     四面相鄰關係照台灣頁產品照①：microSD 那側夾在格柵面與接孔面之間。顏色照台灣頁主圖（黑）。
   推定（④）：哪一面是 104、哪一面是 90（取接孔面 104）；各接孔在面上的位置照外觀圖比例量，誤差約 2 mm；圓角半徑。 */
const RT = {W:104, D:90, H:28, R:14, BV:3.5};
function router(parent, cx, cz){
  const {W, D, H, R, BV} = RT, y0 = RIB_TOP + DL_T;
  const g = new T3.Group(); g.position.set(cx, y0, cz); parent.add(g);
  hslab(g, 0, 0, 0, W, D, H, R, BV, WM.rt());
  dualLock(g, [-30, 30], -D/2 + 8, D - 16);
  const FW = W - 2*R, FD = D - 2*R, FH = H - 2*BV;      // 平面部分：長面 76 × 21、短面 62 × 21
  const ink = '#9b9ea2', T = (x, s, u, v, sz, o) => txt(x, s, u, v, sz, Object.assign({font:FONT.hel, color:ink, weight:500}, o || {}));
  const panel = (x, w) => { x.fillStyle = '#18191b'; x.fillRect(0, 0, w, FH); rrect(x, w/2, FH/2, w - 0.8, FH - 1.6, (FH - 1.6)/2, '#121315', 'rgba(255,255,255,.07)', 0.3); };
  const slant = (x, u0, u1, v) => { for (let u = u0; u < u1; u += 1.7){ x.save(); x.translate(u, v); x.transform(1, 0, -0.5, 1, 0, 0); rrect(x, 0, 0, 0.8, 3.2, 0.3, '#050506'); x.restore(); } };
  /* 接孔面（-z，朝 WING）：u 從觀看者左邊量，也就是從 +x 端 */
  const pf = faceAt(g, 0, H/2, -D/2, Math.PI, W, H);
  const PU = {pwr:19, usb:38.2, lan:61.3, wan:81.7}, PV = 12.5;
  if (!FACE.rtPort) FACE.rtPort = texMat(canvasTex(FW, FH, 24, x => {
    panel(x, FW);
    const tu = u => u - R, tv = v => v - BV;
    rrect(x, tu(PU.pwr), tv(PV), 9.2, 3.6, 1.8, '#3a3c40'); rrect(x, tu(PU.pwr), tv(PV), 8.2, 2.6, 1.3, '#040405'); x.fillStyle = '#1e1f22'; x.fillRect(tu(PU.pwr) - 3.2, tv(PV) - 0.35, 6.4, 0.7);
    T(x, 'Power', tu(PU.pwr), tv(PV) + 4.6, 1.15); T(x, '5V ⎓ 3A', tu(PU.pwr), tv(PV) + 6.2, 1.0);
    T(x, 'USB 3.0', tu(PU.usb), tv(PV) + 5.2, 1.15); T(x, 'LAN', tu(PU.lan), tv(PV) + 8.4, 1.15); T(x, '2.5G WAN', tu(PU.wan), tv(PV) + 8.4, 1.15);
  }), 0.6, 0.05);
  decal(pf, W/2, H/2, FW, FH, FACE.rtPort, 0.03);
  rbox(pf.g, pf.X(PU.usb), pf.Y(PV), -0.2, 13.8, 6.4, 0.8, 0.5, 0.15, M.nickel());
  if (!FACE.rtUsb) FACE.rtUsb = texMat(canvasTex(12.6, 5.2, 40, x => { x.fillStyle = '#050505'; x.fillRect(0, 0, 12.6, 5.2); x.fillStyle = '#2f6fd6'; x.fillRect(1.2, 1.0, 10.2, 1.9); }), 0.45, 0.1);
  decal(pf, PU.usb, PV, 12.6, 5.2, FACE.rtUsb, 0.62);
  rj45(pf, PU.lan, PV); rj45(pf, PU.wan, PV);
  /* 格柵面（+z）：直條格柵，中央 LED */
  const gf = faceAt(g, 0, H/2, D/2, 0, W, H);
  if (!FACE.rtGrille) FACE.rtGrille = texMat(canvasTex(FW, FH, 20, x => {
    x.fillStyle = '#18191b'; x.fillRect(0, 0, FW, FH);
    for (let k = 0; k < 22; k++){ const u = 3.2 + k * 3.32; if (Math.abs(u - FW/2) < 1.4) continue; rrect(x, u, FH/2, 1.7, FH - 4, 0.85, '#060607'); }
  }), 0.6, 0.05);
  decal(gf, W/2, H/2, FW, FH, FACE.rtGrille, 0.03);
  const ledBar = led(gf, W/2, H/2, '#3d86ff', true, 1, 'sq'); ledBar.scale.set(0.55, 8, 1);
  /* microSD 側（+x）：觀看者左邊是格柵面 */
  const sf = faceAt(g, W/2, H/2, 0, Math.PI/2, D, H);
  if (!FACE.rtSd) FACE.rtSd = texMat(canvasTex(FD, FH, 24, x => {
    panel(x, FD);
    T(x, 'tp-link', 8.5, FH/2, 2.2, {weight:600});
    slant(x, 17, 41, FH/2);
    rrect(x, 44.5, FH/2, 2.2, 2.6, 0.3, null, ink, 0.25);
    rrect(x, 52.5, FH/2, 11.5, 2.4, 0.6, '#3a3c40'); rrect(x, 52.5, FH/2, 10.6, 1.4, 0.4, '#030304');
  }), 0.6, 0.05);
  decal(sf, D/2, H/2, FD, FH, FACE.rtSd, 0.03);
  /* WPS／ECO 側（-x）：觀看者左邊是接孔面 */
  const wf = faceAt(g, -W/2, H/2, 0, -Math.PI/2, D, H);
  if (!FACE.rtWps) FACE.rtWps = texMat(canvasTex(FD, FH, 24, x => {
    panel(x, FD);
    T(x, 'WPS  1s', 9.6, FH/2 - 1.2, 1.05, {align:'left'}); T(x, 'Reset 6s', 9.6, FH/2 + 1.0, 1.05, {align:'left'});
    T(x, 'Balance', 23.5, FH/2 - 3.0, 1.05); T(x, 'Boost', 19.2, FH/2 + 3.0, 1.0); T(x, 'ECO', 28.2, FH/2 + 3.0, 1.0);
    rrect(x, 23.5, FH/2, 11.5, 2.6, 1.3, '#050506', 'rgba(255,255,255,.12)', 0.2);
    slant(x, 33, 58, FH/2);
  }), 0.6, 0.05);
  decal(wf, D/2, H/2, FD, FH, FACE.rtWps, 0.03);
  cylZ(wf.g, wf.X(R + 5.2), wf.Y(H/2), 0, 1.9, 0.7, M.plastic(), 20);                       // WPS/Reset 鍵
  rbox(wf.g, wf.X(R + 23.5), wf.Y(H/2), 0, 3.4, 1.8, 1.0, 0.5, 0.2, mat('rtSw', '#8a8d91', 0.4, 0.3));   // ECO 開關撥桿（在 Balance）
  /* 頂面 TP-Link 標誌（亮面小圖示） */
  if (!FACE.rtTop) FACE.rtTop = texMat(canvasTex(10, 10, 40, x => {
    x.clearRect(0, 0, 10, 10); x.strokeStyle = '#3a3d41'; x.lineWidth = 1.1; x.lineCap = 'round';
    x.beginPath(); x.moveTo(3.4, 2.2); x.lineTo(3.4, 7.8); x.stroke();
    x.beginPath(); x.arc(5.6, 4.0, 1.9, Math.PI, Math.PI * 2.5); x.stroke();
  }), 0.25, 0.1, {transparent:true});
  const lg = mesh(geoKey('pl10x10', () => new T3.PlaneGeometry(10, 10)), FACE.rtTop, false); lg.rotation.x = -Math.PI/2; lg.position.set(0, H + 0.05, -6); g.add(lg);
  g.updateMatrix();
  const P = (u, v) => new T3.Vector3(W/2 - u, H - v, -D/2).applyMatrix4(g.matrix), n = new T3.Vector3(0, 0, -1);
  return {box:[cx - W/2, y0, cz - D/2, cx + W/2, y0 + H, cz + D/2], lan:{p:P(PU.lan, PV), n}, pwr:{p:P(PU.pwr, PV), n}};
}
/* RJ45 插頭（透明殼＋護套），插入後外露約 8 mm；回傳出線點 */
function rj45Plug(parent, A){
  const g = orientG(parent, A.p, A.n, new T3.Vector3(0, 1, 0));
  box(g, -4, -5.85, 0, 8, 11.7, 8, WM.rjClear());
  box(g, 4, -2.6, 0, 1.1, 5.2, 6.5, WM.rjClear());                       // 卡榫
  cylZ(g, 0, 0, 8, 4.4, 13, WM.net(), 18, 3.0);                           // 護套
  return {end:toParent(g, 0, 0, 21), dir:toParent(g, 0, 0, 35)};
}
/* USB-C 插頭（包覆射出外殼 12.4 × 6.6 ＋尾套）；回傳出線點 */
function usbCPlug(parent, A){
  const g = orientG(parent, A.p, A.n, new T3.Vector3(0, 1, 0));
  rbox(g, 0, 0, 0, 6.6, 12.4, 17, 3.0, 0.8, WM.plug());
  cylZ(g, 0, 0, 17, 2.6, 8, WM.boot(), 16, 2.1);
  return {end:toParent(g, 0, 0, 25), dir:toParent(g, 0, 0, 39)};
}
/* 原廠 USB-C 充電頭（快速安裝指南：Power 孔接包裝內附的 USB-C 充電器①；外形與尺寸查無，做成 34 × 40 × 28 的小方塊④）。
   插在 PL-PLUS C 背板第 8 孔，USB-C 孔在朝外那面；回傳 USB-C 孔的錨點 */
function charger(parent, A){
  const g = orientG(parent, A.p, A.n, new T3.Vector3(0, 1, 0));
  rbox(g, 0, 0, 0, 40, 34, 28, 5, 2, mat('wChg', '#1a1b1d', 0.55, 0));
  box(g, -1.6, -4.6, 27.8, 3.2, 9.2, 0.4, M.hole());
  return {p:toParent(g, 0, 0, 28), n:A.n};
}
/* 束線帶：套在通道裡幾條線外面 */
function tie(parent, x, y, z, r){
  const t = mesh(new T3.TorusGeometry(r, 1.3, 8, 28), mat('tie', '#101112', 0.6, 0)); t.rotation.x = Math.PI/2; t.position.set(x, y, z); parent.add(t);
}

function buildWiring(dev, ref){
  const g = new T3.Group(); ref.updateMatrixWorld(true); PEND = [];
  const wing = dev.wingrack, dnI = dev.dn4816i, dnO = dev.dn4816o, fur = dev.plplusc, pair = dev.mi909t2;
  const KR = 176 / 183, nx = new T3.Vector3(-1, 0, 0), dn = new T3.Vector3(0, -1, 0), up = new T3.Vector3(0, 1, 0);
  /* ---- StageCONNECT ---- */
  /* 12-05 定案：四個 StageCONNECT 線頭全部用 Switchcraft AAA LP 低矮型（母頭 AAA3FBLP、公頭 AAA3MBLP），兩條線都用 Cordial CDMX 1
     （110 Ω、外徑 4.5 mm①；AAA LP 線徑上限 5.2 mm②）。起因是 Neutrik 直角頭的橫臂約 60 mm，DN4816-I SLAVE 會撞到 50.3 mm 外的 MASTER 頭 */
  const wSC  = aaaLP(g, rearAnchor(wing, 220.7, 157.1 * KR, ref), up, 'F');      // WING 公座插母頭，往上出線
  const PT = dnI.userData.ports, SC16 = !!PT.dc;                                 // SC16-I 選項：CLIENT／HOST 取代 SLAVE／MASTER
  /* SC16-I：CLIENT 與 HOST 只隔 35.5 mm（DN4816-I 是 50.3），CLIENT 的 AAA LP 改成朝下出線、直接下到 WING；HOST 照舊往左 */
  const iSL  = aaaLP(g, rearAnchor(dnI, PT.slave[0], PT.slave[1], ref), SC16 ? dn : nx, 'M');  // DN4816-I SLAVE／SC16-I CLIENT（公頭）
  const iMA  = aaaLP(g, rearAnchor(dnI, PT.master[0], PT.master[1], ref), nx, 'F'); // DN4816-I MASTER／SC16-I HOST（母頭）
  const oSL  = aaaLP(g, rearAnchor(dnO, 269.0, 22.8, ref), nx, 'M');            // DN4816-O SLAVE（公頭）
  const yI = iSL.end.y, yO = oSL.end.y;
  /* WING → DN4816-I：往外拉離 WING 背板的接頭區，沿左側通道上到 DN4816-I，在離背板約 44 mm、比 SLAVE 中心高約 9 mm 處橫走，
     越過 MASTER 頭（露出 30.8 mm）上方後方，再彎回 SLAVE 的側出線口 */
  if (SC16){
    /* WING SC 公座 → SC16-I CLIENT：WING 接頭朝上、CLIENT 接頭朝下，中間一段幾乎垂直的線（在 DN4816-O 背板後方、PL-PLUS C 插頭前方） */
    cableRun(g, wSC, [[(wSC.dir.x * 2 + iSL.dir.x) / 3, wSC.dir.y + 40, (wSC.dir.z * 2 + iSL.dir.z) / 3], [(wSC.dir.x + iSL.dir.x * 2) / 3, iSL.dir.y - 50, (wSC.dir.z + iSL.dir.z * 2) / 3]], 2.25, WM.sc(), iSL);
  } else
  cableRun(g, wSC, [[4, 150, 150], [-40, 162, 168], [-130, 168, 172], [-205, 172, 160], [-244, 182, 128], [-254, 205, 92], [-254, 245, 58], [-252, 278, 40], [-244, yI + 6, 44], [-180, yI + 9, 45], [-110, yI + 8, 44], [-86, yI + 4, 34]], 2.25, WM.sc(), iSL);
  /* DN4816-I MASTER → DN4816-O SLAVE：左側通道下到第 5U */
  if (SC16)
    /* SC16-I HOST → DN4816-O SLAVE：往左出線，斜下到 DN4816-O SLAVE 左側再彎回側出線口 */
    cableRun(g, iMA, [[iMA.dir.x - 26, iMA.dir.y - 5, iMA.dir.z + 2], [-94, yO + 26, 78], [-100, yO + 8, 90], [oSL.dir.x - 16, yO + 1, oSL.dir.z - 4]], 2.25, WM.sc(), oSL);
  else
  cableRun(g, iMA, [[-205, yI, 61], [-238, yI - 8, 63], [-246, yI - 26, 64], [-244, yO + 12, 63], [-222, yO + 2, 61], [-185, yO, 59.5], [-110, yO + 2, 40]], 2.25, WM.sc(), oSL);
  /* ---- 第 6U：PL-PLUS C 背板右半四個插座，直角頭朝下 ---- */
  const fo = [229.0, 261.3, 293.5, 326.6].map(u => raNema(g, rearAnchor(fur, u, 21, ref), dn));
  /* ---- DC 插頭 ---- */
  const oDC = dcPlug(g, rearAnchor(dnO, 31.3, 27.5, ref), true);                         // DN4816-O 鎖定式 DC
  const [mA, mB] = pair.userData.pair;
  const mDC = [mA, mB].map(m => dcPlug(g, rearAnchor(m, 193.5, 20, ref), false));    // MI-909T ×2
  /* ---- WING 電源：C13 直頭 ---- */
  const wPW = c13Plug(g, rearAnchor(wing, 23.3, 150 * KR + 12, ref));
  /* ---- 第 1～4U 前方：三顆變壓器 ---- */
  const zB = 196;
  const bO = brick(g, 145, zB, 'midas');
  const bA = brick(g, 4, zB, 'mipro');
  /* MI-909T 第二顆的變壓器：12-05 起移到 WING 背板前的後排（x 20～92、z 92～136），左前方讓給路由器（位置是推定的④） */
  const bB = brick(g, SC16 ? 0 : 56, 114, 'mipro');
  /* SC16-I 選項：自備 12 V 2.5 A 變壓器（背板 DC 座①；變壓器外形推定④），貼在 WING 背板前的右後方；MI-909T 第二顆的變壓器往左挪到 x 0 */
  const bS = SC16 ? brick(g, 152, 118, 'sc16') : null;
  /* ---- 路由器 TL-WR3002X：左前方，接孔面朝 WING；LAN 孔對齊 WING 右邊網路孔的 x（位置是推定的④） ---- */
  const rt = router(g, -131.1, 210);
  const rLan = rj45Plug(g, rt.lan), rPw = usbCPlug(g, rt.pwr);
  /* WING 背板 CONTROL/AUDIO NETWORK 兩個 RJ45（x −164、−140），跳線插左邊那個 */
  const wLan = rj45Plug(g, rearAnchor(wing, 55.6, 161.7 * KR, ref));
  /* 原廠 USB-C 充電頭插 PL-PLUS C 背板第 8 孔（u 358.8，原本空著；前方到 DN4816 背板約 97 mm） */
  const chg = charger(g, rearAnchor(fur, 358.8, 21, ref));
  const cPw = usbCPlug(g, chg);
  /* 右側通道（x 244～264）的走線：每條一個固定的 (x, z) 車道 */
  const yLow = 92, front = 236;
  /* PL-PLUS C → WING 電源 */
  cableRun(g, fo[0], [[fo[0].dir.x + 6, 262, 20], [120, 256, 14], [222, 252, 10], [250, 238, 8], [256, 200, 12], [256, 130, 40], [252, yLow, 104], [238, 72, 140], [200, 68.4, 154], [60, 68.4, 154], [-100, 68.4, 154], [-178, 68.4, 155], [-194, 70, 162], [-198, 79, 158]], 4.2, WM.pw(), wPW);
  /* 12-05：WING 電源線改貼底板（z ≈ 154）從路由器插頭底下穿過，在 IEC 插頭前方往上勾回插頭 */
  /* PL-PLUS C → 三顆變壓器 AC */
  const toBrickAC = (o, b, x, z, tail) => cableRun(g, o, [[o.dir.x + 4, 262, 22], [140, 258, 20], [224, 254, z], [x, 236, z], [x + 2, 190, z + 6], [x + 2, 120, z + 30], [x - 4, yLow + 6, 120], ...(tail || [[x - 14, 86, 178], [b.ac.dir.x + 30, 81, b.ac.end.z]])], 3.8, WM.pw(), b.ac);
  toBrickAC(fo[1], bO, 257, 24);
  toBrickAC(fo[2], bA, 250, 26);
  toBrickAC(fo[3], bB, 255, 36, SC16 ? [[236, 104, 150], [110, 96, 152], [86, 90, 128], [bB.ac.dir.x + 14, 85, bB.ac.end.z]] : [[236, 96, 112], [170, 90, 106], [bB.ac.dir.x + 30, 88, bB.ac.end.z]]);
  let fS = null;
  if (SC16){
    /* SC16-I 變壓器 AC：PL-PLUS C 背板左半第三個插座（u 184.3，原本空著），同樣直角頭朝下，併入頂部線束到右側通道 */
    fS = raNema(g, rearAnchor(fur, 184.3, 21, ref), dn);
    cableRun(g, fS, [[fS.dir.x + 4, 262, 28], [140, 258, 26], [224, 254, 42], [261, 236, 42], [262, 190, 48], [262, 120, 72], [256, 98, 112], [bS.ac.dir.x + 24, 90, bS.ac.end.z]], 3.8, WM.pw(), bS.ac);
  }
  /* 變壓器 DC → 器材 */
  cableRun(g, bO.dc, [[bO.dc.dir.x - 4, 96, zB + 8], [86, 108, zB + 26], [208, 106, zB + 30], [244, 92, 186], [247, 150, 110], [247, 220, 56], [238, 250, 46], [200, oDC.dir.y - 6, oDC.dir.z]], 2.6, WM.dc(), oDC);
  cableRun(g, bA.dc, [[bA.dc.dir.x + 12, 84, zB + 34], [150, 86, front - 6], [232, 90, 214], [252, 100, 170], [252, 170, 90], [252, 228, 28], [236, 252, 4], [210, mDC[0].dir.y - 4, mDC[0].dir.z + 6]], 2.6, WM.dc(), mDC[0]);
  cableRun(g, bB.dc, [...(SC16 ? [[bB.dc.dir.x + 10, 92, 146], [200, 106, 150], [244, 110, 134]] : [[bB.dc.dir.x + 12, 88, 126], [200, 100, 130]]), [240, 108, 118], [254, 130, 100], [255, 170, 92], [254, 230, 22], [236, 254, -2], [140, 258, -6], [40, 260, -8], [mDC[1].dir.x + 10, mDC[1].dir.y - 2, mDC[1].dir.z + 6]], 2.6, WM.dc(), mDC[1]);
  if (SC16){
    /* SC16-I DC：一般 5.5/2.1 直頭朝 PL-PLUS C（鎖定式與否未確認④），線從右側通道上來 */
    const sDC = dcPlug(g, rearAnchor(dnI, PT.dc[0], PT.dc[1], ref), false);
    cableRun(g, bS.dc, [[bS.dc.dir.x + 10, 90, 134], [246, 104, 142], [258, 140, 106], [258, 200, 72], [252, 250, 60], [232, 282, 54], [204, 300, 50]], 2.6, WM.dc(), sDC);
  }
  /* ---- 路由器的兩條線 ---- */
  /* 網路跳線：路由器 LAN → WING 網路孔。兩個插頭幾乎相對，短跳線往上拱起再插回去 */
  cableRun(g, rLan, [[-144, 104, 124], [-152, 124, 118], [-160, 122, 110]], 2.6, WM.net(), wLan);
  /* USB-C 電源線：充電頭 → 沿 WING 背板前方垂直下到底板 → 貼底板（z ≈ 144）→ 從插頭底下勾進路由器 Power 孔 */
  cableRun(g, cPw, SC16
    ? [[146, 290, 84], [112, 250, 86], [80, 170, 88], [77, 96, 89], [75, 68.4, 102], [72, 66.4, 136], [56, 66.4, 144], [-40, 66.4, 144], [-84, 66.6, 142], [-96, 70, 130]]
    : [[146, 290, 84], [150, 250, 88], [150, 160, 88], [149, 80, 89], [144, 68.4, 104], [126, 66.4, 138], [90, 66.4, 144], [-40, 66.4, 144], [-84, 66.6, 142], [-96, 70, 130]], 2.0, WM.dc(), rPw);
  const runs = PEND; PEND = null;
  settleCables(runs, [bO.box, bA.box, bB.box, rt.box].concat(bS ? [bS.box] : []), RIB_TOP);
  /* 束線帶：右側通道兩處、左側一處 */
  tie(g, 250, 200, 22, 13); tie(g, 250, 140, 50, 14); if (!SC16) tie(g, -252, 262, 52, 13);   // 左側那個束的是 WING→DN4816-I 的 SC 線，SC16-I 模式沒有這條
  g.userData.note = 'wiring';
  return g;
}
