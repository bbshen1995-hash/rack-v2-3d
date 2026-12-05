/* ============================================================
   1U 器材：Midas DN4816-I／-O、Furman PL-PLUS C、MIPRO MI-909T（雙機上架）
   量測值見 research/ 三份規格檔。19 吋鎖耳孔距 465.1，孔心離面板邊 8.75。
   ============================================================ */
const H1 = U - 0.8;          // 1U 面板實高 43.65
const EAR_U = 8.75;
const EAR_V = [6.35, 37.3];   // 1U 鎖耳兩孔（EIA 上下孔）

/* ---------- Midas DN4816-I／-O ----------
   前後板座標：Sweetwater 原圖（-O 前板 16928 px、-I 前板 17705 px、-I 背板 14769 px）量得②，
   見 research/Neutrik-與-DN4816-面板量測.md。-O 背板沿用 -I 座標（④）。 */
function buildDN4816(kind){
  const isIn = kind === 'I', W = 482.6, BW = 430, BH = 43, D = 135, EARW = 29;   // 機身深 135：側視照約 135、機底照約 129③；規格 169 推定含握把與背板接頭
  const cu = i => 241.3 + (i - 7.5) * 24.51, cv = isIn ? 24.1 : 23.3;
  const WT = '#eceeee';
  const T = (x, s, u, v, cap, o) => txt(x, s, u, v, cap / 0.72, Object.assign({font:FONT.hel, weight:700, color:WT}, o || {}));
  const front = (x) => {
    x.fillStyle = '#111213'; x.fillRect(0, 0, W, H1); grain(x, W, H1, 0.22, 21);
    /* 黑面板退在銀框後：兩端靠鎖耳處畫一道內凹陰影 */
    for (const [u0, s] of [[EARW, 1], [W - EARW, -1]]){
      const g = x.createLinearGradient(u0, 0, u0 + s * 10, 0); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(Math.min(u0, u0 + s * 10), 0, 10, H1);
    }
    drawMidas(x, isIn ? 32.8 : 34.0, isIn ? 6.0 : 5.7, 18.4, 3.3, WT);
    iconSCtag(x, isIn ? 41.4 : 42.3, isIn ? 28.6 : 28.0, 4.5, WT);
    drawModelName(x, isIn ? 'DN4816-I' : 'DN4816-O', 439.0, 6.95, 2.5, isIn ? 19.0 : 20.2, WT);   // 寬扁方形字（r05②）
    iconPower(x, 441.8, 28.0, 3.9, WT);
    for (let i = 0; i < 16; i++){
      holeShadow(x, cu(i), cv, 11.6);
      T(x, (isIn ? 'IN ' : 'OUT ') + (i + 1), cu(i), isIn ? 38.1 : 37.4, 2.26);
    }
  };
  const rear = (x) => {
    x.fillStyle = '#17181a'; x.fillRect(0, 0, BW, BH); grain(x, BW, BH, 0.5, 22);
    const t = (s, u, v, cap, o) => T(x, s, u, v, cap, o);
    x.strokeStyle = 'rgba(236,238,238,.85)'; x.lineWidth = 0.3;
    for (const u of [153.8, 181.0, 249.2]){ x.beginPath(); x.moveTo(u, 4.0); x.lineTo(u, 40.3); x.stroke(); }
    t('DC INPUT', 31.3, 14.9, 2.2); iconDCpol(x, 31.3, 18.7, 5.6, WT); t('12V ⎓ 2.5A', 31.3, 38.8, 1.6);
    drawMidas(x, 78.6, 15.4, 35.2, 6.5, WT);
    drawModelName(x, isIn ? 'DN4816-I' : 'DN4816-O', 96.2, 28.0, 2.4, isIn ? 20.9 : 22.2, WT);    // 寬扁方形字（r07②）
    t('USB', 167.6, 5.0, 2.0); iconUsb(x, 167.3, 21.2, 5.2, WT);
    t('ULTRANET', 215.0, 5.0, 2.0);
    if (isIn){ t('StageCONNECT 16 CH', 199.2, 21.2, 1.7); t('ANALOGUE IN 1–16', 230.8, 21.0, 1.7); t('OUTPUT 1', 199.2, 39.3, 2.2); t('OUTPUT 2', 230.8, 39.3, 2.2); }
    else { t('ULTRANET 16 CH', 199.2, 21.2, 1.7); t('StageCONNECT 16 CH', 230.8, 21.2, 1.7); t('INPUT', 199.2, 39.3, 2.2); t('OUTPUT', 230.8, 39.3, 2.2); }
    t('StageCONNECT', 294.2, 5.0, 2.0); iconSCtag(x, 293.9, 12.8, 4.0, WT);
    t('12V ⎓ 1.5A DC OUT', 319.3, 8.8, 1.6);
    t('SLAVE', 268.6, 39.1, 2.2); t('MASTER', 319.0, 39.1, 2.2);
    holeShadow(x, 269.0, 22.8, 11.4); holeShadow(x, 319.3, 22.8, 11.4);
    const sync = (u, c = 2.0) => { t('StageCONNECT', u, 5.0, 2.0); t('SYNCHRONISATION', u, 8.5, 2.0); iconSCtag(x, u, 12.8, 4.0, WT); t('SLAVE –', u - 6.1, 30.3, c, {align:'right'}); t('– MASTER', u + 6.1, 30.3, c, {align:'left'}); };
    x.strokeStyle = WT; x.lineWidth = 0.3;
    if (isIn){
      x.beginPath(); x.moveTo(350.1, 25.4); x.lineTo(350.1, 22.6); x.lineTo(355.4, 22.6); x.moveTo(365.2, 22.6); x.lineTo(370.6, 22.6); x.lineTo(370.6, 25.4);
      x.moveTo(360.3, 33.1); x.lineTo(360.3, 34.9); x.stroke();
      t('SLAVE', 360.3, 22.6, 2.0); t('0x16 –', 355.0, 30.3, 2.0, {align:'right'}); t('– 16x0', 365.6, 30.3, 2.0, {align:'left'}); t('16x16', 360.3, 36.9, 2.0);
      sync(401.7);
    } else {
      sync(360.3, 1.6); t('ULTRANET', 360.3, 36.9, 1.9); x.beginPath(); x.moveTo(360.3, 33.1); x.lineTo(360.3, 34.9); x.stroke();   // -O 背板照：同步撥桿在 360、OUTPUT MODE 在 401.7
      t('INDIVIDUAL –', 395.6, 30.3, 1.5, {align:'right'}); t('– SHARED', 407.8, 30.3, 1.6, {align:'left'}); t('OUTPUT MODE', 401.7, 36.9, 1.9);
    }
  };
  const side = (x, right) => {
    x.fillStyle = '#17181a'; x.fillRect(0, 0, D, BH); grain(x, D, BH, 0.5, right ? 31 : 32);
    /* 側板：上半部 3 排 × 4 欄長圓角槽，前端約 21 mm 實心、排到距機背約 15 mm（Thomann 斜俯照 r10 右圖量比例③；
       12-05 前誤判成擠在前半段，Gemini 盲核指出）。欄距 26、槽長 20.5；排距 5.1、槽高 2.9（Sweetwater 側斜照 r04③） */
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++){
      const fromFront = 31.25 + c*26;
      rrect(x, right ? fromFront : D - fromFront, 6.2 + r*5.1, 20.5, 2.9, 1.45, '#050506');
    }
    circ(x, right ? 6 : D - 6, BH/2, 1.6, '#2c2e31');
  };
  /* 機底：中央銘牌約 103×65、四角方形墊（Thomann 機底照②，尺寸比例換算③） */
  const bottom = (x) => { x.fillStyle = '#18191b'; x.fillRect(0, 0, BW, D); grain(x, BW, D, 0.3, 34);
    for (const u of [32, BW - 32]) for (const v of [24, D - 26]) rrect(x, u, v, 15, 15, 2, '#0d0e0f', '#2a2c2e', 0.4);
    rrect(x, BW/2, D*0.47, 103, 65, 2, '#232527', '#3a3c3f', 0.4); txtFit(x, 'MIDAS', BW/2, D*0.47 + 20, 4, 20, {color:'#cfd1d3'});
    x.fillStyle = '#e8e9ea'; x.fillRect(BW/2 - 12, D*0.47 - 30, 24, 5); };
  const top = (x) => { x.fillStyle = '#18191b'; x.fillRect(0, 0, BW, D); grain(x, BW, D, 0.3, 33);
    /* 頂蓋四角各一顆黑色沉頭螺絲（Thomann 斜俯照 r10②） */
    for (const u of [7, BW - 7]) for (const v of [6, D - 6]){ circ(x, u, v, 2.0, '#0e0f10'); circ(x, u, v, 2.0, null, '#34363a', 0.35); circ(x, u, v, 0.7, '#050505'); } };
  const Dv = chassis({w:W, h:H1, t:2.4, bw:BW, bh:BH, d:D, front, rear, side, top, bottom, ppm:16, rearPpm:18, panelMetal:0.2, panelRough:0.7});
  const f = Dv.front, r = Dv.rear;
  /* 銀色鑄造前框（Sweetwater 側視 12500 px 正側照量測③，斜視與 Thomann 機底照佐證②）：黑面板面＝法蘭背面＝機架安裝面；
     法蘭厚 8 mm，上下孔位在側開凹槽裡；中段握把與靠面板的內欄凸到面板前約 24.7／23.7 mm；上下銀條深 8 mm。
     Thomann 機底照（800 px、帶透視）量得握把約 30 mm，判為偏大，未採用。整台子物件往後移 2.4 mm，安裝面維持在原本的 z −2.4 */
  const silver = mat('castSilver', '#c3c6c9', 0.38, 0.85);
  const ZR = 0, FL = 8, GRIP = 24.7, INNER = 24.7, OUTW = 18.5;   // 握把與內欄同面（斜視照：連續面）
  for (const s of [-1, 1]){
    const cx = s < 0 ? EARW/2 : W - EARW/2, hu = s < 0 ? EAR_U : W - EAR_U;
    const ox = s < 0 ? OUTW/2 : W - OUTW/2, ix = s < 0 ? (OUTW + EARW)/2 : W - (OUTW + EARW)/2;
    rbox(f.g, f.X(cx), f.Y(H1/2), ZR, EARW, H1, FL, 1.6, 0.8, silver, EAR_V.map(v => rrHole(hu - cx, H1/2 - v, 10.2, 7.2, 3.6)));
    rbox(f.g, f.X(ox), f.Y(21.4), ZR + FL - 0.5, OUTW, 16.8, GRIP - FL + 0.5, 3.2, 1.8, silver);
    /* 內欄是握把：上下兩段實心，中段只剩前面一根 6 mm 厚的握把樑，樑後到法蘭是朝面板側開口的指槽，高約 15 mm
       （Sweetwater 斜視照 r05 看右耳內側、Thomann r10 左圖看左耳內側②；12-05 前做成整塊實心，Gemini 盲核指出） */
    const IW = EARW - OUTW, CY = 21.4, CH = 15, BAR = 6, BD = INNER - BAR - FL + 1.0;
    rbox(f.g, f.X(ix), f.Y(H1/2), INNER - BAR, IW, H1, BAR, 2.4, 1.4, silver);   // 前面連續的握把面
    /* 12-05 第四輪照 r05②③：指槽在靠法蘭處開口高約 31 mm（上下只剩約 6 mm 實心），往前以 S 形曲面收窄，
       到握把樑後方約 12 mm。做法：側面輪廓（z 對 y）擠出成上下兩塊，外側留 1.5 mm 薄壁 */
    const z0 = ZR + FL - 0.5, z1 = INNER - BAR, zm = z0 + 0.6 * (z1 - z0), L = zm - z0, WALL = 1.5;
    const yc = f.Y(CY), yT = f.Y(0), yB = f.Y(H1), dir = Math.sign(yT - yB), MOUTH = 15.5, NECK = 6;
    const piece = (sg) => {   // sg = +1 上塊、−1 下塊
      const sh = new T3.Shape(), edge = sg > 0 ? yT : yB, a = yc + sg * dir * MOUTH, b = yc + sg * dir * NECK;
      sh.moveTo(z0, edge); sh.lineTo(z1, edge); sh.lineTo(z1, b); sh.lineTo(zm, b);
      sh.bezierCurveTo(zm - 0.5 * L, b, z0 + 0.5 * L, a, z0, a); sh.closePath();
      return sh;
    };
    const uA = s < 0 ? OUTW + WALL : W - EARW, uB = s < 0 ? EARW : W - OUTW - WALL;
    const xA = f.X(uA), xB = f.X(uB), dep = Math.abs(xA - xB);
    for (const sg of [1, -1]){
      const g = new T3.ExtrudeGeometry(piece(sg), {depth:dep - 0.6, bevelEnabled:true, bevelThickness:0.3, bevelSize:0.3, bevelSegments:2, curveSegments:12});
      g.translate(0, 0, 0.3); g.rotateY(-Math.PI / 2);
      const me = mesh(g, silver); me.position.set(Math.max(xA, xB), 0, 0); f.g.add(me);
    }
    rbox(f.g, f.X(s < 0 ? OUTW + WALL/2 : W - OUTW - WALL/2), f.Y(H1/2), z0, WALL, H1, z1 - z0, 0.5, 0.2, silver);   // 外側薄壁
  }
  /* 上下銀條（2.8／3.0 mm 高），前緣與法蘭同高，包住退在框內的黑面板 */
  box(f.g, f.X(EARW - 1), f.Y(2.8), 0, W - 2*EARW + 2, 2.8, ZR + FL, silver);
  box(f.g, f.X(EARW - 1), f.Y(H1), 0, W - 2*EARW + 2, 3.0, ZR + FL, silver);
  for (const u of [EAR_U, W - EAR_U]) for (const v of EAR_V) rackScrew(f, u, v, ZR + FL);
  for (let i = 0; i < 16; i++) isIn ? combo(f, cu(i), cv, {series:'A', screwKind:'torx'}) : xlrM(f, cu(i), cv, {series:'A', screwKind:'torx'});
  /* 指示燈：SC 紅、電源藍（Thomann 通電照②） */
  for (const [u, v, col] of [[isIn ? 41.8 : 42.5, isIn ? 32.8 : 32.5, '#ff3b30'], [441.9, 32.3, '#3b6cff']]){
    ring(f, u, v, 1.3, 1.75, 0.4, mat('ledBez', '#222426', 0.4, 0.3));
    led(f, u, v, col, true, 1.3);
  }
  /* 背板零件 */
  dcJack(r, 31.3, 27.5, {locking:true});
  usbB(r, 167.6, 29.9);
  /* 背板 RJ45 沒有 LED、開口內黑色；兩顆 XLR 都是銀色 Torx 螺絲，孔距 19.8 × 19.8（r06 量得②） */
  rj45(r, 199.2, 29.4, {dark:true}); rj45(r, 230.8, 29.4, {dark:true});
  xlrF(r, 269.0, 22.8, {series:'A', metalTab:true, screwKind:'torx'});
  xlrM(r, 319.3, 22.8, {series:'A', screwKind:'torx'});
  slideSw(r, 360.3, 30.3, isIn ? 0 : -1);
  slideSw(r, 401.7, 30.3, isIn ? 1 : -1);
  /* 沒有後鎖耳：Thomann 機底照 r09 機背兩角無外凸②；Sweetwater 背板照兩端那片帶孔黑耳是前鎖耳背面的透視（比背板矮）。12-05 前誤加，Gemini 盲核指出 */
  for (const c of Dv.g.children) c.position.z -= 2.4;
  Dv.g.userData.ports = {slave:[269.0, 22.8], master:[319.3, 22.8]};
  return Dv.g;
}

