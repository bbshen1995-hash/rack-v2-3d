/* ============================================================
   器材：通用機殼＋Behringer WING Rack
   器材的區域座標：面板背面在 z=0、面板正面在 z=t，機身往 −z 伸到 −d；
   x 以面板中線為 0，y=0 是面板下緣。前裝直接放在前軌，後裝繞 y 轉 180 度放在後軌。
   ============================================================ */
/* 通用機殼：回傳 {g, front, rear}，front/rear 是可以放零件的面 */
function chassis(o){
  const g = new T3.Group();
  const yb = (o.h - o.bh) / 2;
  /* 機身六面：右、左、頂、底、前（藏在面板後）、背 */
  const edge = o.bodyMat || M.chassis();
  const side = (right) => o.side ? texMat(canvasTex(o.d, o.bh, 4, (x) => o.side(x, right)), 0.65, 0.3) : edge;
  const mats = [side(true), side(false),
    o.top ? texMat(canvasTex(o.bw, o.d, 3, o.top), 0.6, 0.3) : edge, o.bottom ? texMat(canvasTex(o.bw, o.d, 3, o.bottom), 0.6, 0.3) : edge, edge,
    o.rear ? texMat(canvasTex(o.bw, o.bh, o.rearPpm || 7, o.rear), 0.55, 0.25) : edge];
  const body = mesh(new T3.BoxGeometry(o.bw, o.bh, o.d), mats);
  body.position.set(0, yb + o.bh/2, -o.d/2); g.add(body);
  /* 面板：正面貼圖 */
  const pe = o.panelEdge || M.black();
  const pf = texMat(canvasTex(o.w, o.h, o.ppm || 6, o.front), o.panelRough || 0.5, o.panelMetal == null ? 0.35 : o.panelMetal);
  const panel = mesh(new T3.BoxGeometry(o.w, o.h, o.t), [pe, pe, pe, pe, pf, pe]);
  panel.position.set(0, o.h/2, o.t/2); g.add(panel);
  const front = makeFace(g, o.w, o.h, 0, 0, o.t);
  const rear = makeFace(g, o.bw, o.bh, 0, yb, -o.d - 0.05, Math.PI);
  g.userData.rear = rear;   // 走線模組用：背板 (u, v) 換算空間座標
  /* 底部橡膠腳 */
  if (o.feet) for (const [fx, fz] of o.feet){
    const ft = mesh(geoKey('foot', () => new T3.CylinderGeometry(7, 7.5, 3, 20)), M.rubber());
    ft.position.set(fx, yb - 1.5, fz); g.add(ft);
  }
  return {g, front, rear, panel, body};
}

/* ---------- WING Rack ----------
   手冊 Fig.5／6／7／12（①）＋ Thomann、Sweetwater 實拍（②）。量測值見 research/WING-Rack-外觀規格.md。 */
