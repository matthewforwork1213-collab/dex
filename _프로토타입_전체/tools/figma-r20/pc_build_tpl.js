// Figma 20차 보정 — PC 회원 홈(STG 구성) 재구성. use_figma 코드로 붙여 실행(Figma 재연결 후). 자리 표시: __FRAME__(29602:135801 · 29610:138214 · 29610:138745 · 소유권 배경 29606:142999 · 29606:144012), __EXPAND__(BloFin 펼침이면 true), __LSTATE__('ok' | 'own' | 'unlinked'). 기준 = Figma수정결과_20차.md 6절 실측.
const FRAME_ID = '__FRAME__', EXPAND = __EXPAND__, LSTATE = '__LSTATE__';
const page = await figma.getNodeByIdAsync('28960:125519');
await figma.setCurrentPageAsync(page);
const F = await figma.getNodeByIdAsync(FRAME_ID);
if (F.findOne(n => n.name === 'Linked Accounts list (STG 표본)')) throw new Error('already rebuilt');
const FR = { family: 'Wanted Sans', style: 'Regular' }, FM = { family: 'Wanted Sans', style: 'Medium' }, FS = { family: 'Wanted Sans', style: 'SemiBold' }, FB = { family: 'Wanted Sans', style: 'Bold' };
for (const f of [FR, FM, FS, FB]) await figma.loadFontAsync(f);
const sol = (r, g, b, a = 1) => ({ type: 'SOLID', color: { r: r / 255, g: g / 255, b: b / 255 }, opacity: a });
const T = (s, f, size, lh, col, ls) => { const t = figma.createText(); t.fontName = f; t.fontSize = size; t.lineHeight = { unit: 'PIXELS', value: lh }; t.characters = s; t.fills = [col]; if (ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: ls }; return t; };
const AL = (dir, name, o = {}) => { const n = figma.createAutoLayout(dir, Object.assign({ name }, o)); n.fills = []; return n; };
const comp = async id => (await figma.getNodeByIdAsync(id)).getMainComponentAsync();
const venueSet = (await (await figma.getNodeByIdAsync('29602:136153')).findOne(n => n.type === 'INSTANCE' && Math.round(n.width) === 32).getMainComponentAsync()).parent;
const LOGO = { Lighter: venueSet.children.find(c => c.name === 'Venue=Lighter'), ApeX: venueSet.children.find(c => c.name === 'Venue=ApeX'), BloFin: await comp('29049:101881'), OKX: await comp('29352:144773'), MEXC: await comp('29049:101794'), Zoomex: await comp('29049:101852'), 'WOO X Pro': await comp('29049:101875'), Bitget: await comp('29352:144755'), Bybit: await comp('29327:382931') };
const HTX_SVG = '<svg width="30" height="30" viewBox="0 0 63.36 63.36" xmlns="http://www.w3.org/2000/svg"><circle cx="31.68" cy="31.68" r="31.68" fill="#1E2235"/><path d="M30.8818 16.1679C31.6504 16.4844 33.0975 18.7062 33.4993 19.4454C34.368 21.045 34.835 22.8318 34.8598 24.6519C34.929 31.007 29.932 32.5904 28.1637 37.9694C27.4061 40.274 27.7434 43.3618 29.1428 45.3413C29.56 45.9314 30.2683 46.6934 30.5759 47.2619L30.5909 47.29C29.8667 47.192 29.4073 47.1096 28.7088 46.9008C27.1386 46.3996 25.7082 45.5362 24.533 44.3805C23.0027 42.8587 22.0144 40.8767 21.7199 38.7388C21.5205 37.3109 21.616 35.8573 22.0004 34.4679C23.3967 29.4619 27.8804 27.4595 29.8764 22.7811C30.9712 20.2151 30.882 18.8421 30.8818 16.1679Z" fill="#F2F2F3"/><path d="M37.7008 28.6783C38.0213 28.8391 38.8289 29.7223 39.0892 30.0175C41.053 32.2442 41.969 35.2057 41.6958 38.1564C41.4786 40.5022 40.1122 43.2098 38.1497 44.5851C37.197 45.2528 36.2986 45.6813 35.3856 46.4476C35.1256 46.7271 34.9382 46.962 34.7035 47.2608C34.1442 46.3574 33.3982 45.8453 32.7778 44.6435C31.1835 41.775 32.3279 38.139 34.0388 35.5564C35.6219 33.1668 36.7512 31.5086 37.7008 28.6783Z" fill="#008CD6"/></svg>';
const TOG = '<svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><path d="M8.71 12.29 11.3 9.7c.39-.39 1.02-.39 1.41 0l2.59 2.59c.63.63.18 1.71-.71 1.71H9.41c-.89 0-1.33-1.08-.7-1.71" fill="black" fill-opacity="0.56"/></svg>';
const GROUPS = [{"ex": "Lighter", "n": 1, "amt": "120.00 USDT", "id": "Wallet 0x7a3F…51e9"}, {"ex": "BloFin", "n": 2, "amt": "31.76 USDT", "lines": [["UID 30418572260", "31.76 USDT"], ["UID 30418572291", "0.00 USDT"]]}, {"ex": "ApeX", "n": 1, "amt": "14.00 USDT", "id": "Wallet 0x91c4…a07b"}, {"ex": "OKX", "n": 1, "amt": "2.51 USDT", "id": "UID 512093847201936475"}, {"ex": "MEXC", "n": 1, "amt": "2.15 USDT", "id": "UID 41827365"}, {"ex": "Zoomex", "n": 1, "amt": "2.05 USDT", "id": "UID 702381946"}, {"ex": "HTX", "n": 3, "amt": "1.76 USDT"}, {"ex": "WOO X Pro", "n": 1, "amt": "0.05 USDT", "id": "UID 64093127"}, {"ex": "Bitget", "n": 4, "amt": "0.00 USDT"}, {"ex": "Bybit", "n": 3, "amt": "0.00 USDT"}];
const logoNode = ex => { if (ex === 'HTX') { const s = figma.createNodeFromSvg(HTX_SVG); s.name = 'logo-htx'; return s; } const i = LOGO[ex].createInstance(); i.resize(30, 30); return i; };
const dotLine = (idt, amt) => { const L = AL('HORIZONTAL', 'account line', { paddingLeft: 8, paddingRight: 8, paddingTop: 12, paddingBottom: 12, itemSpacing: 8 }); L.counterAxisAlignItems = 'CENTER';
  const d = figma.createEllipse(); d.resize(8, 8); d.fills = [sol(46, 125, 50)]; d.name = 'dot'; L.appendChild(d);
  const t = T(idt, FR, 12, 16, sol(0, 0, 0, 0.6), 0.2); L.appendChild(t); t.layoutGrow = 1;
  if (amt) L.appendChild(T(amt, FR, 12, 16, sol(0, 0, 0, 0.6), 0.2)); return L; };
