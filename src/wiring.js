/* ============================================================
   內部走線（2026-12-04 討論的方案，示意，④）
   - StageCONNECT：WING → DN4816-I SLAVE；DN4816-I MASTER → DN4816-O SLAVE，往左側出線。
     四個線頭都是 Switchcraft AAA LP 低矮型（AAA3FBLP／AAA3MBLP），兩條線都是 Cordial CDMX 1（12-05 定案）。
   - 供電：DN4816-I 由 WING 的 StageCONNECT 供電；DN4816-O 自備 12 V 變壓器（DC 座在第 5U，間隙 133 mm）。
   - PL-PLUS C 只用背板右半的第二組插座，低矮型直角插頭朝下出線；左半三個寬插座空著（正對 StageCONNECT）。
   - 變壓器三顆（DN4816-O、MI-909T ×2）束在第 1～4U 前方的空格，線走右側通道。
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
function cableRun(parent, from, pts, r, m, to){
  const all = [from.end, from.dir, ...pts.map(p => new T3.Vector3(...p))];
  if (to) all.push(to.dir, to.end);
  const c = new T3.CatmullRomCurve3(all, false, 'centripetal');
  parent.add(mesh(new T3.TubeGeometry(c, Math.max(80, all.length * 26), r, 10), m));
}
/* 變壓器：DN4816-O 原廠附 12V 2.5A 30W，料號 000-DVZ02-00010，黑殼白字標籤（③）；
   MI-909T 原廠附 12~15V 0.5A（①手冊）。Midas 外型照 Sweetwater 附件照（②）；MIPRO 沒有照片，外殼依瓦數級距推定（④），
   30W 約 105×48×32、6W 約 72×44×28；+x 端面是 C8 八字 AC 插座（插著 C7 頭）與 DC 出線尾套。 */