/* ---------- Behringer SC16-I（選項：取代 DN4816-I）----------
   前後板座標：原廠產品照（正面 4762 px、背面 4716 px，每 mm 9.863 px）量得①，見 research/SC16-I-面板量測.md。
   尺寸 483 × 169 × 49 mm（Thomann、Muziker②）；機身深 160 是推定的（169 扣掉背板接頭與面板凸出④）。
   背板 u 從背面看的左緣算，背板寬 434；背面照有透視，以背板中心換算。 */
function buildSC16I(){
  const W = 482.6, BW = 434, BH = 43.4, D = 160, WT = '#eceded', PANEL = '#2a2b2d';
  const cu = i => 42.0 + i * 24.45, CV = 23.7;
  const EU = [8.3, W - 8.3], EV = [6.1, 37.9];
  const T = (x, s, u, v, cap, o) => txt(x, s, u, v, cap / 0.72, Object.assign({font:FONT.din, weight:700, color:WT}, o || {}));
  const iconM = (x, cx, cy, h, col) => {   // MIDI 的粗體方角 m
    const w = h * 0.86; rrect(x, cx, cy, w, h, h * 0.12, col);
    x.fillStyle = PANEL; for (const k of [-1, 1]) x.fillRect(cx + k * w * 0.19 - w * 0.07, cy - h * 0.16, w * 0.14, h * 0.66);
  };
  const iconPwr = (x, cx, cy, h, col) => { circ(x, cx, cy, h * 0.44, null, col, h * 0.11); x.save(); x.strokeStyle = col; x.lineWidth = h * 0.11; x.beginPath(); x.moveTo(cx, cy - h * 0.24); x.lineTo(cx, cy + h * 0.2); x.stroke(); x.restore(); };
  const iconLink = (x, cx, cy, h, col) => {   // StageCONNECT：上下兩個相扣的環
    x.save(); x.strokeStyle = col; x.lineWidth = h * 0.11;
    x.beginPath(); x.arc(cx + h * 0.05, cy - h * 0.2, h * 0.21, Math.PI * 0.75, Math.PI * 2.25); x.stroke();
    x.beginPath(); x.arc(cx - h * 0.05, cy + h * 0.2, h * 0.21, -Math.PI * 0.25, Math.PI * 1.25); x.stroke(); x.restore();
  };
  const logo = (x, cx, cy, w, cap) => txtFit(x, 'behringer', cx, cy, cap, w, {font:'"Avenir Next","Century Gothic","Futura","Helvetica Neue",Arial,sans-serif', weight:500, color:WT});
  const front = (x) => {
    x.fillStyle = PANEL; x.fillRect(0, 0, W, H1); grain(x, W, H1, 0.25, 41);
    /* 鎖耳是機身側板折出來的：折線處一道圓角高光＋陰影，面板內側上下各一個小缺口 */
    for (const [u0, s] of [[23.9, 1], [W - 23.9, -1]]){
      const g = x.createLinearGradient(u0 - s * 1.2, 0, u0 + s * 1.6, 0);
      g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.45, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(Math.min(u0 - s * 1.2, u0 + s * 1.6), 0, 2.8, H1);
      x.fillStyle = '#0a0a0b'; for (const v of [4.7, 38.4]) x.fillRect(u0 + s * 1.1 - 0.35, v - 0.9, 0.7, 1.8);
    }
    for (const u of EU) for (const v of EV) earSlot(x, u, v, 9.6, 7.1);
    for (let i = 0; i < 16; i++){ holeShadow(x, cu(i), CV, 11.4); T(x, String(i + 1), cu(i), 38.6, 2.4); }
    T(x, 'LINE', 225.5, 38.6, 2.4);
    /* TRIAD 標誌：三片構成的三角形＋小字 */
    x.save(); x.fillStyle = WT; x.beginPath(); x.moveTo(32.9, 35.6); x.lineTo(34.5, 38.4); x.lineTo(31.3, 38.4); x.closePath(); x.fill();
    x.strokeStyle = PANEL; x.lineWidth = 0.28; x.beginPath(); x.moveTo(32.9, 37.3); x.lineTo(32.1, 38.4); x.moveTo(32.9, 37.3); x.lineTo(33.9, 37.3); x.moveTo(32.9, 37.3); x.lineTo(32.4, 36.5); x.stroke(); x.restore();
    txtFit(x, 'TRIAD', 32.9, 40.6, 0.85, 4.4, {font:FONT.hel, weight:700, color:WT});
    logo(x, 437.5, 13.6, 30.0, 4.5);
    drawModelName(x, 'SC16-I', 437.55, 23.55, 2.5, 11.5, WT);
    iconLink(x, 427.7, 38.8, 3.8, WT); iconM(x, 437.6, 38.8, 2.9, WT); iconPwr(x, 447.3, 38.8, 3.4, WT);
  };
  const rear = (x) => {
    x.fillStyle = '#2c2d2f'; x.fillRect(0, 0, BW, BH); grain(x, BW, BH, 0.45, 42);
    const t = (s, u, v, cap, o) => T(x, s, u, v, cap, o);
    const tag = (s, u, v, w) => { rrect(x, u, v, w, 2.5, 0.6, '#e6e7e8'); txt(x, s, u, v + 0.05, 1.75 / 0.72, {font:FONT.din, weight:700, color:'#2c2d2f'}); };
    x.strokeStyle = 'rgba(230,231,232,.85)'; x.lineWidth = 0.35;
    for (const u of [88.8, 181.8, 254.8]){ x.beginPath(); x.moveTo(u, 5.6); x.lineTo(u, 41.1); x.stroke(); }
    /* 兩端是側板折邊的長槽（背面照 x 215～232②） */
    x.fillStyle = '#0b0b0c'; for (const u of [1.6, BW - 1.6]){ x.fillRect(u - 0.45, 4.6, 0.9, 34.7); x.fillRect(u - (u < 9 ? 0.45 : 0.9), 4.6, 1.35, 0.6); x.fillRect(u - (u < 9 ? 0.45 : 0.9), 38.7, 1.35, 0.6); }
    iconDCpol(x, 33.3, 36.5, 4.6, WT); t('12V IN ⎓ 2.5A', 33.3, 40.3, 1.9);
    rrect(x, 75.6, 28.8, 4.6, 2.0, 1.0, null, WT, 0.35);
    /* Ultranet：UN 圖示＋標題、遠端供電開關 ON／OFF，L 形線連到 OUT 1 */
    x.save(); x.strokeStyle = WT; x.lineWidth = 0.5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(125.3, 5.2); x.lineTo(125.3, 7.0); x.quadraticCurveTo(125.3, 8.1, 126.4, 8.1); x.quadraticCurveTo(127.5, 8.1, 127.5, 7.0); x.lineTo(127.5, 5.2);
    x.moveTo(128.4, 8.1); x.lineTo(128.4, 5.0); x.lineTo(130.2, 8.1); x.lineTo(130.2, 4.6); x.stroke();
    x.beginPath(); x.moveTo(129.6, 5.2); x.lineTo(130.2, 4.4); x.lineTo(130.8, 5.2); x.stroke();
    x.lineWidth = 0.3; x.beginPath(); x.moveTo(105.5, 36.0); x.lineTo(105.5, 39.4); x.quadraticCurveTo(105.5, 40.4, 106.5, 40.4); x.lineTo(131.6, 40.4); x.stroke(); x.restore();
    t('ULTRANET', 140.0, 6.4, 2.0); t('ON', 96.7, 30.4, 1.8); t('OFF', 115.4, 30.4, 1.8);
    t('STAGECONNECT', 135.6, 18.5, 1.8); t('ANALOG  16 IN', 161.6, 18.5, 1.8);
    tag('1', 135.6, 40.6, 4.6); tag('OUT', 148.6, 40.6, 7.4); tag('2', 161.6, 40.6, 4.6);
    /* StageCONNECT：CLIENT 母座、HOST 公座（藍色外殼），HOST 下標 12V ⎓ 18W */
    iconLink(x, 206.2, 6.0, 3.6, WT); t('STAGECONNECT', 220.3, 6.4, 2.0);
    t('CLIENT', 200.6, 40.4, 1.9); t('12V ⎓ 18W', 236.1, 36.8, 1.8); t('HOST', 236.1, 40.4, 1.9);
    iconM(x, 280.9, 6.4, 2.5, WT); t('MIDI', 287.0, 6.4, 2.0);
    t('IN', 271.3, 40.4, 1.9); tag('OUT', 297.4, 40.6, 7.4);
    logo(x, 369.2, 21.6, 50.0, 7.4);
  };
  /* 側板：後段一片長方形散熱孔陣列（原廠斜視照①，粗量） */
  const side = (x, right) => {
    x.fillStyle = '#26272a'; x.fillRect(0, 0, D, BH); grain(x, D, BH, 0.4, right ? 43 : 44);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++){
      const fromBack = 10 + c * 5.4; rrect(x, right ? D - fromBack : fromBack, 12 + r * 4.8, 3.6, 2.2, 0.5, '#060607');
    }
  };
  const top = (x) => { x.fillStyle = '#26272a'; x.fillRect(0, 0, BW, D); grain(x, BW, D, 0.3, 45);
    /* 頂蓋：前緣中央與後緣各一顆黑色沉頭螺絲（斜視照①），後兩角④ */
    for (const [u, v] of [[BW/2, 5], [BW/2, D - 5], [7, D - 5], [BW - 7, D - 5]]){ circ(x, u, v, 2.0, '#101112'); circ(x, u, v, 2.0, null, '#3a3c3f', 0.35); circ(x, u, v, 0.7, '#050505'); } };
  const bottom = (x) => { x.fillStyle = '#232426'; x.fillRect(0, 0, BW, D); grain(x, BW, D, 0.3, 46);
    rrect(x, BW/2, D*0.5, 90, 50, 2, '#2c2e30', '#3e4043', 0.4); };
  const Dv = chassis({w:W, h:H1, t:2.0, bw:BW, bh:BH, d:D, front, rear, side, top, bottom, ppm:16, rearPpm:18, panelMetal:0.25, panelRough:0.62,
    bodyMat:mat('sc16Body', '#26272a', 0.6, 0.3)});
  const f = Dv.front, r = Dv.rear;
  for (const u of EU) for (const v of EV) rackScrew(f, u, v, 0);
  for (let i = 0; i < 16; i++) combo(f, cu(i), CV, {series:'A', screwKind:'torxBlack', screwR:2.55, brand:'ZWEE', tabDy:15.2, tabW:10.5, tabH:6.0});
  /* 燈：StageCONNECT 綠、MIDI 綠、電源黃（原廠照為點亮狀態①） */
  for (const [u, col] of [[427.7, '#39e25a'], [437.6, '#39e25a'], [447.3, '#ffe032']]) led(f, u, 33.5, col, true, 1.6);
  /* 背板零件 */
  dcJack(r, 33.3, 27.4, {locking:true});
  rbox(r.g, r.X(75.6), r.Y(34.5), -0.1, 8.8, 3.0, 0.9, 1.5, 0.2, M.nickel());            // USB-C 母座
  rbox(r.g, r.X(75.6), r.Y(34.5), 0.15, 7.9, 2.2, 0.7, 1.1, 0.1, M.hole());
  box(r.g, r.X(75.6) - 2.7, r.Y(34.5) - 0.35, 0.2, 5.4, 0.7, 0.5, mat('usbcTongue', '#1c1d1f', 0.5, 0.1));
  slideSw(r, 105.6, 30.6, -1);
  rj45(r, 135.6, 29.3, {dark:true}); rj45(r, 161.6, 29.3, {dark:true});
  const blue = mat('scBlue', '#2b4fb3', 0.42, 0.15);
  xlrF(r, 200.6, 23.1, {series:'A', metalTab:true, screwKind:'torxBlack', housing:blue, faceFill:'#3253b6', ringR:11.3});
  xlrM(r, 236.1, 24.3, {series:'A', screwKind:'torxBlack', housing:blue});
  for (const u of [271.3, 297.4]) din5(r, u, 24.8, {noScrew:true});
  /* 走線用：StageCONNECT 進出與 DC 座的背板座標 */
  Dv.g.userData.ports = {slave:[200.6, 23.1], master:[236.1, 24.3], dc:[33.3, 27.4]};
  Dv.g.userData.depth = D;
  /* 原廠照機底有兩條腳墊（高約 5 mm），上架會撞到下面那台，模型照上架狀態不畫 */
  return Dv.g;
}

