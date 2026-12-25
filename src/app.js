/* ============================================================
   組裝與介面：配置照 ~/Downloads/120426 Rack V2.json（2026-12-04 12:41 存）
   ============================================================ */
const V2 = {
  rackId:'3i-2424M146U',
  items:[
    {gid:'wingrack', side:'R', pos:0, u:4},
    {gid:'plplusc',  side:'R', pos:5, u:1},
    {gid:'dn4816o',  side:'F', pos:4, u:1},
    {gid:'dn4816i',  side:'F', pos:5, u:1},
    {gid:'mi909t2',  side:'R', pos:4, u:1},     // 兩台 MI-909T 並排（slot 0、1）
  ],
  view:{yaw:7.83130859375, pitch:0.09081250000000007, dist:1550.43},
};
const INFO = {
  wingrack:{name:'Behringer WING Rack', spec:'486 × 183 × 326 mm・4U・9.4 kg', d:326,
    src:'背板線圖：手冊 Fig.5／6／7 ①；前面板線圖 Fig.12 ①；整機配置：Thomann、Sweetwater 實拍 ②；位置換算 ④',
    note:'後裝，觸控螢幕朝箱子背面，接頭全朝箱內。提把向後凸出約 26 mm。'},
  plplusc:{name:'Furman PL-PLUS C', spec:'482.6 × 44 × 267 mm・1U', d:267,
    src:'前面板：Sweetwater 高解析照主線親量 ②；背板：Reverb 賣家照 ③＋手冊 p.6 ②；後兩組電壓燈顏色 ④',
    note:'後裝，前面板朝箱子背面；背板 8 個插座朝箱內，對面就是 DN4816-I 背板，兩背板之間約 103 mm。'},
  dn4816o:{name:'Midas DN4816-O', spec:'483 × 49 × 169 mm・1U', d:169,
    src:'前面板：Sweetwater 實拍 ②；背板排列：Sweetwater 背面照 ②（開關位置與 -I 對照推定 ④）',
    note:'前裝。16 個 XLR 公座朝箱子正面。'},
  dn4816i:{name:'Midas DN4816-I', spec:'483 × 49 × 169 mm・1U', d:169,
    src:'前面板：Sweetwater 實拍 ②；背板：Thomann 背面照主線親量 ②；LED 顏色：Thomann 通電照 ②',
    note:'前裝。16 個 Neutrik combo 朝箱子正面。'},
  sc16i:{name:'Behringer SC16-I', spec:'483 × 49 × 169 mm・1U・2.2 kg', d:169,
    src:'前後面板：原廠產品照四張主線親量 ①；尺寸重量：Thomann、Muziker 規格 ②；機身深 160 與變壓器外形是推定的 ④',
    note:'前裝（選項，取代 DN4816-I）。16 個 combo 朝箱子正面（1～8 TRIAD 麥克風前級、9～16 線路）；背板 StageCONNECT CLIENT 接 WING、HOST 接 DN4816-O；背板有 12 V 2.5 A DC 輸入，模型照外接變壓器畫。'},
  mi909t2:{name:'MIPRO MI-909T ×2', spec:'各 210 × 44 × 206 mm・半寬並排 1U', d:206,
    src:'前面板：原廠產品圖 ①；背板：原廠手冊 Fig.1 ①；天線長度與雙機上架套件外觀未查到 ④',
    note:'後裝，前面板朝箱子背面；背板（含 TNC 天線座）朝箱內，對面是 DN4816-O 背板，間距 133 mm。'},
};
const S = {
  shell:true, cageTop:true, wiring:true, shellOpacity:1, lid:'open', cage:'out', foam:true, gear:true, labels:true, antenna:'flat',
  view:{yaw:0.62, pitch:0.34, dist:2100, tx:0, ty:0}, tgt:new T3.Vector3(0, 420, 0),
  inbox:'dn4816i'      // 第 6U 前裝的輸入介面：DN4816-I 或 SC16-I（12-05 選項）
};
const infoOf = gid => S.inbox !== 'sc16i' ? INFO[gid]
  : gid === 'dn4816i' ? INFO.sc16i
  : gid === 'plplusc' ? Object.assign({}, INFO.plplusc, {note:'後裝，前面板朝箱子背面；背板 8 個插座朝箱內，對面就是 SC16-I 背板，兩背板之間約 81 mm。'})
  : INFO[gid];
