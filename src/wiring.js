/* ============================================================
   內部走線（2026-12-04 討論的方案，示意，④）
   - StageCONNECT：WING → DN4816-I SLAVE；DN4816-I MASTER → DN4816-O SLAVE。直角 XLR，第 6U 往左側出線。
   - 供電：DN4816-I 由 WING 的 StageCONNECT 供電；DN4816-O 自備 12 V 變壓器（DC 座在第 5U，間隙 133 mm）。
   - PL-PLUS C 只用背板右半的第二組插座，低矮型直角插頭朝下出線；左半三個寬插座空著（正對 StageCONNECT）。
   - 變壓器三顆（DN4816-O、MI-909T ×2）束在第 1～4U 前方的空格，線走右側通道。
   直角頭尺寸取零售商標示（NC3MRX-B 約 71 × 38.5 × 19 mm），未讀 Neutrik 原廠圖。
   ============================================================ */
const WM = {
  sc:   () => mat('wSC', '#34506b', 0.55, 0.05),     // StageCONNECT 線：灰藍外被
  pw:   () => mat('wPW', '#141516', 0.72, 0),        // 電源線
  dc:   () => mat('wDC', '#1b1c1d', 0.62, 0),        // DC 線
  xlr:  () => mat('wXlr', '#141516', 0.38, 0.65),    // Neutrik 黑色金屬殼
  boot: () => mat('wBoot', '#0d0e0f', 0.85, 0),
  plug: () => mat('wPlug', '#18191a', 0.6, 0),
  brick:() => mat('wBrick', '#1c1d1f', 0.5, 0.05),
  strap:() => mat('wStrap', '#2a2d30', 0.95, 0),
};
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
/* 直角 XLR 頭：插入段＋直角殼＋色環＋尾套，回傳出線點 */
function raXlr(parent, A, e, ring){
  const g = orientG(parent, A.p, A.n, e);
  cylZ(g, 0, 0, 0, 9.4, 15, WM.xlr(), 28);
  rbox(g, 7, 0, 15, 38, 19.5, 21, 6, 1.5, WM.xlr());
  const lock = box(g, -4, 9.4, 19, 8, 1.2, 10, mat('wLatch', '#6d7175', 0.35, 0.9));   // 解鎖片
  const rg = mesh(new T3.CylinderGeometry(6.3, 6.3, 3, 24), mat('ring' + ring, ring, 0.5, 0)); rg.rotation.z = Math.PI/2; rg.position.set(27.6, 0, 25.5); g.add(rg);
  sideCyl(g, 29, 16, 5.6, 4.0, 25.5, WM.boot());
  return {end:toParent(g, 45, 0, 25.5), dir:toParent(g, 60, 0, 25.5)};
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
function cableRun(parent, from, pts, r, m, to){
  const all = [from.end, from.dir, ...pts.map(p => new T3.Vector3(...p))];
  if (to) all.push(to.dir, to.end);
  const c = new T3.CatmullRomCurve3(all, false, 'centripetal');
  parent.add(mesh(new T3.TubeGeometry(c, Math.max(80, all.length * 26), r, 10), m));
}
/* 變壓器（外型未查，④）：圓角盒＋兩端出線＋魔鬼氈束帶 */
function brick(parent, cx, cz, label){
  const y0 = CAGE.y + 16.5, W = 96, H = 31, D = 46;
  const g = new T3.Group(); g.position.set(cx, y0, cz); parent.add(g);
  const b = rbox(g, 0, H/2, -D/2, W, H, D, 7, 2.5, WM.brick());
  const lab = texMat(canvasTex(60, 26, 12, x => {
    x.fillStyle = '#1c1d1f'; x.fillRect(0, 0, 60, 26);
    rrect(x, 30, 13, 56, 22, 2, null, '#5d6166', 0.5);
    txt(x, label, 30, 9, 4.2, {font:FONT.hel, color:'#d9dadb', weight:700});
    txt(x, 'INPUT 100-240V~  OUTPUT 12V ⎓', 30, 15.5, 2.3, {font:FONT.hel, color:'#a9acaf'});
    txt(x, 'SWITCHING ADAPTER', 30, 20.5, 2.3, {font:FONT.hel, color:'#a9acaf'});
  }), 0.6, 0);
  const pl = mesh(geoKey('brickLab', () => new T3.PlaneGeometry(60, 26)), lab, false); pl.rotation.x = -Math.PI/2; pl.position.set(0, H + 0.05, 0); g.add(pl);
  /* 兩端尾套：+x 端 DC、−x 端 AC */
  const s1 = mesh(new T3.CylinderGeometry(3, 4.6, 12, 18), WM.boot()); s1.rotation.z = -Math.PI/2; s1.position.set(W/2 + 6, H/2, 8); g.add(s1);
  const s2 = mesh(new T3.CylinderGeometry(3.6, 5.2, 12, 18), WM.boot()); s2.rotation.z = -Math.PI/2; s2.position.set(W/2 + 6, H/2, -10); g.add(s2);
  /* 束帶 */
  for (const sx of [-26, 26]){
    box(g, sx - 9, H + 0.2, -D/2 - 1.2, 18, 1.4, D + 2.4, WM.strap());
    box(g, sx - 9, 0, -D/2 - 1.4, 18, H + 1.6, 1.4, WM.strap());
    box(g, sx - 9, 0, D/2, 18, H + 1.6, 1.4, WM.strap());
  }
  g.updateMatrix();
  const dcEnd = new T3.Vector3(W/2 + 12, H/2, 8).applyMatrix4(g.matrix), acEnd = new T3.Vector3(W/2 + 12, H/2, -10).applyMatrix4(g.matrix);
  return {dc:{end:dcEnd, dir:dcEnd.clone().add(new T3.Vector3(16, 0, 0))}, ac:{end:acEnd, dir:acEnd.clone().add(new T3.Vector3(16, 0, 0))}};
}
/* 束線帶：套在通道裡幾條線外面 */
function tie(parent, x, y, z, r){
  const t = mesh(new T3.TorusGeometry(r, 1.3, 8, 28), mat('tie', '#101112', 0.6, 0)); t.rotation.x = Math.PI/2; t.position.set(x, y, z); parent.add(t);
}

function buildWiring(dev, ref){
  const g = new T3.Group(); ref.updateMatrixWorld(true);
  const wing = dev.wingrack, dnI = dev.dn4816i, dnO = dev.dn4816o, fur = dev.plplusc, pair = dev.mi909t2;
  const KR = 176 / 183, nx = new T3.Vector3(-1, 0, 0), dn = new T3.Vector3(0, -1, 0), up = new T3.Vector3(0, 1, 0);
  const ORANGE = '#e07b28', GREEN = '#4f8f5a';
  /* ---- StageCONNECT ---- */
  const wSC  = raXlr(g, rearAnchor(wing, 220.7, 157.1 * KR, ref), up, ORANGE);      // WING 母頭插公座，往上出線
  const iSL  = raXlr(g, rearAnchor(dnI, 288, 28, ref), nx, ORANGE);                 // DN4816-I SLAVE（公頭）
  const iMA  = raXlr(g, rearAnchor(dnI, 339, 28, ref), nx, GREEN);                  // DN4816-I MASTER（母頭）
  const oSL  = raXlr(g, rearAnchor(dnO, 288, 28, ref), nx, GREEN);                  // DN4816-O SLAVE
  const yI = iSL.end.y, yO = oSL.end.y;
  /* WING → DN4816-I：往外拉離 WING 背板的接頭區，沿左側通道上到第 6U，從 MASTER 頭的後方（靠 Furman 那側）繞進來 */
  cableRun(g, wSC, [[4, 150, 150], [-40, 162, 168], [-130, 168, 172], [-205, 172, 160], [-244, 182, 128], [-254, 205, 92], [-254, 245, 58], [-252, 278, 38], [-238, yI - 6, 29], [-190, yI - 2, 27], [-150, yI, 28]], 3.3, WM.sc(), iSL);
  /* DN4816-I MASTER → DN4816-O SLAVE：左側通道下到第 5U */
  cableRun(g, iMA, [[-205, yI, 61], [-238, yI - 8, 63], [-246, yI - 26, 64], [-244, yO + 12, 63], [-222, yO + 2, 61], [-185, yO, 59.5]], 3.3, WM.sc(), oSL);
  /* ---- 第 6U：PL-PLUS C 背板右半四個插座，直角頭朝下 ---- */
  const fo = [229.0, 261.3, 293.5, 326.6].map(u => raNema(g, rearAnchor(fur, u, 21, ref), dn));
  /* ---- DC 插頭 ---- */
  const oDC = dcPlug(g, rearAnchor(dnO, 49, 25, ref), true);                         // DN4816-O 鎖定式 DC
  const [mA, mB] = pair.userData.pair;
  const mDC = [mA, mB].map(m => dcPlug(g, rearAnchor(m, 193.5, 20, ref), false));    // MI-909T ×2
  /* ---- WING 電源：C13 直頭 ---- */
  const wPW = c13Plug(g, rearAnchor(wing, 23.3, 150 * KR + 12, ref));
  /* ---- 第 1～4U 前方：三顆變壓器 ---- */
  const zB = 196;
  const bO = brick(g, 128, zB, 'DN4816-O  12V 2.5A');
  const bA = brick(g, 14, zB, 'MI-909T  DC 12-15V');
  const bB = brick(g, -100, zB, 'MI-909T  DC 12-15V');
  /* 右側通道（x 244～264）的走線：每條一個固定的 (x, z) 車道 */
  const yLow = 92, front = 236;
  /* PL-PLUS C → WING 電源 */
  cableRun(g, fo[0], [[fo[0].dir.x + 6, 262, 20], [120, 256, 14], [222, 252, 10], [250, 238, 8], [256, 200, 12], [256, 130, 40], [252, yLow, 96], [236, 84, 150], [120, 80, 150], [-60, 80, 150], [-160, 82, 148], [-197, 92, 140]], 4.2, WM.pw(), wPW);
  /* PL-PLUS C → 三顆變壓器 AC */
  const toBrickAC = (o, b, x, z) => cableRun(g, o, [[o.dir.x + 4, 262, 22], [140, 258, 20], [224, 254, z], [x, 236, z], [x + 2, 190, z + 6], [x + 2, 120, z + 30], [x - 4, yLow + 6, 120], [x - 14, 86, 178], [b.ac.dir.x + 30, 81, b.ac.end.z]], 3.8, WM.pw(), b.ac);
  toBrickAC(fo[1], bO, 257, 24);
  toBrickAC(fo[2], bA, 250, 26);
  toBrickAC(fo[3], bB, 255, 36);
  /* 變壓器 DC → 器材 */
  cableRun(g, bO.dc, [[bO.dc.dir.x + 10, 82, zB + 30], [244, 92, 186], [247, 150, 110], [247, 220, 56], [238, 250, 46], [200, oDC.dir.y - 6, oDC.dir.z]], 2.6, WM.dc(), oDC);
  cableRun(g, bA.dc, [[bA.dc.dir.x + 12, 84, zB + 34], [150, 86, front - 6], [232, 90, 214], [252, 100, 170], [252, 170, 90], [252, 228, 28], [236, 252, 4], [210, mDC[0].dir.y - 4, mDC[0].dir.z + 6]], 2.6, WM.dc(), mDC[0]);
  cableRun(g, bB.dc, [[bB.dc.dir.x + 12, 86, zB + 36], [40, 90, front - 2], [228, 96, 218], [254, 106, 176], [255, 170, 92], [254, 230, 22], [236, 254, -2], [140, 258, -6], [40, 260, -8], [mDC[1].dir.x + 10, mDC[1].dir.y - 2, mDC[1].dir.z + 6]], 2.6, WM.dc(), mDC[1]);
  /* 束線帶：右側通道兩處、左側一處 */
  tie(g, 250, 200, 22, 13); tie(g, 250, 140, 50, 14); tie(g, -252, 262, 52, 13);
  g.userData.note = 'wiring';
  return g;
}