/* ---------- Furman PL-PLUS C ----------
   前面板：Sweetwater PLPLUSC-xlarge 主線親量；背板：Reverb 賣家照（③）與手冊 p.6（②）。 */
function buildPLPlusC(){
  const W = 482.6, BW = 431.8, BH = 43, D = 267;
  const front = (x) => {
    brushed(x, W, H1, '#141516', 1.2);
    /* 兩端凸塊（耳罩）在 3D 另做；這裡只畫鎖耳槽 */
    for (const u of [EAR_U, W - EAR_U]) for (const v of EAR_V) earSlot(x, u, v, 10.4, 6.2);
    /* 調光鈕刻度點 */
    txt(x, 'LAMP DIMMER', 106.6, 10.4, 1.75, {font:FONT.dinc, color:'#ecedea'});
    txt(x, 'ON/OFF', 106.6, 35.5, 1.75, {font:FONT.dinc, color:'#ecedea'});
    for (let k = 0; k < 7; k++){ const a = Math.PI*(0.78 + k*0.24); circ(x, 106.6 + Math.cos(a)*7.4, 21.8 + Math.sin(a)*7.4, 0.35 + k*0.06, '#ecedea'); }
    /* 電壓表 */
    txt(x, 'VOLTAGE METER', 246.3, 12.5, 1.85, {font:FONT.dinc, color:'#ecedea'});
    rrect(x, 243.6, 21.8, 103, 6.2, 0.6, '#0a0a0b', 'rgba(255,255,255,.08)', 0.3);
    [[90, 196.3], [100, 221.2], [110, 246.1], [120, 271.6], [128, 291.7]].forEach(([n, u]) => { x.fillStyle = '#ecedea'; x.fillRect(u - 0.15, 26.6, 0.3, 2.2); txt(x, String(n), u, 31.6, 1.85, {font:FONT.dinc, color:'#ecedea'}); });
    /* 指示燈字 */
    txt(x, 'PROTECTION', 373.3, 31.8, 1.55, {font:FONT.dinc, color:'#ecedea'}); txt(x, 'OK', 373.3, 35.4, 1.55, {font:FONT.dinc, color:'#ecedea'});
    txt(x, 'EXTREME', 385.6, 31.8, 1.55, {font:FONT.dinc, color:'#ecedea'}); txt(x, 'VOLTAGE', 385.6, 35.4, 1.55, {font:FONT.dinc, color:'#ecedea'});
    /* 開關凹框 */
    rrect(x, 417.2, 21.5, 21.4, 25.6, 1.2, '#0b0b0c');
  };
  const rear = (x) => {
    x.fillStyle = '#151617'; x.fillRect(0, 0, BW, BH); grain(x, BW, BH, 0.5, 41);
    const t = (s, u, v, sz, o) => txt(x, s, u, v, sz || 1.5, Object.assign({font:FONT.dinc, color:'#e6e7e4'}, o || {}));
    t('15A', 38.5, 8.4); t('CIRCUIT BREAKER', 38.5, 36.5, 1.2);
    t('AC LINE 120V 60Hz 15A', 15, 40.2, 1.05);
    /* 兩組插座的括號與字 */
    x.strokeStyle = '#e6e7e4'; x.lineWidth = 0.3;
    const brk = (u0, u1, s) => { x.beginPath(); x.moveTo(u0, 37); x.lineTo(u0, 38.6); x.lineTo(u1, 38.6); x.lineTo(u1, 37); x.stroke(); t(s, (u0 + u1)/2, 40.6, 1.3); };
    brk(62, 197, 'BANK 1'); brk(215, 372, 'BANK 2');
    t('MAXIMUM LOAD 15A / 1800 WATTS TOTAL', 129, 4.2, 1.15);
    t('LAMP 12V 0.5A', 390.1, 8.2, 1.3); t('LAMP POWER', 414, 8.2, 1.2);
    t('ON', 414, 36.2, 1.1); t('OFF', 414, 39.4, 1.1);
    t('FURMAN', 300, 4.2, 1.6, {italic:true});
  };
  const side = (x, right) => { x.fillStyle = '#18191a'; x.fillRect(0, 0, D, BH); grain(x, D, BH, 0.4, right ? 42 : 43); circ(x, right ? D - 30 : 30, 30, 1.5, '#050505'); circ(x, right ? D - 42 : 42, 30, 1.5, '#050505'); };
  const top = (x) => { x.fillStyle = '#19191a'; x.fillRect(0, 0, BW, D); grain(x, BW, D, 0.3, 44);
    for (const [u, v] of [[8, 10], [120, 10], [310, 10], [424, 10], [8, 130], [216, 140], [424, 130], [8, 257], [216, 257], [424, 257]]) circ(x, u, v, 1.5, '#38393b'); };
  const Dv = chassis({w:W, h:H1, t:3.05, bw:BW, bh:BH, d:D, front, rear, side, top, ppm:7, rearPpm:8, panelMetal:0.55, panelRough:0.4});
  const f = Dv.front, r = Dv.rear;
  /* 兩端凸起的耳罩：左塊刻 FURMAN、右塊鑲 PL-PLUS C 銘牌 */
  const earM = mat('furEar', '#1b1c1d', 0.75, 0.2);
  const earTex = (left) => texMat(canvasTex(48, H1, 12, x => {
    x.fillStyle = '#1b1c1d'; x.fillRect(0, 0, 48, H1); grain(x, 48, H1, 1, left ? 51 : 52);
    if (left) txt(x, 'FURMAN', 22.8, 21.8, 4.8, {font:FONT.hel, color:'#b9bcbf', weight:800, italic:true, sx:1.05});
  }), 0.7, 0.2);
  for (const [u0, u1, left] of [[0, 48, true], [436.8, W, false]]){
    const w = u1 - u0, pm = earTex(left);
    const g = new T3.BoxGeometry(w, H1, 2);
    const me = mesh(g, [earM, earM, earM, earM, pm, earM]); me.position.set(f.X((u0 + u1)/2), f.Y(H1/2), 1); f.g.add(me);
  }
  /* 右側銘牌 */
  rbox(f.g, f.X(460.4), f.Y(23.2), 2, 37.5, 11.5, 1.2, 1, 0.3, mat('furPlate', '#2f3133', 0.45, 0.6));
  decal(f, 460.4, 23.2, 37.5, 11.5, texMat(canvasTex(37.5, 11.5, 20, x => { x.fillStyle = 'rgba(0,0,0,0)'; txt(x, 'PL-PLUS C', 18.75, 6, 5, {font:FONT.hel, color:'#c9cccf', weight:500, italic:true}); }), 0.5, 0.4, {transparent:true}), 3.25);
  for (const u of [36.7, 446.7]) for (const v of [8.6, 35]) screw(f.g, f.X(u), f.Y(v), 2, 2.2, 'black');
  for (const u of [EAR_U, W - EAR_U]) for (const v of EAR_V) rackScrew(f, u, v, 2);
  /* 前插座、調光鈕、兩支抽拉燈 */
  nema(f, 70.9, 22, {w:27, h:27, d:2.6});
  knob(f, 106.6, 21.8, 4.8, 6.5, {capColor:'#1c1d1e'});
  ring(f, 106.6, 21.8, 4.8, 5.6, 6.6, M.nickel());
  for (const u of [146, 340.3]){
    ring(f, u, 22.6, 15.4, 17, 2.2, mat('lampBez', '#0c0c0d', 0.15, 0.4));
    cylZ(f.g, f.X(u), f.Y(22.6), 0, 15.2, 6.4, mat('lampCap', '#111213', 0.2, 0.3), 48);
    decal(f, u, 22.6, 22, 22, texMat(canvasTex(22, 22, 20, x => {
      x.fillStyle = 'rgba(0,0,0,0)';
      x.save(); x.translate(11, 11); x.transform(1, 0, -0.32, 1, 0, 0);
      x.fillStyle = 'rgba(70,72,75,.55)'; x.fillRect(-4, -8, 3.2, 16); x.fillRect(-4, -8, 9.5, 3.2); x.fillRect(-4, -1.8, 7, 3);
      x.restore();
    }), 0.25, 0.3, {transparent:true}), 6.45);
  }
  /* 電壓表 20 顆：8 紅、2 琥珀、6 綠、2 琥珀、2 紅（後兩組顏色未查到，④），亮到第 16 顆（約 120 V） */
  for (let k = 0; k < 20; k++){
    const col = k < 8 ? '#ff2a1e' : k < 10 ? '#ff9a1a' : k < 16 ? '#5cff3a' : k < 18 ? '#ff9a1a' : '#ff2a1e';
    led(f, 195.5 + k * 5.12, 21.8, col, k < 16, 1.15);
  }
  /* SMP 貼紙 */
  decal(f, 379.4, 10.9, 15.6, 6.2, texMat(canvasTex(15.6, 6.2, 30, x => {
    rrect(x, 7.8, 3.1, 15.6, 6.2, 0.5, '#f1f0ea'); txt(x, 'SMP', 7.8, 2.5, 3.6, {font:FONT.hel, color:'#16171a', weight:500}); txt(x, 'EVS·LiFT', 7.8, 5.2, 1.3, {font:FONT.hel, color:'#6a6c70', weight:400});
  }), 0.6, 0), 0.05);
  led(f, 373.3, 21.8, '#6dff3a', true, 1.9);
  led(f, 385.6, 21.8, '#ff2a1e', false, 1.6);
  /* 電源翹板 */
  rbox(f.g, f.X(417.2), f.Y(21.5), -0.5, 19.4, 23.6, 1.6, 1.2, 0.3, mat('rockB2', '#0e0f10', 0.5, 0));
  const rk = box(f.g, f.X(417.2) - 8, f.Y(21.5) - 10, 0.6, 16, 20, 3.4, mat('rock2', '#18191a', 0.35, 0)); rk.rotation.x = 0.14;
  const io = mesh(geoKey('pl16x20', () => new T3.PlaneGeometry(16, 20)), texMat(canvasTex(16, 20, 30, x => {
    x.fillStyle = '#18191a'; x.fillRect(0, 0, 16, 20); x.fillStyle = '#efefec'; x.fillRect(7.5, 3, 1, 4.6); circ(x, 8, 14.2, 2.1, null, '#efefec', 0.75);
  }), 0.35, 0), false);
  io.position.set(f.X(417.2), f.Y(21.5), 4.05); io.rotation.x = 0.14; f.g.add(io);
  /* 背板：斷路器、8 個插座（插座在 1U 背板橫放）、BNC 燈座、燈開關、電源線 */
  cylZ(r.g, r.X(38.5), r.Y(22), 0, 6.6, 2.2, M.nickel(), 6);
  cylZ(r.g, r.X(38.5), r.Y(22), 2.2, 4.4, 5, mat('breaker', '#101011', 0.5, 0), 28);
  const outU = [74.3, 128.8, 184.3, 229.0, 261.3, 293.5, 326.6, 358.8];
  for (const u of outU){
    const og = new T3.Group(); og.position.set(r.X(u), r.Y(21), 0); og.rotation.z = Math.PI/2; r.g.add(og);
    nema({g:og, w:0, h:0, X:v => v, Y:v => -v}, 0, 0, {w:24, h:29, d:2.2});
  }
  bnc(r, 390.1, 22);
  rbox(r.g, r.X(414), r.Y(28), 0, 6, 9, 1, 0.8, 0.2, M.plastic());
  const tg = cylZ(r.g, r.X(414), r.Y(26), 1, 1.1, 7, M.nickel(), 12); tg.rotation.x = -0.4;
  /* 固定式電源線：左端出線、護套、線往後垂下（10 ft 線只做一小段） */
  cylZ(r.g, r.X(15), r.Y(22), 0, 7, 4, M.rubber(), 24);
  cylZ(r.g, r.X(15), r.Y(22), 4, 5.2, 22, M.rubber(), 24, 4.2);
  const cord = new T3.CatmullRomCurve3([new T3.Vector3(r.X(15), r.Y(22), 24), new T3.Vector3(r.X(15), r.Y(22), 42), new T3.Vector3(r.X(15), r.Y(22) - 20, 56), new T3.Vector3(r.X(18), r.Y(22) - 60, 60)]);
  r.g.add(mesh(new T3.TubeGeometry(cord, 24, 4.2, 12), M.rubber()));
  return Dv.g;
}