/* 手機（700 px 以下）：名稱標籤在小畫面會互相疊住，預設關閉，要看再勾 */
const NARROW = matchMedia('(max-width:700px)').matches;
if (NARROW) S.labels = false;

const world = new T3.Group(); scene.add(world);
let caseG = null, cageG = null, gearG = null, wiringG = null, devices = {};
/* 地面與格線（照工具） */
const floor = new T3.Mesh(new T3.PlaneGeometry(9000, 9000), mat('floor', '#e6e9ec', 0.95, 0));
floor.rotation.x = -Math.PI/2; floor.position.y = -2.5; floor.receiveShadow = true; scene.add(floor);
const grid = new T3.GridHelper(9000, 90, 0xc7ced4, 0xd3d9de); grid.position.y = -2; scene.add(grid);

function devHeight(it){ return it.u === 4 ? 176.6 : H1; }
function buildGear(){
  const g = new T3.Group(); devices = {};
  for (const it of V2.items){
    let o;
    if (it.gid === 'wingrack') o = buildWingRack();
    else if (it.gid === 'plplusc') o = buildPLPlusC();
    else if (it.gid === 'dn4816o') o = buildDN4816('O');
    else if (it.gid === 'dn4816i') o = S.inbox === 'sc16i' ? buildSC16I() : buildDN4816('I');
    else if (it.gid === 'mi909t2') o = buildMI909Pair(S.antenna);
    const y = CAGE.yBase + it.pos * U + (it.u * U - devHeight(it)) / 2;
    if (it.side === 'F') o.position.set(0, y, CAGE.zF);
    else { o.rotation.y = Math.PI; o.position.set(0, y, CAGE.zR); }
    o.userData.item = it; g.add(o); devices[it.gid] = o;
  }
  return g;
}
const CAGE_LIFT = 470;
/* 框的高度：有箱殼時照「放入／提出」；拿掉箱殼時框落地、置中，鏡頭跟著對準框 */
function liftFor(){ return !S.shell ? -CAGE.y : (S.cage === 'out' ? CAGE_LIFT : 0); }
let cageLift = liftFor(), cageLiftTarget = cageLift;
function rebuild(what){
  if (!what || what === 'case'){
    if (caseG){ world.remove(caseG); disposeTree(caseG); }
    caseG = buildCase(S); caseG.visible = S.shell; world.add(caseG);
  }
  if (!what){
    cageG = new T3.Group(); world.add(cageG);
    const cg = buildCage(); cageG.add(cg); cageG.userData.top = cg.userData.top;
  }
  if (!what || what === 'gear'){
    if (gearG){ cageG.remove(gearG); disposeTree(gearG); }
    gearG = buildGear(); gearG.visible = S.gear; cageG.add(gearG);
    wiringG = buildWiring(devices, gearG); wiringG.visible = S.wiring; gearG.add(wiringG);
    makeLabels();
  }
  cageG.position.y = cageLift;
  applyFoam();
  dirty = true;
}
function disposeTree(o){ o.traverse(m => { if (m.isMesh){ m.geometry && !Object.values(GEO).includes(m.geometry) && m.geometry.dispose(); } }); }
function applyFoam(){ if (!caseG) return; caseG.traverse(m => { if (m.isMesh && m.material && (m.material === MATS.foam || m.material === MATS.egg)) m.visible = S.foam; }); }