const list = AL('VERTICAL', 'Linked Accounts list (STG 표본)', { itemSpacing: 0 });
const addRows = () => {
  for (const g of GROUPS) {
    const multi = g.n > 1;
    const row = AL('HORIZONTAL', (multi ? 'group / ' : 'row / ') + g.ex, { paddingTop: 8, paddingBottom: 8, itemSpacing: 8 }); row.counterAxisAlignItems = 'CENTER';
    list.appendChild(row); row.layoutSizingHorizontal = 'FILL';
    row.appendChild(logoNode(g.ex));
    const nc = AL('VERTICAL', 'name'); row.appendChild(nc); nc.layoutGrow = 1;
    nc.appendChild(T(g.ex, FM, 14, 20, sol(0, 0, 0, 0.87), 0.17));
    if (multi) nc.appendChild(T(g.n + ' UIDs', FR, 12, 16, sol(0, 0, 0, 0.6), 0.2));
    const amtTxt = (g.ex === 'Lighter' && LSTATE !== 'ok') ? '-' : g.amt;
    row.appendChild(T(amtTxt, FM, 14, 20, sol(0, 0, 0, 0.87), 0.17));
    const open = EXPAND && g.ex === 'BloFin';
    if (multi) { const tg = figma.createNodeFromSvg(TOG); tg.name = open ? 'toggle ▴' : 'toggle ▾'; if (!open) tg.rotation = 180; row.appendChild(tg); }
    if (!multi) { const L = dotLine(g.id, null); list.appendChild(L); L.layoutSizingHorizontal = 'FILL'; }
    if (open) for (const [i, a] of g.lines) { const L = dotLine(i, a); list.appendChild(L); L.layoutSizingHorizontal = 'FILL'; }
    if (g.ex === 'Lighter' && LSTATE === 'own') { const o = AL('HORIZONTAL', 'own line', { paddingLeft: 44, paddingBottom: 8 }); o.appendChild(T('Ownership verification in progress · 06:46', FR, 12, 20, sol(0, 0, 0, 0.6), 0.4)); list.appendChild(o); o.layoutSizingHorizontal = 'FILL'; }
  }
};
addRows();
const cols = F.findOne(n => n.type === 'FRAME' && n.name === 'columns');
const main = cols.children.find(c => c.name === 'main');
cols.x = 160; main.layoutSizingHorizontal = 'FIXED'; main.resize(749, main.height); cols.itemSpacing = 24;
for (const t of F.findAllWithCriteria({ types: ['TEXT'] }).filter(t => t.characters === '148.00 USDT')) { for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName); t.characters = '174.28 USDT'; }
const LA = F.findOne(n => n.type === 'FRAME' && n.name === 'Linked Accounts');
LA.itemSpacing = 16;
const keep = new Set(['head', 'divider', 'link more']);
for (const c of LA.children) if (!keep.has(c.name)) c.visible = false;
LA.insertChild(1, list); list.layoutSizingHorizontal = 'FILL';
if (LSTATE === 'unlinked') { const ban = F.findOne(n => n.name === 'ownership notice' && n.visible !== false && n.parent && n.parent.name === 'account / Lighter'); if (ban) { const lighterIdLine = list.children[1]; list.insertChild(2, ban); try { ban.layoutSizingHorizontal = 'FILL'; } catch (e) {} } }
const inner = main.children.find(c => c.type === 'FRAME' && c.name === 'Frame 1984078175');
const inner2 = inner.children.find(c => c.type === 'FRAME');
for (const c of inner2.children) c.visible = false;
const imgA = await figma.getNodeByIdAsync('29602:136445'), imgB = await figma.getNodeByIdAsync('29602:136374');
const trophy = await figma.getNodeByIdAsync('29609:134192');
const sec = (title) => { const S = AL('VERTICAL', title + ' (STG)', { paddingLeft: 24, paddingRight: 24, paddingTop: 24, paddingBottom: 24, itemSpacing: 20 }); S.fills = [sol(255, 255, 255)]; S.cornerRadius = 8; S.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.04 }, offset: { x: 0, y: 4 }, radius: 10, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const h = AL('HORIZONTAL', 'head', { itemSpacing: 16 }); h.counterAxisAlignItems = 'CENTER'; S.appendChild(h); h.layoutSizingHorizontal = 'FILL';
  const tt = T(title, FB, 24, 32, sol(0, 0, 0, 0.87)); h.appendChild(tt); tt.layoutGrow = 1;
  const sa = AL('HORIZONTAL', 'See All', { paddingLeft: 11, paddingRight: 11 }); h.appendChild(sa); sa.resize(70, 42); sa.counterAxisSizingMode = 'FIXED'; sa.primaryAxisSizingMode = 'FIXED'; sa.primaryAxisAlignItems = 'CENTER'; sa.counterAxisAlignItems = 'CENTER'; sa.appendChild(T('See All', FM, 15, 26, sol(0, 49, 198), 0.46));
  return S; };