function brick(parent, cx, cz, kind){
  const big = kind === 'midas';
  const y0 = CAGE.y + 16.5, W = big ? 105 : 72, H = big ? 32 : 28, D = big ? 48 : 44;
  const g = new T3.Group(); g.position.set(cx, y0, cz); parent.add(g);
  rbox(g, 0, H/2, -D/2, W, H, D, big ? 6 : 5, 2.2, WM.brick());
  /* 上下殼接縫 */
  box(g, -W/2 + 1.5, H*0.42, -D/2 - 0.05, W - 3, 0.6, D + 0.1, mat('brickSeam', '#0b0c0d', 0.8, 0));
  const LW = big ? 72 : 50, LH = big ? 34 : 32;
  const lab = texMat(canvasTex(LW, LH, 16, x => {
    x.fillStyle = '#1c1d1f'; x.fillRect(0, 0, LW, LH);
    const c = '#e4e5e6', t = (s, v, cap, w) => w ? txtFit(x, s, LW/2, v, cap, w, {color:c}) : txt(x, s, LW/2, v, cap / 0.72, {font:FONT.hel, color:c, weight:500});
    rrect(x, LW/2, LH/2, LW - 4, LH - 4, 1.5, null, '#8a8d90', 0.35);
    if (big){ t('SWITCHING POWER ADAPTER', 7, 2.4, 52); t('P/N 000-DVZ02-00010', 13, 2.0); t('INPUT: 100-240V~ 50/60Hz 0.8A', 19, 1.8); t('OUTPUT: 12V ⎓ 2.5A  30W', 25, 2.2, 50); }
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
  /* 束帶 */
  for (const sx of big ? [-28, 28] : [-18, 18]){
    box(g, sx - 9, H + 0.2, -D/2 - 1.2, 18, 1.4, D + 2.4, WM.strap());
    box(g, sx - 9, 0, -D/2 - 1.4, 18, H + 1.6, 1.4, WM.strap());
    box(g, sx - 9, 0, D/2, 18, H + 1.6, 1.4, WM.strap());
  }
  g.updateMatrix();
  const dcEnd = new T3.Vector3(dx * (W/2 + 12), H/2, big ? 0 : 8).applyMatrix4(g.matrix), acEnd = new T3.Vector3(W/2 + 12, H/2, az).applyMatrix4(g.matrix);
  return {dc:{end:dcEnd, dir:dcEnd.clone().add(new T3.Vector3(dx * 16, 0, 0))}, ac:{end:acEnd, dir:acEnd.clone().add(new T3.Vector3(16, 0, 0))}};
}
/* 束線帶：套在通道裡幾條線外面 */
function tie(parent, x, y, z, r){
  const t = mesh(new T3.TorusGeometry(r, 1.3, 8, 28), mat('tie', '#101112', 0.6, 0)); t.rotation.x = Math.PI/2; t.position.set(x, y, z); parent.add(t);
}

function buildWiring(dev, ref){
  const g = new T3.Group(); ref.updateMatrixWorld(true);
  const wing = dev.wingrack, dnI = dev.dn4816i, dnO = dev.dn4816o, fur = dev.plplusc, pair = dev.mi909t2;
  const KR = 176 / 183, nx = new T3.Vector3(-1, 0, 0), dn = new T3.Vector3(0, -1, 0), up = new T3.Vector3(0, 1, 0);
  /* ---- StageCONNECT ---- */
  /* 12-05 定案：四個 StageCONNECT 線頭全部用 Switchcraft AAA LP 低矮型（母頭 AAA3FBLP、公頭 AAA3MBLP），兩條線都用 Cordial CDMX 1
     （110 Ω、外徑 4.5 mm①；AAA LP 線徑上限 5.2 mm②）。起因是 Neutrik 直角頭的橫臂約 60 mm，DN4816-I SLAVE 會撞到 50.3 mm 外的 MASTER 頭 */
  const wSC  = aaaLP(g, rearAnchor(wing, 220.7, 157.1 * KR, ref), up, 'F');      // WING 公座插母頭，往上出線
  const iSL  = aaaLP(g, rearAnchor(dnI, 269.0, 22.8, ref), nx, 'M');            // DN4816-I SLAVE（公頭）
  const iMA  = aaaLP(g, rearAnchor(dnI, 319.3, 22.8, ref), nx, 'F');            // DN4816-I MASTER（母頭）
  const oSL  = aaaLP(g, rearAnchor(dnO, 269.0, 22.8, ref), nx, 'M');            // DN4816-O SLAVE（公頭）
  const yI = iSL.end.y, yO = oSL.end.y;
  /* WING → DN4816-I：往外拉離 WING 背板的接頭區，沿左側通道上到 DN4816-I，在離背板約 44 mm、比 SLAVE 中心高約 9 mm 處橫走，
     越過 MASTER 頭（露出 30.8 mm）上方後方，再彎回 SLAVE 的側出線口 */
  cableRun(g, wSC, [[4, 150, 150], [-40, 162, 168], [-130, 168, 172], [-205, 172, 160], [-244, 182, 128], [-254, 205, 92], [-254, 245, 58], [-252, 278, 40], [-244, yI + 6, 44], [-180, yI + 9, 45], [-110, yI + 8, 44], [-86, yI + 4, 34]], 2.25, WM.sc(), iSL);
  /* DN4816-I MASTER → DN4816-O SLAVE：左側通道下到第 5U */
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
  const bB = brick(g, -110, zB, 'mipro');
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
  cableRun(g, bO.dc, [[bO.dc.dir.x - 4, 96, zB + 8], [86, 108, zB + 26], [208, 106, zB + 30], [244, 92, 186], [247, 150, 110], [247, 220, 56], [238, 250, 46], [200, oDC.dir.y - 6, oDC.dir.z]], 2.6, WM.dc(), oDC);
  cableRun(g, bA.dc, [[bA.dc.dir.x + 12, 84, zB + 34], [150, 86, front - 6], [232, 90, 214], [252, 100, 170], [252, 170, 90], [252, 228, 28], [236, 252, 4], [210, mDC[0].dir.y - 4, mDC[0].dir.z + 6]], 2.6, WM.dc(), mDC[0]);
  cableRun(g, bB.dc, [[bB.dc.dir.x + 12, 86, zB + 36], [40, 90, front - 2], [228, 96, 218], [254, 106, 176], [255, 170, 92], [254, 230, 22], [236, 254, -2], [140, 258, -6], [40, 260, -8], [mDC[1].dir.x + 10, mDC[1].dir.y - 2, mDC[1].dir.z + 6]], 2.6, WM.dc(), mDC[1]);
  /* 束線帶：右側通道兩處、左側一處 */
  tie(g, 250, 200, 22, 13); tie(g, 250, 140, 50, 14); tie(g, -252, 262, 52, 13);
  g.userData.note = 'wiring';
  return g;
}