/* ---------- 鏡頭（照工具：yaw／pitch／dist，向右拖＝物體向右轉） ---------- */
let W = 0, H = 0, dirty = true;
function resize(){
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); dirty = true;
}
let anim = null;
function animateTo(view, tgt, ms){
  const v0 = Object.assign({}, S.view), t0 = S.tgt.clone(), start = performance.now(), dur = ms || 650;
  let dy = view.yaw - v0.yaw; while (dy > Math.PI) dy -= 2*Math.PI; while (dy < -Math.PI) dy += 2*Math.PI;
  anim = now => {
    const k = Math.min(1, (now - start) / dur), e = k < 0.5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2;
    S.view.yaw = v0.yaw + dy * e; S.view.pitch = v0.pitch + (view.pitch - v0.pitch) * e; S.view.dist = v0.dist + (view.dist - v0.dist) * e;
    S.view.tx = v0.tx * (1 - e); S.view.ty = v0.ty * (1 - e);
    if (tgt) S.tgt.lerpVectors(t0, tgt, e);
    dirty = true; if (k >= 1) anim = null;
  };
}
function camUpdate(){
  const v = S.view, t = S.tgt;
  camera.position.set(t.x + v.dist * Math.cos(v.pitch) * Math.sin(v.yaw), t.y + v.dist * Math.sin(v.pitch), t.z + v.dist * Math.cos(v.pitch) * Math.cos(v.yaw));
  camera.up.set(0, 1, 0); camera.lookAt(t);
  camera.aspect = W / H;
  camera.fov = 2 * Math.atan(H/2 / (Math.min(W, H) * 1.15)) * 180 / Math.PI;   // 焦距沿用工具
  camera.setViewOffset(W, H, -v.tx, -v.ty, W, H);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
let drag = null;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = {x:e.clientX, y:e.clientY, pan:e.button === 2 || e.shiftKey, moved:0}; cv.classList.add('drag'); anim = null; });
cv.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (drag.pan){ S.view.tx += dx; S.view.ty += dy; }
  else { S.view.yaw -= dx * 0.006; S.view.pitch = Math.max(-1.45, Math.min(1.5, S.view.pitch + dy * 0.005)); }
  dirty = true;
});
const endDrag = () => { drag = null; cv.classList.remove('drag'); };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); S.view.dist = Math.max(160, Math.min(9000, S.view.dist * Math.exp(e.deltaY * 0.0012))); dirty = true; }, {passive:false});
/* 雙指：捏合縮放＋兩指一起拖曳平移（手機沒有右鍵與 Shift） */
const touches = new Map();
cv.addEventListener('touchstart', e => { for (const t of e.changedTouches) touches.set(t.identifier, [t.clientX, t.clientY]); }, {passive:true});
cv.addEventListener('touchmove', e => {
  if (e.touches.length === 2){
    const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
    if (touches.d) S.view.dist = Math.max(160, Math.min(9000, S.view.dist * touches.d / d));
    if (touches.m){ S.view.tx += mx - touches.m[0]; S.view.ty += my - touches.m[1]; }
    touches.d = d; touches.m = [mx, my]; drag = null; dirty = true;
  }
}, {passive:true});
const endTouch = () => { touches.d = 0; touches.m = null; };
cv.addEventListener('touchend', endTouch, {passive:true}); cv.addEventListener('touchcancel', endTouch, {passive:true});
/* 觸控裝置的操作說明 */
if (matchMedia('(pointer:coarse)').matches) document.getElementById('hintOps').textContent = '單指旋轉・雙指縮放・雙指拖曳平移';

/* ---------- 視角 ---------- */
function cageCenter(){ return new T3.Vector3(0, CAGE.y + CAGE.h/2 + cageLiftTarget, 0); }
function overallTgt(){ return !S.shell ? cageCenter() : new T3.Vector3(0, S.cage === 'out' ? 420 : 200, 0); }
const VIEWS = [
  ['斜前', () => [{yaw:0.62, pitch:0.34, dist:2100}, overallTgt()]],
  ['正面', () => [{yaw:0, pitch:0.04, dist:1500}, cageCenter()]],
  ['背面', () => [{yaw:Math.PI, pitch:0.04, dist:1500}, cageCenter()]],
  ['斜後', () => [{yaw:Math.PI + 0.7, pitch:0.3, dist:1900}, overallTgt()]],
  ['俯視', () => [{yaw:0.0001, pitch:1.45, dist:1900}, new T3.Vector3(0, 200, 0)]],
  ['V2 存檔視角', () => { applyV2State(); return [Object.assign({}, V2.view), new T3.Vector3(0, CASE.H/2, 0)]; }],
];
/* 工具存檔時的畫面：框在箱內、箱殼透明度 0.22（工具沒有上蓋與泡棉，這裡蓋上蓋、關泡棉才看得到器材） */
function applyV2State(){
  Object.assign(S, {cage:'in', lid:'closed', shell:true, foam:false, gear:true, shellOpacity:0.22});
  cageLiftTarget = liftFor();
  document.getElementById('alpha').value = 0.22;
  opts.querySelectorAll('[data-c]').forEach(c => { c.checked = !!S[c.dataset.c]; });
  syncSeg(); rebuild('case'); renderReport();
}
/* 打開的上蓋立在後緣，從後面看會整個擋住機架：進「背面」「斜後」先收起，換別的視角再放回（12-25）。使用者自己動過上蓋就不代勞 */
let lidAuto = false;
function lidForView(rear){
  const to = rear && S.lid === 'open' ? 'off' : !rear && lidAuto && S.lid === 'off' ? 'open' : null;
  if (!rear) lidAuto = false;
  if (!to) return;
  lidAuto = rear; S.lid = to; syncSeg(); rebuild('case'); renderReport();
}
const ctrls = document.getElementById('ctrls');
VIEWS.forEach(([n, f]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { lidForView(n === '背面' || n === '斜後'); const [v, t] = f(); animateTo(v, t); }; ctrls.appendChild(b); });