function wingScreenTex(){
  const W = 218.5, H = 146.5;
  return canvasTex(W, H, 9, x => {
    x.fillStyle = '#0b0d10'; x.fillRect(0, 0, W, H);
    const s = W / 705;                                       // 照片像素換 mm
    const P = v => v * s;
    /* 頂列 */
    rrect(x, P(127), P(22), P(250), P(30), 0.6, '#2b2f35');
    txt(x, 'V', P(22), P(22), 3.6, {font:FONT.hel, color:'#e8e8e8', weight:500});
    x.strokeStyle = '#d8d8d8'; x.lineWidth = 0.35;
    for (let i = 0; i < 3; i++){ x.beginPath(); x.moveTo(P(48), P(14 + i*5)); x.lineTo(P(56), P(10 + i*5)); x.lineTo(P(64), P(14 + i*5)); x.lineTo(P(56), P(18 + i*5)); x.closePath(); x.stroke(); }
    txt(x, '1-8', P(90), P(22), 3.6, {font:FONT.hel, color:'#e8e8e8', weight:500});
    /* 狀態格：SIP 48k INT A B C SC */
    rrect(x, P(283), P(20), P(52), P(30), 0.5, '#1b1e22');
    txt(x, 'SIP', P(266), P(13), 1.2, {font:FONT.hel, color:'#ddd'});
    for (const [i, t, c] of [[0, '48K', '#2e9c58'], [1, 'INT', '#2e9c58']]) { rrect(x, P(283 + i*14), P(12), P(12), P(7), 0.2, c); txt(x, t, P(283 + i*14), P(12), 1.0, {font:FONT.hel, color:'#fff'}); }
    for (let i = 0; i < 3; i++){ rrect(x, P(276 + i*9), P(23), P(8), P(7), 0.2, '#e6e6e6'); txt(x, 'ABC'[i], P(276 + i*9), P(23), 1.0, {font:FONT.hel, color:'#111'}); }
    rrect(x, P(285), P(32), P(12), P(6), 0.2, '#e6e6e6'); txt(x, 'SC', P(285), P(32), 0.9, {font:FONT.hel, color:'#111'});
    rrect(x, P(332), P(20), P(28), P(30), 0.5, '#1b1e22');
    x.strokeStyle = '#ddd'; x.lineWidth = 0.3; x.strokeRect(P(326), P(18), P(12), P(10)); x.beginPath(); x.arc(P(332), P(18), P(4), Math.PI, 0); x.stroke();
    rrect(x, P(370), P(20), P(28), P(30), 0.5, '#1b1e22'); x.strokeRect(P(361), P(13), P(8), P(12)); x.strokeRect(P(371), P(13), P(8), P(12)); txt(x, '1', P(365), P(19), 1.4, {font:FONT.hel, color:'#ddd'}); txt(x, '2', P(375), P(19), 1.4, {font:FONT.hel, color:'#ddd'});
    const tabs = [['OVERVIEW', 410], ['FADERS', 452], ['SENDS', 494], ['CONFIG', 536], ['MUTEGRP', 576]];
    for (const [t, cx] of tabs){
      const on = t === 'FADERS';
      rrect(x, P(cx), P(20), P(38), P(30), 0.5, on ? '#f0f0ee' : '#1b1e22');
      const col = on ? '#111' : '#ddd';
      x.fillStyle = col;
      if (t === 'OVERVIEW') for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) x.fillRect(P(cx - 7 + i*5), P(9 + j*4), P(3.4), P(2.6));
      if (t === 'FADERS') for (let i = 0; i < 4; i++){ x.fillRect(P(cx - 8 + i*5), P(8), P(1.2), P(16)); x.fillRect(P(cx - 9.6 + i*5), P(12 + (i % 2)*5), P(4.4), P(2.4)); }
      if (t === 'SENDS') for (let i = 0; i < 3; i++){ x.fillRect(P(cx - 8), P(10 + i*5), P(16), P(1.2)); x.fillRect(P(cx - 4 + i*3), P(8.6 + i*5), P(2.4), P(4)); }
      if (t === 'CONFIG'){ circ(x, P(cx), P(13), P(5), col); circ(x, P(cx), P(13), P(2.2), on ? '#f0f0ee' : '#1b1e22'); x.fillRect(P(cx - 8), P(20), P(16), P(1.6)); }
      if (t === 'MUTEGRP'){ x.beginPath(); x.moveTo(P(cx - 8), P(11)); x.lineTo(P(cx - 4), P(11)); x.lineTo(P(cx), P(7)); x.lineTo(P(cx), P(21)); x.lineTo(P(cx - 4), P(17)); x.lineTo(P(cx - 8), P(17)); x.closePath(); x.fill(); txt(x, '×', P(cx + 6), P(14), 2.2, {font:FONT.hel, color:col}); }
      txt(x, t, P(cx), P(30), 1.35, {font:FONT.hel, color:col, weight:700});
    }
    rrect(x, P(670), P(20), P(66), P(30), 0.5, '#1b1e22');
    txt(x, '04:57:33', P(670), P(15), 2.6, {font:FONT.hel, color:'#ff4b3b', weight:500});
    txt(x, 'SET CLOCK !', P(670), P(27), 1.7, {font:FONT.hel, color:'#ff4b3b', weight:700});
    /* 左側監聽區 */
    rrect(x, P(48), P(310), P(90), P(214), 0.4, '#15181c');
    const mon = [['TALK A', 20, 233, '#b98a12', '#2a2000'], ['TALK B', 20, 268, '#b98a12', '#2a2000'], ['DIM', 20, 313, '#1b6b2d', '#fff'], ['MONO', 20, 348, '#5a2412', '#ffb18f'], ['LR SWAP', 20, 383, '#3a1a10', '#ffb18f'],
                 ['PHONES', 68, 313, '#d9c418', '#222'], ['SPEAKERS', 68, 348, '#24292e', '#e6e6e6'], ['PH+SPK', 68, 383, '#24292e', '#e6e6e6']];
    for (const [t, cx, cy, bg, fg] of mon){ rrect(x, P(cx + 3), P(cy), P(36), P(32), 0.3, bg); txt(x, t, P(cx + 3), P(cy + 10), 1.1, {font:FONT.hel, color:fg, weight:700}); circ(x, P(cx + 3), P(cy - 4), P(5), null, fg, 0.3); }
    /* 8 軌 */
    for (let i = 0; i < 8; i++){
      const cx = P(156 + i*58.4), w = P(52);
      x.fillStyle = '#9ad5ea'; x.fillRect(cx - w/2, P(48), w, P(10));
      rrect(x, cx, P(65), w, P(14), 0.2, '#1f262c');
      txt(x, String(i + 1), cx - w/2 + P(8), P(65), 2.6, {font:FONT.hel, color:'#fff', weight:700, align:'center'});
      circ(x, cx + w/2 - P(8), P(65), P(5), null, '#ddd', 0.25);
      /* 增益鈕 */
      circ(x, cx - P(12), P(91), P(8), '#2a2f33'); x.strokeStyle = '#e4d33a'; x.lineWidth = 0.55; x.beginPath(); x.arc(cx - P(12), P(91), P(8), Math.PI*0.75, Math.PI*2.05); x.stroke();
      for (let k = 0; k < 6; k++){ x.fillStyle = k < 3 ? '#4a7f45' : '#2a2f33'; x.fillRect(cx + P(2 + k*3.6), P(84), P(2), P(14)); }
      /* MUTE */
      rrect(x, cx, P(122), P(40), P(18), 0.3, i === 1 ? '#f39a86' : '#3a3f46');
      txt(x, 'MUTE', cx, P(122), 1.55, {font:FONT.hel, color:i === 1 ? '#2a0d08' : '#e8e8e8', weight:700});
      /* 推桿槽與表 */
      x.fillStyle = '#14181c'; x.fillRect(cx - w/2, P(140), w, P(250));
      x.fillStyle = '#05070a'; x.fillRect(cx - P(2), P(150), P(4), P(230));
      for (let k = 0; k < 18; k++){ x.fillStyle = '#21272d'; x.fillRect(cx + P(12), P(150 + k*12.5), P(4), P(8)); }
      for (let k = 0; k < 6; k++){ x.fillStyle = k < 4 ? '#5aa05a' : '#c9b13b'; x.fillRect(cx + P(18), P(200 - k*12.5), P(3), P(8)); }
      const fy = i === 0 ? P(205) : P(370);
      if (i === 0){ x.fillStyle = '#9ad5ea'; x.fillRect(cx - P(2), fy, P(4), P(380) - fy); }
      rrect(x, cx - P(2), fy, P(26), P(12), 0.3, '#f2f2f0'); txt(x, '0.0 dB', cx - P(2), fy, 0.95, {font:FONT.hel, color:'#333'});
      txt(x, String(i + 1), cx, P(402), 2.4, {font:FONT.hel, color:'#9aa1a8', weight:500});
    }
    /* 右側圖層鍵 */
    const lay = ['1-8', '9-16', '17-24', '25-32', '33-40', 'AUX', 'BUS 1-8', 'BUS 9-16', 'MAIN', 'MTX', 'DCA 1-8', 'DCA 9-16'];
    lay.forEach((t, i) => { const cy = P(54 + i*29.5); rrect(x, P(632), cy, P(44), P(24), 0.25, i === 0 ? '#bfe6f3' : '#3a4048'); txt(x, t, P(632), cy, 1.45, {font:FONT.hel, color:i === 0 ? '#0d2a36' : '#eaeaea', weight:700}); });
    for (let i = 0; i < 8; i++) rrect(x, P(680), P(54 + i*29.5), P(44), P(24), 0.25, '#262b31');
    rrect(x, P(680), P(54 + 10*29.5), P(44), P(24), 0.25, '#3a4048'); txt(x, 'CNTRLS', P(680), P(54 + 10*29.5), 1.45, {font:FONT.hel, color:'#eaeaea', weight:700});
    rrect(x, P(680), P(54 + 11*29.5), P(44), P(24), 0.25, '#efe055'); txt(x, 'VIRTUAL', P(680), P(54 + 11*29.5), 1.45, {font:FONT.hel, color:'#222', weight:700});
    rrect(x, P(656), P(430), P(92), P(26), 0.3, '#2b3138');
    txt(x, '<', P(634), P(430), 3, {font:FONT.hel, color:'#ddd', weight:300}); txt(x, '>', P(680), P(430), 3, {font:FONT.hel, color:'#ddd', weight:300});
    x.fillStyle = '#1a1e23'; x.fillRect(0, P(445), W, H - P(445));
  });
}
function wingLcdTex(){
  const W = 116, H = 36.5;
  return canvasTex(W, H, 10, x => {
    x.fillStyle = '#0a0c16'; x.fillRect(0, 0, W, H);
    const names = ['LCL1', 'LCL2', 'LCL7', 'LCL4'];
    for (let i = 0; i < 4; i++){
      const x0 = 1.5 + i * 28.4;
      const g = x.createLinearGradient(0, 3, 0, 6); g.addColorStop(0, '#d6ecff'); g.addColorStop(1, '#4b8dff');
      rrect(x, x0 + 13, 4.2, 22, 2.4, 1.2, g);
      x.fillStyle = '#e9edf4'; x.fillRect(x0 - 0.5, 11, 28, 0.25);
      txt(x, String(i + 1), x0 + 1.6, 13.6, 3, {font:FONT.hel, color:'#f4f6fa', weight:500});
      rrect(x, x0 + 18, 13.4, 13, 4.2, 0.2, '#eef1f6'); txt(x, names[i], x0 + 18, 13.5, 2.8, {font:FONT.mono, color:'#0b0d14', weight:700});
      if (i) { x.fillStyle = '#e9edf4'; x.fillRect(x0 - 1.2, 11, 0.25, 22); }
      for (let k = 0; k < 6; k++){ x.fillStyle = '#e9edf4'; x.fillRect(x0 + 22, 22 + k*2, 1.2, 0.8); }
      x.fillStyle = '#e9edf4'; x.fillRect(x0 + 20.5, 31, 4, 0.6);
    }
  });
}
function wingMeterTex(){
  return canvasTex(17, 84, 14, x => {
    rrect(x, 8.5, 42, 17, 84, 1.2, '#08090a');
    for (let k = 0; k < 18; k++){
      const yy = 3 + k * 4.55, lvl = 17 - k;
      const col = k < 1 ? '#ff2b22' : k < 6 ? '#ff9b1a' : '#29e05a';
      const on = lvl <= 11;
      for (const xx of [5, 12]){ x.fillStyle = on ? col : '#1d2422'; x.fillRect(xx - 2.4, yy, 4.8, 2.6); }
    }
  });
}
function sevenSegTex(digit){
  return canvasTex(16, 14, 14, x => {
    x.fillStyle = '#05070c'; x.fillRect(0, 0, 16, 14);
    const seg = {a:[3, 2, 4.4, 1], b:[7.6, 2.6, 1, 4], c:[7.6, 7.4, 1, 4], d:[3, 11, 4.4, 1], e:[2, 7.4, 1, 4], f:[2, 2.6, 1, 4], g:[3, 6.6, 4.4, 1]};
    const on = {'1':'bc', '7':'abc', '3':'abcdg'}[digit] || 'bc';
    for (const [k, r] of Object.entries(seg)){ for (const ox of [0, 7.4]){ x.fillStyle = (ox && on.includes(k)) ? '#3f8dff' : '#0d1424'; x.save(); x.transform(1, 0, -0.12, 1, ox + 0.6, 0); x.fillRect(r[0], r[1], r[2], r[3]); x.restore(); } }
  });
}