const card = (ex, title, val, tm, imgPaint) => {
  const C = figma.createFrame(); C.name = 'event card / ' + ex; C.resize(335, 300); C.fills = [sol(255, 255, 255)]; C.cornerRadius = 8; C.clipsContent = true;
  C.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.1 }, offset: { x: 0, y: 4 }, radius: 10, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const im = figma.createRectangle(); C.appendChild(im); im.name = 'banner'; im.resize(303, 140); im.x = 16; im.y = 16; im.cornerRadius = 4; im.fills = imgPaint ? [JSON.parse(JSON.stringify(imgPaint))] : [sol(10, 10, 10)];
  const chip = AL('HORIZONTAL', 'exchange chip', { paddingLeft: 4, paddingRight: 6, paddingTop: 2, paddingBottom: 2, itemSpacing: 4 }); chip.fills = [sol(0, 0, 0, 0.6)]; chip.cornerRadius = 4; chip.counterAxisAlignItems = 'CENTER'; C.appendChild(chip); chip.x = 20; chip.y = 18;
  const li = LOGO[ex].createInstance(); chip.appendChild(li); li.resize(16, 16); chip.appendChild(T(ex, FR, 11, 15, sol(255, 255, 255)));
  const tt = T(title, FS, 16, 24, sol(255, 255, 255)); C.appendChild(tt); tt.textAutoResize = 'HEIGHT'; tt.resize(180, tt.height); tt.x = 32; tt.y = 40;
  const pr = AL('HORIZONTAL', 'prize', { itemSpacing: 4 }); pr.counterAxisAlignItems = 'CENTER'; C.appendChild(pr); pr.resize(303, 20); pr.primaryAxisSizingMode = 'FIXED'; pr.x = 16; pr.y = 172;
  const tr = trophy.clone(); pr.appendChild(tr); const pl = T('Total Prize Pool', FR, 14, 20, sol(0, 0, 0, 0.6), 0.17); pr.appendChild(pl); pl.layoutGrow = 1; pr.appendChild(T(val, FR, 14, 20, sol(0, 0, 0, 0.87), 0.17));
  const tmr = AL('HORIZONTAL', 'timer', { itemSpacing: 4 }); tmr.counterAxisAlignItems = 'CENTER'; C.appendChild(tmr); tmr.x = 16; tmr.y = 210;
  const clk = figma.createNodeFromSvg('<svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2M12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8m.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="black" fill-opacity="0.56"/></svg>'); clk.name = 'AccessTime'; tmr.appendChild(clk);
  const sp = figma.createFrame(); sp.resize(4, 4); sp.fills = []; tmr.appendChild(sp);
  ['D', 'H', 'M', 'S'].forEach((u, k) => { const bx = AL('HORIZONTAL', 'box', { paddingLeft: 4, paddingRight: 4 }); bx.fills = [sol(207, 216, 220, 0.2)]; bx.cornerRadius = 4; tmr.appendChild(bx); bx.appendChild(T(tm[k], FM, 12, 20, sol(0, 0, 0, 0.87))); tmr.appendChild(T(u, FR, 12, 12, sol(0, 0, 0, 0.6))); });
  const jb = AL('HORIZONTAL', 'Join Now'); jb.fills = [sol(0, 49, 198)]; jb.cornerRadius = 4; C.appendChild(jb); jb.resize(303, 36); jb.primaryAxisSizingMode = 'FIXED'; jb.counterAxisSizingMode = 'FIXED'; jb.primaryAxisAlignItems = 'CENTER'; jb.counterAxisAlignItems = 'CENTER'; jb.x = 16; jb.y = 248; jb.appendChild(T('Join Now', FM, 14, 24, sol(255, 255, 255), 0.4));
  return C; };