/* ---------- 選項 ---------- */
const opts = document.getElementById('opts');
opts.innerHTML = `
  <div class="og"><span>機架框</span><span class="seg" data-k="cage"><button data-v="in">放入箱內</button><button data-v="out">提出</button></span></div>
  <div class="og"><span>上蓋</span><span class="seg" data-k="lid"><button data-v="closed">關</button><button data-v="open">開</button><button data-v="off">拿掉</button></span></div>
  <div class="og"><span>第 6U 輸入</span><span class="seg" data-k="inbox"><button data-v="dn4816i">DN4816-I</button><button data-v="sc16i">SC16-I</button></span></div>
  <div class="og"><span>天線</span><span class="seg" data-k="antenna"><button data-v="flat">收平</button><button data-v="up">直立</button><button data-v="off">卸下</button></span></div>
  <label><input type="checkbox" data-c="shell" checked> 箱殼</label>
  <label><input type="checkbox" data-c="cageTop" checked> 機架框頂板</label>
  <label><input type="checkbox" data-c="foam" checked> 泡棉</label>
  <label><input type="checkbox" data-c="gear" checked> 器材</label>
  <label><input type="checkbox" data-c="wiring" checked> 內部走線（示意）</label>
  <label><input type="checkbox" data-c="labels" checked> 名稱標籤</label>
  <label>箱殼透明度 <input type="range" id="alpha" min="0.15" max="1" step="0.01" value="1"></label>`;
opts.querySelectorAll('[data-c]').forEach(c => { c.checked = !!S[c.dataset.c]; });   // 勾選狀態以 S 為準（手機預設不勾名稱標籤）
function syncSeg(){ opts.querySelectorAll('.seg').forEach(s => s.querySelectorAll('button').forEach(b => b.classList.toggle('on', S[s.dataset.k] === b.dataset.v))); }
opts.querySelectorAll('.seg').forEach(s => s.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = s.dataset.k; if (S[k] === b.dataset.v) return;
  S[k] = b.dataset.v; syncSeg();
  if (k === 'cage'){ cageLiftTarget = liftFor(); }
  if (k === 'lid'){ lidAuto = false; rebuild('case'); }
  if (k === 'antenna' || k === 'inbox') rebuild('gear');
  if (k === 'inbox') renderElev();   // 機架配置圖的名稱也要跟著換（12-05 他回報切換後還是 DN4816-I）
  renderReport(); dirty = true;
}));
opts.querySelectorAll('[data-c]').forEach(c => c.addEventListener('change', () => {
  S[c.dataset.c] = c.checked;
  if (caseG) caseG.visible = S.shell; if (gearG) gearG.visible = S.gear; if (wiringG) wiringG.visible = S.wiring; applyFoam();
  if (cageG && cageG.userData.top) cageG.userData.top.visible = S.cageTop;
  if (c.dataset.c === 'shell'){
    cageLiftTarget = liftFor();
    animateTo({yaw:S.view.yaw, pitch:S.view.pitch, dist:S.shell ? Math.max(S.view.dist, 1700) : Math.min(S.view.dist, 1350)}, overallTgt(), 700);
  }
  labelsEl.style.display = S.labels ? '' : 'none'; dirty = true;
}));
let alphaT = null;
document.getElementById('alpha').addEventListener('input', e => { S.shellOpacity = +e.target.value; clearTimeout(alphaT); alphaT = setTimeout(() => rebuild('case'), 60); });
syncSeg();