/* ---------- MIPRO MI-909T ----------
   前面板：原廠產品圖（主線量）；背板：原廠手冊 Fig.1（①）。 */
function buildMI909T(antennaMode){
  const W = 210, BW = 206, BH = 42.5, D = 206 - 3;
  const front = (x) => {
    x.fillStyle = '#2a2c2f'; x.fillRect(0, 0, W, H1); grain(x, W, H1, 1.2, 61);
    const g = x.createLinearGradient(0, 0, 0, H1); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, W, H1);
    /* 中央黑色玻璃窗 */
    rrect(x, 105.5, 21.8, 95, 38, 1, '#070809', 'rgba(255,255,255,.10)', 0.4);
    const t = (s, u, v, sz, o) => txt(x, s, u, v, sz || 1.6, Object.assign({font:FONT.hel, color:'#e9eae7', weight:700}, o || {}));
    t('POWER', 11, 5.8); t('MONITOR', 24, 5.8); t('VOLUME', 40, 5.8);
    iconHeadphone(x, 24, 10.6, 3, '#e9eae7');
    x.fillStyle = '#e9eae7'; x.fillRect(4.4, 16.2, 0.4, 2.2); circ(x, 4.6, 24.6, 1, null, '#e9eae7', 0.35);
    x.strokeStyle = '#e9eae7'; x.lineWidth = 0.3; x.beginPath(); x.moveTo(28, 10.6); x.lineTo(36, 10.6); x.stroke();
    t('L', 65, 5.4, 1.5); t('R', 70.6, 5.4, 1.5);
    ['PEK', '-12', '-20', '-30', '-40'].forEach((s, i) => t(s, 67.8, 10.4 + i*4.4, 1.05));
    t('SOURCE', 67.8, 35, 1.25);
    txt(x, 'MI', 110.7, 6.6, 3, {font:FONT.hel, color:'#f2f2ef', weight:800});
    txt(x, 'PRO', 117.7, 6.6, 3, {font:FONT.hel, color:'#f2f2ef', weight:800});
    circ(x, 112.4, 4.6, 0.55, '#e3262d');
    rrect(x, 114.5, 18, 67, 19.5, 0.6, '#0b0c0d');
    txt(x, 'MI-909T', 99.5, 32.6, 1.85, {font:FONT.hel, color:'#f2f2ef', weight:800});
    txt(x, 'Digital', 112.6, 32.6, 1.85, {font:FONT.hel, color:'#e3262d', weight:800, italic:true});
    txt(x, 'Stereo Transmitter', 128.6, 32.6, 1.85, {font:FONT.hel, color:'#f2f2ef', weight:700});
    t('ACT', 163, 34.6, 1.5);
    x.fillStyle = '#e9eae7'; x.fillRect(183.4, 4.2, 1.8, 1.8); t('SET', 188.6, 5.2, 1.5);
    t('◀ CONTROL ▶', 186, 37.6, 1.45);
  };
  const lcd = canvasTex(65, 18, 14, x => {
    const g = x.createLinearGradient(0, 0, 0, 18); g.addColorStop(0, '#c9d64a'); g.addColorStop(1, '#a9bd2c'); x.fillStyle = g; x.fillRect(0, 0, 65, 18);
    const c = '#1d2410';
    txt(x, 'GR', 6.2, 5.6, 4.4, {font:FONT.mono, color:c, weight:700}); txt(x, 'CH', 16.4, 5.6, 4.4, {font:FONT.mono, color:c, weight:700});
    txt(x, 'AF L R EQ', 31.5, 3.6, 1.6, {font:FONT.hel, color:c, weight:700}); txt(x, 'MK', 24.6, 6.8, 1.6, {font:FONT.hel, color:c, weight:700});
    iconHeadphone(x, 30, 6.8, 2, c);
    x.fillStyle = c; x.fillRect(34, 6, 4, 1.4);
    x.strokeStyle = c; x.lineWidth = 0.45; x.strokeRect(41, 4.2, 3.2, 3.4); x.beginPath(); x.arc(42.6, 4.2, 1.4, Math.PI, 0); x.stroke();
    x.beginPath(); x.moveTo(57, 2.4); x.lineTo(59, 5); x.lineTo(61, 2.4); x.moveTo(59, 2.4); x.lineTo(59, 8); x.stroke(); txt(x, 'H', 62.4, 7.4, 1.6, {font:FONT.hel, color:c, weight:700});
    txt(x, '02', 6.2, 13.4, 4, {font:FONT.mono, color:c, weight:700}); txt(x, '03', 16.4, 13.4, 4, {font:FONT.mono, color:c, weight:700});
    txt(x, '513.025MHz', 43, 13.2, 5.2, {font:FONT.mono, color:c, weight:700, sx:0.92});
  });
  const rear = (x) => {
    x.fillStyle = '#232527'; x.fillRect(0, 0, BW, BH); grain(x, BW, BH, 0.8, 62);
    const t = (s, u, v, sz) => txt(x, s, u, v, sz || 1.5, {font:FONT.hel, color:'#e9eae7', weight:700});
    t('ANTENNA', 27, 4.4); t('50Ω', 27, 38.8, 1.3);
    t('OUT', 46.5, 10.4, 1.3); t('IN', 59.5, 10.4, 1.3); t('REMOTE', 53, 34, 1.4);
    t('LOOP OUT', 92.5, 7.2); t('L', 84.5, 34, 1.4); t('R', 100.5, 34, 1.4);
    t('AF IN (L)', 127, 37.6, 1.35); t('MONO', 127, 40.4, 1.25); t('AF IN (R)', 162, 37.6, 1.35);
    t('DC IN', 193.5, 32.6, 1.35); t('(12~15V)', 193.5, 35.4, 1.25); iconDCpol(x, 193.5, 8.6, 3, '#e9eae7');
    holeShadow(x, 127, 21, 11.5); holeShadow(x, 162, 21, 11.5);
  };
  const side = (x, right) => { x.fillStyle = '#25272a'; x.fillRect(0, 0, D, BH); grain(x, D, BH, 0.6, right ? 63 : 64);
    const near = right ? 12 : D - 12 - 6*7; for (let i = 0; i < 6; i++) rrect(x, near + 3.5 + i*7, 16, 3, 16, 1.5, '#08090a'); };
  const top = (x) => { x.fillStyle = '#26282b'; x.fillRect(0, 0, BW, D); grain(x, BW, D, 0.5, 65);
    rrect(x, 30, D - 6, 14, 4, 1, '#151617'); rrect(x, BW - 30, D - 6, 14, 4, 1, '#151617');
    for (const [u, v] of [[6, 6], [BW - 6, 6], [6, D - 14], [BW - 6, D - 14]]) circ(x, u, v, 1.4, '#3b3d40'); };
  const Dv = chassis({w:W, h:H1, t:2.6, bw:BW, bh:BH, d:D, front, rear, side, top, ppm:10, rearPpm:10, panelMetal:0.35, panelRough:0.55});
  const f = Dv.front, r = Dv.rear;
  /* 前框兩側略凸的邊條 */
  for (const u of [1.2, W - 1.2]) box(f.g, f.X(u) - 1.2, 0, 0, 2.4, H1, 1.2, mat('mipFrame', '#34373a', 0.45, 0.5));
  glass(f, 105.5, 21.8, 95, 38, 0.15);
  screenPlane(f, 114.5, 18, 65, 18, lcd, 0.85, 0.1);
  cylZ(f.g, f.X(11), f.Y(21.8), 0, 3.6, 3.2, mat('pwrBtn', '#121314', 0.45, 0.1), 24);
  trs(f, 24, 21.8, {r:4.8, h:1.6, nut:'gold'});
  knob(f, 40, 21.8, 6.4, 7, {rot:-2.2});
  ['PEK', '-12', '-20', '-30', '-40'].forEach((s, i) => { const lit = i >= 2; led(f, 65, 10.4 + i*4.4, i === 0 ? '#ff2a1e' : '#3cff4a', lit, 0.8); led(f, 70.6, 10.4 + i*4.4, i === 0 ? '#ff2a1e' : '#3cff4a', lit, 0.8); });
  ring(f, 163, 19.5, 4, 5.6, 1.6, M.plastic());
  disc(f, 163, 19.5, 4, mat('actWin', '#1a0606', 0.1, 0.2), -0.4);
  /* CONTROL 大旋鈕：外圈 6 個防滑缺口 */
  const ck = knob(f, 186, 21, 10.4, 8, {cap:'plain', taper:0.97});
  for (let k = 0; k < 6; k++){ const a = k * Math.PI / 3; const n = box(f.g, 0, 0, 0, 3.2, 4.4, 8.2, mat('ctrlNotch', '#0a0a0b', 0.6, 0)); n.position.set(f.X(186) + Math.cos(a)*9.6, f.Y(21) + Math.sin(a)*9.6, 4.1); n.rotation.z = a; }
  /* 背板 */
  tnc(r, 27, 21);
  rj11(r, 46.5, 21); rj11(r, 59.5, 21);
  trs(r, 84.5, 21, {r:5.2}); trs(r, 100.5, 21, {r:5.2});
  combo(r, 127, 21, {metalTab:true}); combo(r, 162, 21, {metalTab:true});
  dcJack(r, 193.5, 20);
  rbox(r.g, r.X(199.5), r.Y(15.5), 0, 4, 7, 4, 0.8, 0.3, M.plastic());   // 壓線夾
  /* 天線：TNC 接頭＋轉向關節＋錐形桿（長度原廠未載，取 180 mm，④） */
  const ant = new T3.Group(); ant.position.set(r.X(27), r.Y(21), 10.6); r.g.add(ant);
  const amB = mat('antBase', '#151617', 0.45, 0.2);
  cylZ(ant, 0, 0, 0, 6.2, 11, mat('antNut', '#b9bdc1', 0.35, 0.9), 6);
  const joint = new T3.Group(); joint.position.set(0, 0, 15); ant.add(joint);
  joint.add(mesh(geoKey('antJ', () => new T3.SphereGeometry(5.4, 20, 12)), amB));
  const whip = mesh(geoKey('antW', () => { const g = new T3.CylinderGeometry(2.1, 4.6, 175, 20); g.translate(0, 87.5 + 4, 0); return g; }), amB);
  const tip = mesh(geoKey('antT', () => new T3.SphereGeometry(2.2, 14, 8)), amB); tip.position.y = 179;
  const rod = new T3.Group(); rod.add(whip); rod.add(tip); joint.add(rod);
  /* 背板朝內時直立會穿過上下層，預設收平往機身中線；可切直立或卸下 */
  rod.rotation.set(0, 0, 0);
  if (antennaMode === 'flat') rod.rotation.z = -Math.PI/2;    // 沿面板橫放，指向本機中線
  if (antennaMode === 'off') ant.visible = false;
  Dv.g.userData.antenna = {ant, rod};
  return Dv.g;
}
/* MI-909T 雙機上架套件：兩片 L 型鎖耳＋中間連接片（套件型號與外觀未查到實拍，④） */
function buildMI909Pair(antennaMode){
  const g = new T3.Group();
  const a = buildMI909T(antennaMode), b = buildMI909T(antennaMode);
  a.position.x = -105.4; b.position.x = 105.4;
  g.add(a); g.add(b);
  const km = mat('kitBlk', '#16171a', 0.6, 0.35);
  /* 鎖耳從機身外緣 210.8 伸到面板外緣 241.3，孔心在 ±232.55 */
  const EW = 241.3 - 210.8, EC = 210.8 + EW/2, hx = 232.55 - EC;
  for (const s of [-1, 1]){
    const eg = new T3.Group(); eg.position.set(s * EC, 0, 0); g.add(eg);
    rbox(eg, 0, H1/2, 0, EW, H1, 2.4, 1.2, 0.3, km, EAR_V.map(v => rrHole(s * hx, H1/2 - v, 10.4, 6.4, 3.2)));
    box(eg, s < 0 ? EW/2 - 2.4 : -EW/2, 0.8, -60, 2.4, H1 - 1.6, 60, km);      // 折到機身側面的那一翼
    for (const v of EAR_V) rackScrew({g:eg, X:u => u, Y:v2 => H1 - v2}, s * hx, v, 2.4);
  }
  /* 中間連接片：鎖在兩台機身頂面靠前處 */
  box(g, -40, H1 - 0.6, -46, 80, 1.6, 40, km);
  for (const dx of [-30, -10, 10, 30]) screw(g, dx, H1 + 1, -26, 1.6, 'black').rotation.x = -Math.PI/2;
  g.userData.pair = [a, b];
  return g;
}