const S1 = sec('Exchange Events'); inner2.appendChild(S1); S1.layoutSizingHorizontal = 'FILL'; S1.clipsContent = true;
const cardsRow = AL('HORIZONTAL', 'cards (carousel)', { itemSpacing: 24, paddingLeft: 4, paddingRight: 4, paddingBottom: 4 }); S1.appendChild(cardsRow);
cardsRow.appendChild(card('Bitget', 'Vol & ROI Trading Competition', '150,000 USDT', ['22', '09', '23', '19'], imgA.fills.find(f => f.type === 'IMAGE')));
cardsRow.appendChild(card('Bybit', 'WSOT Vol & PnL Trading Competition', 'Up to 3,200,000 USDT', ['6', '04', '24', '19'], imgB.fills.find(f => f.type === 'IMAGE')));
const nx = figma.createNodeFromSvg('<svg width="42" height="42" viewBox="0 0 42 42" xmlns="http://www.w3.org/2000/svg"><circle cx="21" cy="21" r="20.5" fill="white" stroke="black" stroke-opacity="0.12"/><path d="M18.29 15.71a1 1 0 0 0 0 1.41L22.17 21l-3.88 3.88a1 1 0 1 0 1.41 1.41l4.59-4.59a1 1 0 0 0 0-1.41l-4.59-4.59a1 1 0 0 0-1.41.01z" fill="black" fill-opacity="0.56"/></svg>');
nx.name = 'next (42)'; S1.appendChild(nx); nx.layoutPositioning = 'ABSOLUTE'; nx.x = 749 - 24 - 21; nx.y = 86 + 150 - 21;
const S2 = sec('Top Popular Exchanges'); inner2.appendChild(S2); S2.layoutSizingHorizontal = 'FILL'; S2.itemSpacing = 16;
const trow = AL('HORIZONTAL', 'tiles', { itemSpacing: 16 }); S2.appendChild(trow);
const oldTiles = ['29602:136419', '29602:136425', '29602:136431', '29602:136437'];
const tdata = [['Bitget', '77% Total Savings'], ['WOO X Pro', '93% Total Savings'], ['Bybit', '52% Total Savings'], ['Toobit', '65% Total Savings']];
for (let i = 0; i < 4; i++) { const tl = AL('VERTICAL', 'tile / ' + tdata[i][0], { itemSpacing: 3 }); trow.appendChild(tl); const src = await figma.getNodeByIdAsync(oldTiles[i]); const box = figma.createFrame(); box.name = 'logo box'; box.resize(155, 94); box.cornerRadius = 4; box.fills = JSON.parse(JSON.stringify(src.fills)); if (i === 0) { box.fills = [sol(0, 240, 255)]; const l = LOGO.Bitget.createInstance(); box.appendChild(l); l.resize(48, 48); l.x = 53; l.y = 23; } tl.appendChild(box); tl.appendChild(T(tdata[i][0], FM, 12, 17, sol(0, 0, 0, 0.6))); tl.appendChild(T(tdata[i][1], FM, 12, 17, sol(0, 0, 0, 0.87))); }
inner2.itemSpacing = 24;
return { mutatedNodeIds: [F.id], frame: F.id, list: list.id, events: S1.id, top: S2.id, colsX: cols.x, mainW: main.width, laH: Math.round(LA.height), s1H: Math.round(S1.height) };