/* ---------- 名稱標籤（投影到螢幕的浮層） ---------- */
const labelsEl = document.createElement('div'); labelsEl.id = 'labels'; document.getElementById('viewwrap').appendChild(labelsEl);
labelsEl.style.display = S.labels ? '' : 'none';
let labelList = [];
function makeLabels(){
  labelsEl.innerHTML = ''; labelList = [];
  for (const it of V2.items){
    const d = document.createElement('div'); d.className = 'lab ' + (it.side === 'F' ? 'f' : 'r');
    d.textContent = infoOf(it.gid).name + (it.side === 'F' ? '・前裝' : '・後裝');
    d.onclick = () => focusItem(it.gid);
    labelsEl.appendChild(d);
    const h = devHeight(it);
    labelList.push({el:d, it, local:new T3.Vector3(it.gid === 'mi909t2' ? 0 : -150, h + 6, 20)});
  }
}
const _p = new T3.Vector3();
function placeLabels(){
  if (!S.labels) return;
  for (const L of labelList){
    const o = devices[L.it.gid]; if (!o) continue;
    _p.copy(L.local); o.localToWorld(_p);
    const cam = camera.position, toCam = _p.clone().sub(cam);
    _p.project(camera);
    const vis = _p.z < 1 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1.1;
    /* 背對鏡頭的面板，標籤淡化 */
    const n = new T3.Vector3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new T3.Quaternion()));
    const facing = n.dot(toCam) < 0;
    L.el.style.display = vis && S.gear ? '' : 'none';
    L.el.style.opacity = facing ? 1 : 0.45;
    L.sx = (_p.x + 1)/2 * W; L.sy = (1 - _p.y)/2 * H; L.vis = vis && S.gear;
  }
  /* 避讓：由下往上排，跟下面已放好的標籤在水平上重疊就往上推 */
  const shown = labelList.filter(L => L.vis).sort((a, b) => b.sy - a.sy), placed = [];
  for (const L of shown){
    const w = L.el.offsetWidth || 140, h = (L.el.offsetHeight || 20) + 3;
    let y = L.sy;
    for (let k = 0; k < 8; k++){
      const hit = placed.find(P => Math.abs(P.x - L.sx) < (P.w + w)/2 && y > P.y - P.h && y - h < P.y);
      if (!hit) break; y = hit.y - hit.h;
    }
    placed.push({x:L.sx, y, w, h});
    L.el.style.transform = `translate(${L.sx}px, ${y}px) translate(-50%, -100%)`;
  }
}

/* ---------- 聚焦某台器材 ---------- */
function focusItem(gid){
  const o = devices[gid]; if (!o) return;
  const it = o.userData.item, h = devHeight(it);
  const c = new T3.Vector3(0, h/2, 0); o.localToWorld(c);
  const yaw = it.side === 'F' ? 0 : Math.PI;
  if (S.shell && S.cage === 'in'){ S.cage = 'out'; cageLiftTarget = liftFor(); syncSeg(); }
  c.y += cageLiftTarget - cageLift;
  animateTo({yaw:yaw + 0.18, pitch:0.12, dist:it.u === 4 ? 900 : 700}, c, 800);
  document.querySelectorAll('.card').forEach(e => e.classList.toggle('on', e.dataset.g === gid));
}