function buildWingRack(){
  const W = 486, H = 176.6, T = 3.2, H0 = 183, K = H / H0;   // 照片量測以 183 高為準，面板實高 4U−1.2
  const front = (x) => {
    x.scale(1, K);
    x.fillStyle = '#1b1c1e'; x.fillRect(0, 0, W, H0); grain(x, W, H0, 0.9, 3);
    /* 提把後方的鎖耳區略亮 */
    x.fillStyle = '#232427'; x.fillRect(0, 0, 15, H0); x.fillRect(W - 15, 0, 15, H0);
    for (const u of [10.45, W - 10.45]) for (const v of [38.1, 139.7]) earSlot(x, u, v / K, 6.6, 10.4);
    /* 螢幕框 */
    rrect(x, 182.5, 90, 225, 152, 2, '#08090a'); rrect(x, 182.5, 90, 225, 152, 2, null, '#2d2f33', 0.5);
    txt(x, 'behringer', 182, 7.2, 4.4, {font:FONT.av, color:'#b6babd', weight:500});
    /* 表頭刻度 */
    const lab = ['CLIP', '-1', '-2', '-3', '-4', '-6', '-8', '-10', '-12', '-15', '-18', '-24', '-30', '-36', '-42', '-48', '-54', '-60'];
    lab.forEach((t, i) => txt(x, t, 305, 41.3 + i * 4.55, 1.85, {font:FONT.din, color:'#c9cccf', align:'right'}));
    txt(x, 'L', 314, 34.5, 1.9, {font:FONT.din, color:'#c9cccf'}); txt(x, 'R', 321, 34.5, 1.9, {font:FONT.din, color:'#c9cccf'});
    /* LCD 框 */
    rrect(x, 393, 24.3, 119, 39, 1.6, '#060708'); rrect(x, 393, 24.3, 119, 39, 1.6, null, '#3a3c40', 0.5);
    /* WING RACK 字標 */
    txt(x, 'WING', 382, 52.5, 10.5, {font:FONT.fut, color:'#e9eaeb', weight:500, sx:1.18, ls:0.4});
    txt(x, 'RACK', 420, 54.2, 3.1, {font:FONT.fut, color:'#aeb2b6', weight:500, ls:0.9});
    /* MUTE／SOLO 字與連線 */
    txt(x, 'MUTE', 337, 95, 2.4, {font:FONT.din, color:'#d9dbdd', align:'right'});
    txt(x, 'SOLO', 337, 115, 2.4, {font:FONT.din, color:'#d9dbdd', align:'right'});
    x.fillStyle = '#7d8185';
    for (const u of [351, 374, 398, 421]){ x.fillRect(u - 0.25, 81.2, 0.5, 6.4); x.fillRect(u - 0.25, 101.2, 0.5, 6.4); }
    /* 七段顯示窗 */
    rrect(x, 443, 71, 17, 15, 1, '#030406');
    /* USB 框 */
    rrect(x, 361, 164, 38, 18, 1.4, '#131416', '#4a4d51', 0.45);
    x.fillStyle = '#2c2e31'; x.fillRect(371.5, 158.8, 3.2, 1.3);
    txt(x, '5V ⎓ 1000 mA', 373, 166.5, 1.5, {font:FONT.din, color:'#c9cccf', align:'left'});
    txt(x, 'LEVEL', 421, 177.5, 2.3, {font:FONT.din, color:'#d9dbdd'});
    iconHeadphone(x, 443, 177, 3.2, '#d9dbdd');
    /* 面板下緣倒角陰影 */
    const g = x.createLinearGradient(0, H0 - 3, 0, H0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g; x.fillRect(0, H0 - 3, W, 3);
  };
  /* 背板（寬 440，高 177） */
  const BW = 440, BH = 176, KR = BH / 183;   // 背板照片量測也以 183 為高，整體縮到機身高
  const rear = (x) => {
    x.fillStyle = '#26282b'; x.fillRect(0, 0, BW, BH); grain(x, BW, BH, 0.7, 5);
    x.scale(1, KR);
    const fr = (x0, y0, x1, y1) => rrect(x, (x0 + x1)/2, (y0 + y1)/2, x1 - x0, y1 - y0, 1.2, '#2d3034', 'rgba(255,255,255,.16)', 0.4);
    const head = (x0, x1, y, t) => { x.fillStyle = '#3b3f44'; x.fillRect(x0 + 0.6, y - 2.4, x1 - x0 - 1.2, 4.8); txt(x, t, (x0 + x1)/2, y + 0.1, 2.6, {font:FONT.din, color:'#f1f1ef'}); };
    fr(2.4, 7.6, 218.6, 45.8);
    txt(x, 'OUT', 9, 11.6, 2.5, {font:FONT.din, color:'#f1f1ef', align:'left'});
    const outU = [16.5, 42.0, 69.1, 96.1, 123.1, 149.6, 176.6, 203.3];
    outU.forEach((u, i) => { txt(x, String(8 - i), u + 9, 11.6, 2.5, {font:FONT.din, color:'#f1f1ef'}); holeShadow(x, u, 29, 12); });
    const inU = [237.2, 262.8, 289.8, 315.3, 342.3, 369.4, 396.4, 421.9];
    [[8.2, 46.7, 28.4, 0], [48.8, 85.4, 68.6, 8], [89.4, 126.6, 109.8, 16]].forEach(([y0, y1, cy, base]) => {
      fr(221.6, y0, 437, y1);
      txt(x, 'IN', 225, y0 + 3.6, 2.5, {font:FONT.din, color:'#f1f1ef', align:'left'});
      inU.forEach((u, i) => { txt(x, String(base + 8 - i), u + 10.5, y0 + 3.6, 2.5, {font:FONT.din, color:'#f1f1ef'}); holeShadow(x, u, cy, 13); });
    });
    /* 耳機列 */
    x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 0.4;
    x.beginPath(); x.moveTo(2.4, 74.4); x.lineTo(218.6, 74.4); x.moveTo(2.4, 100.8); x.lineTo(111, 100.8); x.stroke();
    for (const u of [57.7, 111.1, 164.6]){ x.beginPath(); x.moveTo(u, 50.3); x.lineTo(u, 74.1); x.stroke(); }
    for (const u of [57.7, 111.1]){ x.beginPath(); x.moveTo(u, 74.7); x.lineTo(u, 100.7); x.stroke(); }
    [['8/7', 31.5], ['6/5', 84.1], ['4/3', 137.5], ['2/1', 190.7]].forEach(([t, u]) => { iconHeadphone(x, u - 13.5, 59.5, 3.2, '#f1f1ef'); txt(x, t, u - 13.5, 65.5, 2, {font:FONT.din, color:'#f1f1ef'}); });
    [['GPIO 3-4', 16.5], ['GPIO 1-2', 44.4], ['MIDI OUT', 71.5], ['MIDI IN', 97.6]].forEach(([t, u]) => txt(x, t, u, 78.2, 2.1, {font:FONT.din, color:'#f1f1ef'}));
    txt(x, 'behringer', 165, 92.4, 5.6, {font:FONT.av, color:'#4b4e52', weight:500});
    txt(x, 'POWER', 21.6, 109.8, 2.6, {font:FONT.din, color:'#f1f1ef'});
    txt(x, '100-240V ~ 50/60Hz 120W', 21.6, 114.2, 1.35, {font:FONT.din, color:'#cfd1d3'});
    for (const cy of [115.3, 124.1]) for (const cx of [65.2, 107.2, 149.2, 194.3]) rrect(x, cx, cy, 37.5, 4.8, 2.4, '#08090a');
    fr(43.5, 131.2, 112.6, 175.4); head(43.5, 112.6, 134.6, 'CONTROL/AUDIO NETWORK');
    iconNet(x, 55.6, 145, 6, '#f1f1ef'); iconNet(x, 79.6, 145, 6, '#f1f1ef'); iconUsb(x, 103.6, 145, 6, '#f1f1ef');
    fr(114.1, 131.2, 204.2, 175.4); head(114.1, 204.2, 134.6, 'AES50 SUPERMAC PORTS');
    [['C', 131.5], ['B', 160.7], ['A', 190.7]].forEach(([t, u]) => { txt(x, t, u, 140, 2.2, {font:FONT.din, color:'#f1f1ef'}); holeShadow(x, u, 155.6, 12); });
    rrect(x, 220, 153.3, 28.5, 44.2, 1.2, '#101113', 'rgba(255,255,255,.16)', 0.4);
    txt(x, 'STAGE', 216.5, 134.4, 1.9, {font:FONT.din, color:'#f1f1ef'}); txt(x, 'CONNECT', 216.5, 137.0, 1.9, {font:FONT.din, color:'#f1f1ef'});
    iconSC(x, 227.5, 135.7, 4, '#f1f1ef');
    txt(x, '12V ⎓ 18W', 220, 170.6, 1.5, {font:FONT.din, color:'#f1f1ef'}); txt(x, 'PHANTOM POWER', 220, 172.9, 1.5, {font:FONT.din, color:'#f1f1ef'});
    fr(235.7, 131.2, 294.3, 175.4); head(235.7, 294.3, 134.6, 'DIGITAL AUDIO AES/EBU');
    txt(x, 'OUT', 249.3, 140.6, 2.2, {font:FONT.din, color:'#f1f1ef'}); txt(x, 'IN', 277.8, 140.6, 2.2, {font:FONT.din, color:'#f1f1ef'});
    txt(x, 'EXPANSION SLOT', 365, 132.7, 2.5, {font:FONT.din, color:'#f1f1ef'});
    /* WING-LIVE 卡面（手冊 Fig.7） */
    rrect(x, 366.4, 157.9, 132, 38, 1.6, '#1d1f22', 'rgba(255,255,255,.22)', 0.45);
    txt(x, 'DUAL 32 CHANNEL SD CARD RECORDING/PLAYBACK', 357, 142.6, 1.7, {font:FONT.din, color:'#f1f1ef'});
    txt(x, 'WING-LIVE', 422, 142.6, 2.4, {font:FONT.din, color:'#f1f1ef'});
    for (const [u, n] of [[339, '2'], [386, '1']]){
      x.strokeStyle = '#f1f1ef'; x.lineWidth = 0.35; x.beginPath(); x.moveTo(u - 4, 146); x.lineTo(u + 3, 146); x.lineTo(u + 4, 147.2); x.lineTo(u + 4, 155); x.lineTo(u - 4, 155); x.closePath(); x.stroke();
      txt(x, n, u, 150.6, 2.6, {font:FONT.din, color:'#f1f1ef'});
      rrect(x, u, 167, 26, 3.2, 0.4, '#030304');
    }
    txt(x, 'SD / SD HC', 362.5, 151, 2.1, {font:FONT.din, color:'#f1f1ef', italic:true});
    txt(x, 'DATA/REC', 314, 162, 1.25, {font:FONT.din, color:'#f1f1ef'}); txt(x, 'DATA/REC', 418, 162, 1.25, {font:FONT.din, color:'#f1f1ef'});
    /* 黃色貼紙 */
    rrect(x, 173.5, 178.2, 37.5, 5.4, 0.3, '#f2c21b');
    txt(x, 'SHIELDED CABLE (STP) ONLY', 173.5, 178.3, 1.6, {font:FONT.din, color:'#3a2a00'});
  };
  const side = (x, right) => {
    x.fillStyle = '#232528'; x.fillRect(0, 0, 326, 177); grain(x, 326, 177, 0.5, right ? 8 : 9);
    /* 側板散熱孔（Thomann 20166718 斜側照：靠前端一片長孔陣列）④ */
    const near = right ? 20 : 326 - 20 - 70;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) rrect(x, near + 8 + c*18, 40 + r*11, 14, 3.4, 1.7, '#070809');
    for (const u of [12, 314]) for (const v of [20, 157]) circ(x, u, v, 1.6, '#4a4d51');
  };
  const top = (x) => {
    x.fillStyle = '#222427'; x.fillRect(0, 0, 440, 326); grain(x, 440, 326, 0.4, 12);
    for (const u of [10, 220, 430]) for (const v of [8, 318]) circ(x, u, v, 1.7, '#4a4d51');
  };
  const D = chassis({w:W, h:H, t:T, bw:BW, bh:BH, d:326, front, rear, side, top, ppm:7, rearPpm:7,
    feet:[[-190, -40], [190, -40], [-190, -290], [190, -290]]});
  const f0 = D.front, r = D.rear;
  const f = {g:f0.g, w:f0.w, h:f0.h, X:f0.X, Y:v => f0.Y(v * K)};
  /* 主螢幕、玻璃 */
  screenPlane(f, 182.75, 90.25, 218.5, 146.5, wingScreenTex(), 0.95, 0.15);
  glass(f, 182.5, 90, 223, 150, 0.7);
  /* 左排功能鍵 */
  ['HOME', 'EFFECTS', 'METERS', 'ROUTING', 'SETUP', 'LIBRARY', 'UTILITY'].forEach((t, i) =>
    key(f, 50, [21.6, 41.9, 62, 82.7, 103, 123.6, 144][i], 16, 11, t, {fs:1.75, ring:i === 0 ? '#4fe08b' : '#6b7177', glow:i === 0}));
  key(f, 318, 21, 16, 11, 'CLR\nSOLO', {fs:1.9, ring:'#6b7177'});
  screenPlane(f, 317.5, 80, 17, 84, wingMeterTex(), 1.1, 0.1);
  screenPlane(f, 393, 24.25, 116, 36.5, wingLcdTex(), 1.0, 0.1);
  glass(f, 393, 24.3, 119, 39, 0.5);
  screenPlane(f, 443, 71, 16, 14, sevenSegTex('1'), 1.2, 0.1);
  /* 編碼器與鍵 */
  for (const u of [351, 374, 398, 421]){
    knob(f, u, 72, 8, 13, {skirt:true, cap:'plain'});
    key(f, u, 95, 11, 11, '', {fill:u === 374 ? '#e9b38a' : '#d9e6ee', glow:true, d:3});
    key(f, u, 115, 11, 11, '', {fill:'#d9e6ee', glow:true, d:3});
  }
  key(f, 443, 95, 11, 11, '◀4', {fs:2.6, fill:'#d9e6ee', tc:'#16191c', glow:true});
  key(f, 443, 115, 11, 11, '4▶', {fs:2.6, fill:'#d9e6ee', tc:'#16191c', glow:true});
  [['INPUT\nAUX', 349, '#e66a4f'], ['BUSES\nMAIN', 373], ['DCA\nMUTE', 397], ['CUST\nTRANS', 420]].forEach(([t, u, ring]) =>
    key(f, u, 140.6, 16, 11, t, {fs:1.75, ring:ring || '#7b8288', glow:!!ring, fill:ring ? '#3a1e18' : '#26282b'}));
  /* VIEW 圓鍵 */
  const vk = cylZ(f.g, f.X(443), f.Y(140), 0, 7, 3, mat('viewKey', '#e4e9ee', 0.5, 0), 36);
  decal(f, 443, 140, 14, 14, texMat(canvasTex(14, 14, 30, x => { circ(x, 7, 7, 7, '#e4e9ee'); circ(x, 7, 7, 6.3, null, '#9aa0a6', 0.4); txt(x, 'VIEW', 7, 7.2, 2.4, {font:FONT.din, color:'#1b1e21'}); }), 0.5, 0, {transparent:true}), 3.02);
  knob(f, 319, 141, 7.5, 13, {cap:'plain', skirt:true});
  knob(f, 319, 166, 7.5, 13, {cap:'plain', skirt:true});
  usbA(f, 352, 164);
  knob(f, 421, 165, 6.5, 11, {rot:-2.4});
  trs(f, 443, 165, {r:6.8, h:2.4, nut:'black'});
  /* 提把：前凸的縱向握把，上下以實心塊接回面板 */
  for (const u of [23, W - 23]){
    rbox(f0.g, f0.X(u), f0.Y(H/2), 0, 16, H, 6, 3, 1.2, M.black());
    rbox(f0.g, f0.X(u), f0.Y(H/2), 20, 16, H - 2, 9, 6, 2.5, M.black());
    for (const v of [12, H - 12]) rbox(f0.g, f0.X(u), f0.Y(v), 5.5, 16, 24, 15, 3, 1, M.black());
  }
  for (const u of [10.45, W - 10.45]) for (const v of [38.1, 139.7]) rackScrew(f0, u, v);
  /* ---- 背板零件 ---- */
  const R = (v) => v * KR;
  [16.5, 42.0, 69.1, 96.1, 123.1, 149.6, 176.6, 203.3].forEach(u => xlrM(r, u, R(29), {shell:'black'}));
  const inU = [237.2, 262.8, 289.8, 315.3, 342.3, 369.4, 396.4, 421.9];
  for (const cy of [28.4, 68.6, 109.8]) inU.forEach(u => combo(r, u, R(cy)));
  [31.5, 84.1, 137.5, 190.7].forEach(u => trs(r, u, R(61.9)));
  trs(r, 16.5, R(90.6)); trs(r, 44.4, R(90.6));
  din5(r, 71.5, R(90.6)); din5(r, 97.6, R(90.6));
  iecSwitch(r, 23.3, R(150));
  rj45(r, 55.6, R(161.7), {leds:true, ledsOn:true}); rj45(r, 79.6, R(161.7), {leds:true, ledsOn:true});
  usbB(r, 103.6, R(161.7));
  [131.5, 160.7, 190.7].forEach(u => ethercon(r, u, R(155.6)));
  xlrM(r, 220.7, R(157.1));
  xlrM(r, 249.3, R(157.1));
  xlrF(r, 277.8, R(157.1), {metalTab:true});
  /* WING-LIVE 卡：略內凹的卡板、指旋螺絲、SD 槽、燈 */
  for (const u of [307, 426]){ knob(r, u, R(149), 3.4, 4, {cap:'plain'}); }
  for (const u of [303, 366, 430]) screw(r.g, r.X(u), r.Y(R(167)), 0, 1.6);
  led(r, 314, R(166.5), '#ff8a1a', false, 1.1); led(r, 418, R(166.5), '#ff8a1a', false, 1.1);
  return D.g;
}