/* ---------- 右欄：U 位圖與器材卡 ---------- */
function renderElev(){
  for (const side of ['F', 'R']){
    const el = document.getElementById(side === 'F' ? 'railsF' : 'railsR'); el.innerHTML = '';
    const SLOT = 30;
    el.style.height = (6 * SLOT + 6) + 'px';
    for (let p = 5; p >= 0; p--){ const s = document.createElement('div'); s.className = 'slot'; s.style.height = (SLOT - 1) + 'px'; s.textContent = (p + 1) + 'U'; el.appendChild(s); }
    for (const it of V2.items.filter(i => i.side === side)){
      const u = document.createElement('div'); u.className = 'unit ' + (side === 'F' ? 'f' : 'r');
      u.style.bottom = (3 + it.pos * SLOT) + 'px'; u.style.height = (it.u * SLOT - 2) + 'px';
      u.textContent = infoOf(it.gid).name; u.onclick = () => focusItem(it.gid); el.appendChild(u);
    }
  }
  document.getElementById('fCap').textContent = '2U'; document.getElementById('rCap').textContent = '6U';
}
function renderReport(){
  const R = document.getElementById('report');
  const cards = V2.items.slice().sort((a, b) => b.pos - a.pos || (a.side < b.side ? -1 : 1)).map(it => {
    const I = infoOf(it.gid);
    return `<div class="card" data-g="${it.gid}"><div class="n">${I.name}</div>
      <div class="m"><span class="pill u">第 ${it.pos + 1}${it.u > 1 ? '–' + (it.pos + it.u) : ''}U</span><span class="pill">${it.side === 'F' ? '前裝' : '後裝'}</span><span class="pill d">${I.spec}</span></div>
      <div class="note">${I.note}</div><div class="src">${I.src}</div></div>`;
  }).join('');
  R.innerHTML = `
    <div class="rline"><span>機櫃</span><b>SKB 3i-2424M146U</b></div>
    <div class="rline"><span>外部（寬×深×高）</span><b>673.1 × 674.1 × 397.5 mm</b></div>
    <div class="rline"><span>內部</span><b>609.6 × 609.6 × 355.6 mm</b></div>
    <div class="rline"><span>軌到軌</span><b>508 mm（前後淨空各 50.8）</b></div>
    <div class="rline"><span>已用</span><b>前 2U・後 6U</b></div>
    <h2 class="sec">器材（點卡片聚焦）</h2>${cards}
    <h2 class="sec">箱體與機架框</h2>
    <div class="note">蚌殼式 iSeries 防水箱：上蓋沿後緣鉸鏈掀開，箱內放一組可整組提出的射出成型機架框（頂板、X 形肋底盤、四根立柱軌），框外包 PE 泡棉。尺寸照工具；外觀照 SKB 原廠產品頁 5 張照片 ①。</div>
    <div class="note">照片沒拍到、所以是推定的（④）：左側扣鎖個數（比照右側做 2 個）、拉桿位置、立柱軌孔型（做成圓孔）、框內前後淨空 50.8（工具 derived 值）。</div>
    <h2 class="sec">內部走線方案（12-04，示意）</h2>
    ${S.inbox === 'sc16i' ? '' : `<div class="msg ok">第 6U：兩塊背板相隔約 103 mm。StageCONNECT 改用直角 XLR、往左側通道出線；PL-PLUS C 只用背板右半第二組插座、低矮型直角頭朝下出線，左半三個寬插座空著（它們正對 StageCONNECT）。</div>`}
    <div class="msg ok">供電：${S.inbox === 'sc16i' ? 'SC16-I 照背板 DC 座接自己的 12 V 變壓器（見下方 SC16-I 選項）' : 'DN4816-I 由 WING 的 StageCONNECT 供電（8.5 W）'}；DN4816-O 自備 12 V 變壓器，DC 座在第 5U（間隙 133 mm）。${S.inbox === 'sc16i' ? '四' : '三'}顆變壓器用 3M Dual Lock 貼在底板（扣合厚 5.7 mm），兩顆在第 1～4U 前方空格、MI-909T 第二顆移到 WING 背板前${S.inbox === 'sc16i' ? '、SC16-I 那顆在右後方' : ''}；AC、DC 線走右側通道。</div>
    ${S.inbox === 'sc16i' ? `<div class="msg ok">SC16-I 選項：第 6U 換成 Behringer SC16-I。機身深約 160 mm（DN4816-I 是 135），背板到 PL-PLUS C 背板剩 81 mm。StageCONNECT CLIENT 與 HOST 只隔 35.5 mm，CLIENT 的 AAA LP 改成朝下出線、直接垂直下到 WING；HOST 往左接 DN4816-O SLAVE。SC16-I 背板有 12 V 2.5 A DC 輸入，模型加一顆變壓器貼在右後方底板，AC 插 PL-PLUS C 背板左半第三個插座（原本空著），MI-909T 第二顆變壓器往左挪 56 mm。</div>
    <div class="note">SC16-I 前後面板照原廠產品照量測（①）；尺寸 483 × 169 × 49 mm、2.2 kg 是 Thomann 與 Muziker 規格（②）。推定的（④）：機身深 160（規格 169 是否含接頭沒寫）、CLIENT 能不能由 WING 經 StageCONNECT 供電（原廠沒寫，模型照背板 DC 座接變壓器）、變壓器外形、DC 插頭是否鎖定式。</div>` : ''}
    <div class="msg ok">路由器：TP-Link TL-WR3002X（104 × 90 × 28 mm），同樣用 Dual Lock 貼在底板左前方，接孔面朝 WING。LAN 孔用一條短網路線接 WING 背板的網路孔，只給 WING 用；電源是原廠 USB-C 充電頭，插在 PL-PLUS C 背板原本空著的第 8 孔，USB-C 線沿 WING 背板前方下到底板再接進路由器。</div>
    <div class="note">StageCONNECT 兩條線都是 Cordial CDMX 1（110 Ω、外徑 4.5 mm），四個線頭都是 Switchcraft AAA LP：${S.inbox === 'sc16i' ? 'SC16-I CLIENT 與 DN4816-O SLAVE 插公頭 AAA3MBLP，WING 與 SC16-I HOST 插母頭 AAA3FBLP' : '兩顆 SLAVE 插公頭 AAA3MBLP，WING 與 DN4816-I MASTER 插母頭 AAA3FBLP'}。StageCONNECT 主端 12 V／18 W 照 Midas 官網（①）；耗電 8.5／9 W 只來自搜尋摘要，未讀原頁。變壓器：DN4816-O 原廠 12 V 2.5 A（料號 000-DVZ02-00010，③），外型照 Sweetwater 附件照（②）；MI-909T 原廠 12~15 V 0.5 A（①手冊），外型沒找到照片，是推定的（④）。上架前仍要實際插一次。路由器外形與接孔照 TP-Link 原廠快速安裝指南與產品頁（①）；原廠充電頭的外形沒找到尺寸，模型是推定的（④）；網路線顏色只為了在模型裡分辨，實物照你買的線。</div>
    <div class="msg warn">第 5U：MI-909T 背板天線朝箱內，直立會穿過第 6U 與 WING 頂面，對面 DN4816-O 背板只隔 133 mm。模型預設「收平」，可切「直立」看干涉；走線方案不處理天線，要另用同軸線引出。</div>`;
  R.querySelectorAll('.card').forEach(c => c.onclick = () => focusItem(c.dataset.g));
}

/* ---------- 存圖 ---------- */
document.getElementById('btnPng').onclick = () => {
  dirty = true; frame(performance.now());
  const a = document.createElement('a'); a.download = '120426 Rack V2-3D.png'; a.href = cv.toDataURL('image/png'); a.click();
};

/* ---------- 比例尺 ---------- */
const scaleEl = document.createElement('div'); scaleEl.id = 'scale'; scaleEl.innerHTML = '<span>100 mm</span><i></i>';
document.getElementById('viewwrap').appendChild(scaleEl);
function placeScale(){
  const a = new T3.Vector3(CASE.W/2, 0, CASE.D/2).project(camera), b = new T3.Vector3(CASE.W/2 - 100, 0, CASE.D/2).project(camera);
  const px = Math.hypot((b.x - a.x)/2 * W, (b.y - a.y)/2 * H);
  scaleEl.style.display = (px > 8 && px < 400) ? '' : 'none'; scaleEl.querySelector('i').style.width = px + 'px';
}

/* ---------- 光源與迴圈 ---------- */
function lights(){
  const s = 900;
  Object.assign(sun.shadow.camera, {left:-s, right:s, top:s, bottom:-s, near:10, far:9000}); sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.set(0, 250, 0); sun.target.updateMatrixWorld();
  sun.position.set(-700, 2200, 1300);      // 工具：左前上方（工具場景有鏡射，這裡直接放在觀者左前）
  fill.position.set(1500, 800, -900);
  back.position.set(400, 900, -2200);
}
function frame(now){
  if (anim) anim(now);
  if (Math.abs(cageLift - cageLiftTarget) > 0.5){ cageLift += (cageLiftTarget - cageLift) * 0.14; cageG.position.y = cageLift; dirty = true; }
  else if (cageLift !== cageLiftTarget){ cageLift = cageLiftTarget; cageG.position.y = cageLift; dirty = true; }
  if (dirty && W){
    camUpdate(); renderer.render(scene, camera); placeLabels(); placeScale(); dirty = false;
  }
  requestAnimationFrame(frame);
}
window.addEventListener('resize', resize);

/* ---------- 啟動 ---------- */
document.getElementById('hName').textContent = '120426 Rack V2';
document.getElementById('hSpec').textContent = 'SKB 3i-2424M146U・6U・軌深 508 mm・5 款 6 台器材＋路由器';
lights(); rebuild(); renderElev(); renderReport(); resize();
requestAnimationFrame(frame);
window.__rack = {S, devices, scene, renderer, focusItem, rebuild};
