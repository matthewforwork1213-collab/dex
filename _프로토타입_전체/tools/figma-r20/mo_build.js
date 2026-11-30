// Figma 20차 보정 — 모바일 회원 홈(STG 구성) 재구성. use_figma 코드로 붙여 실행(Figma 재연결 후).
// 자리 표시: __FRAME__ = 대상 모바일 홈 프레임 ID(29603:140285 · 29610:139286 · 29610:139712),
//           __EXPAND__ = true면 BloFin 묶음 펼침(29610:139712), __LSTATE__ = 'ok' | 'own'(소유 확인 중 줄 — 29606:144771 배경용은 FRAME에 그 Content 프레임 ID)
// 기준: 프로토타입 home.main 모바일(390 폭) 실측을 375 폭에 같은 여백 규칙(좌우 16)으로 옮김 — Figma수정결과_20차.md 6절 표.
const FRAME_ID = '__FRAME__', EXPAND = __EXPAND__, LSTATE = '__LSTATE__';
const page = await figma.getNodeByIdAsync('28960:125519');
await figma.setCurrentPageAsync(page);
const F = await figma.getNodeByIdAsync(FRAME_ID);
if (F.findOne(n => n.name === 'Linked Accounts list (STG 표본)')) throw new Error('already rebuilt');
const FR = { family: 'Wanted Sans', style: 'Regular' }, FM = { family: 'Wanted Sans', style: 'Medium' }, FS = { family: 'Wanted Sans', style: 'SemiBold' };
for (const f of [FR, FM, FS]) await figma.loadFontAsync(f);
const sol = (r, g, b, a = 1) => ({ type: 'SOLID', color: { r: r / 255, g: g / 255, b: b / 255 }, opacity: a });
const T = (s, f, size, lh, col, ls) => { const t = figma.createText(); t.fontName = f; t.fontSize = size; t.lineHeight = { unit: 'PIXELS', value: lh }; t.characters = s; t.fills = [col]; if (ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: ls }; return t; };
const AL = (dir, name, o = {}) => { const n = figma.createAutoLayout(dir, Object.assign({ name }, o)); n.fills = []; return n; };
const comp = async id => (await figma.getNodeByIdAsync(id)).getMainComponentAsync();
const venueSet = (await (await figma.getNodeByIdAsync('29602:136153')).findOne(n => n.type === 'INSTANCE' && Math.round(n.width) === 32).getMainComponentAsync()).parent;
const LOGO = { Lighter: venueSet.children.find(c => c.name === 'Venue=Lighter'), ApeX: venueSet.children.find(c => c.name === 'Venue=ApeX'), BloFin: await comp('29049:101881'), Bitget: await comp('29352:144755'), Bybit: await comp('29327:382931') };
const TOG = '<svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><path d="M8.71 12.29 11.3 9.7c.39-.39 1.02-.39 1.41 0l2.59 2.59c.63.63.18 1.71-.71 1.71H9.41c-.89 0-1.33-1.08-.7-1.71" fill="black" fill-opacity="0.56"/></svg>';
const CLOCK = '<svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2M12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8m.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="black" fill-opacity="0.56"/></svg>';
// 모바일은 앞 3곳만(실서비스 모바일 3곳까지, 나머지 See All)
const GROUPS = [{ ex: 'Lighter', n: 1, amt: '120.00 USDT', id: 'Wallet 0x7a3F…51e9' }, { ex: 'BloFin', n: 2, amt: '31.76 USDT', lines: [['UID 30418572260', '31.76 USDT'], ['UID 30418572291', '0.00 USDT']] }, { ex: 'ApeX', n: 1, amt: '14.00 USDT', id: 'Wallet 0x91c4…a07b' }];
const dotLine = (idt, amt) => { const L = AL('HORIZONTAL', 'account line', { paddingLeft: 8, paddingRight: 8, paddingTop: 12, paddingBottom: 12, itemSpacing: 8 }); L.counterAxisAlignItems = 'CENTER';
  const d = figma.createEllipse(); d.resize(8, 8); d.fills = [sol(46, 125, 50)]; d.name = 'dot'; L.appendChild(d);
  const t = T(idt, FR, 12, 16, sol(0, 0, 0, 0.6), 0.2); L.appendChild(t); t.layoutGrow = 1;
  if (amt) L.appendChild(T(amt, FR, 12, 16, sol(0, 0, 0, 0.6), 0.2)); return L; };
const list = AL('VERTICAL', 'Linked Accounts list (STG 표본)', { itemSpacing: 0 });
for (const g of GROUPS) {
  const multi = g.n > 1, open = EXPAND && g.ex === 'BloFin';
  const row = AL('HORIZONTAL', (multi ? 'group / ' : 'row / ') + g.ex, { paddingTop: 8, paddingBottom: 8, itemSpacing: 8 }); row.counterAxisAlignItems = 'CENTER';
  list.appendChild(row); row.layoutSizingHorizontal = 'FILL';
  const li = LOGO[g.ex].createInstance(); row.appendChild(li); li.resize(30, 30);
  const nc = AL('VERTICAL', 'name'); row.appendChild(nc); nc.layoutGrow = 1;
  nc.appendChild(T(g.ex, FM, 14, 20, sol(0, 0, 0, 0.87), 0.17));
  if (multi) nc.appendChild(T(g.n + ' UIDs', FR, 12, 16, sol(0, 0, 0, 0.6), 0.2));
  row.appendChild(T((g.ex === 'Lighter' && LSTATE !== 'ok') ? '-' : g.amt, FM, 14, 20, sol(0, 0, 0, 0.87), 0.17));
  if (multi) { const tg = figma.createNodeFromSvg(TOG); tg.name = open ? 'toggle ▴' : 'toggle ▾'; if (!open) tg.rotation = 180; row.appendChild(tg); }
  if (!multi) { const L = dotLine(g.id, null); list.appendChild(L); L.layoutSizingHorizontal = 'FILL'; }
  if (open) for (const [i, a] of g.lines) { const L = dotLine(i, a); list.appendChild(L); L.layoutSizingHorizontal = 'FILL'; }
  if (g.ex === 'Lighter' && LSTATE === 'own') { const o = AL('HORIZONTAL', 'own line', { paddingLeft: 44, paddingBottom: 8 }); o.appendChild(T('Ownership verification in progress · 06:46', FR, 12, 20, sol(0, 0, 0, 0.6), 0.4)); list.appendChild(o); o.layoutSizingHorizontal = 'FILL'; }
}
// 잔액 · Auto Claim(카드 오른쪽 안쪽 16, 세로 가운데)
for (const t of F.findAllWithCriteria({ types: ['TEXT'] }).filter(t => t.characters === '148.00 USDT')) { for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName); t.characters = '174.28 USDT'; }
const ac = F.findOne(n => n.type === 'INSTANCE' && n.name.startsWith('Size=Medium, Color=Pri'));
if (ac) { ac.resize(102, 37); const card = ac.parent; if (!card.layoutMode || card.layoutMode === 'NONE') { ac.x = Math.round(card.width - 16 - 102); ac.y = Math.round((card.height - 37) / 2); } }
// Linked Accounts 카드: 안쪽 16 · 사이 16, 기존 행 숨김 → 새 목록
const LAin = F.findOne(n => n.type === 'FRAME' && n.name === 'Frame 1948757714');
for (const c of LAin.children) if (c.name === 'Component 4') c.visible = false;
LAin.insertChild(1, list); list.layoutSizingHorizontal = 'FILL'; LAin.itemSpacing = 16;
// Exchange Events: 카드 화면 − 32 × 300, 배너 화면 − 64 × 140, 점은 카드 아래 18
const W = F.width - 32;
const ev = F.findOne(n => n.type === 'FRAME' && n.name === 'Exchange Events (STG mobile)');
const evHead = ev.children[0];
for (const c of ev.children.slice(1)) c.visible = false;
const sa = evHead.findAllWithCriteria({ types: ['TEXT'] }).find(t => t.characters === 'See All');
const imgA = await figma.getNodeByIdAsync('29602:136445'); const trophy = await figma.getNodeByIdAsync('29609:134192');
const C = figma.createFrame(); C.name = 'event card / Bitget'; C.resize(W, 300); C.fills = [sol(255, 255, 255)]; C.cornerRadius = 8; C.clipsContent = true;
C.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.1 }, offset: { x: 0, y: 4 }, radius: 10, spread: 0, visible: true, blendMode: 'NORMAL' }];
ev.appendChild(C);
const im = figma.createRectangle(); C.appendChild(im); im.name = 'banner'; im.resize(W - 32, 140); im.x = 16; im.y = 16; im.cornerRadius = 4; im.fills = [JSON.parse(JSON.stringify(imgA.fills.find(f => f.type === 'IMAGE')))];
const chip = AL('HORIZONTAL', 'exchange chip', { paddingLeft: 4, paddingRight: 6, paddingTop: 2, paddingBottom: 2, itemSpacing: 4 }); chip.fills = [sol(0, 0, 0, 0.6)]; chip.cornerRadius = 4; chip.counterAxisAlignItems = 'CENTER'; C.appendChild(chip); chip.x = 20; chip.y = 18;
const cl = LOGO.Bitget.createInstance(); chip.appendChild(cl); cl.resize(16, 16); chip.appendChild(T('Bitget', FR, 11, 15, sol(255, 255, 255)));
const tt = T('Vol & ROI Trading Competition', FS, 16, 24, sol(255, 255, 255)); C.appendChild(tt); tt.textAutoResize = 'HEIGHT'; tt.resize(180, tt.height); tt.x = 32; tt.y = 40;
const pr = AL('HORIZONTAL', 'prize', { itemSpacing: 4 }); pr.counterAxisAlignItems = 'CENTER'; C.appendChild(pr); pr.resize(W - 32, 20); pr.primaryAxisSizingMode = 'FIXED'; pr.x = 16; pr.y = 172;
pr.appendChild(trophy.clone()); const pl = T('Total Prize Pool', FR, 14, 20, sol(0, 0, 0, 0.6), 0.17); pr.appendChild(pl); pl.layoutGrow = 1; pr.appendChild(T('150,000 USDT', FR, 14, 20, sol(0, 0, 0, 0.87), 0.17));
const tmr = AL('HORIZONTAL', 'timer', { itemSpacing: 4 }); tmr.counterAxisAlignItems = 'CENTER'; C.appendChild(tmr); tmr.x = 16; tmr.y = 210;
const ck = figma.createNodeFromSvg(CLOCK); ck.name = 'AccessTime'; tmr.appendChild(ck); const sp = figma.createFrame(); sp.resize(4, 4); sp.fills = []; tmr.appendChild(sp);
[['22', 'D'], ['09', 'H'], ['23', 'M'], ['19', 'S']].forEach(([v, u]) => { const bx = AL('HORIZONTAL', 'box', { paddingLeft: 4, paddingRight: 4 }); bx.fills = [sol(207, 216, 220, 0.2)]; bx.cornerRadius = 4; tmr.appendChild(bx); bx.appendChild(T(v, FM, 12, 20, sol(0, 0, 0, 0.87))); tmr.appendChild(T(u, FR, 12, 12, sol(0, 0, 0, 0.6))); });
const jb = AL('HORIZONTAL', 'Join Now'); jb.fills = [sol(0, 49, 198)]; jb.cornerRadius = 4; C.appendChild(jb); jb.resize(W - 32, 36); jb.primaryAxisSizingMode = 'FIXED'; jb.counterAxisSizingMode = 'FIXED'; jb.primaryAxisAlignItems = 'CENTER'; jb.counterAxisAlignItems = 'CENTER'; jb.x = 16; jb.y = 248; jb.appendChild(T('Join Now', FM, 14, 24, sol(255, 255, 255), 0.4));
const gap = figma.createFrame(); gap.name = 'gap 2'; gap.resize(4, 2); gap.fills = []; ev.appendChild(gap);
const dots = AL('HORIZONTAL', 'dots', { itemSpacing: 4 }); ev.appendChild(dots); dots.layoutAlign = 'CENTER';
const d1 = figma.createRectangle(); d1.resize(24, 6); d1.cornerRadius = 3; d1.fills = [sol(0, 49, 198)]; dots.appendChild(d1);
for (let i = 0; i < 2; i++) { const d = figma.createRectangle(); d.resize(6, 6); d.cornerRadius = 3; d.fills = [sol(0, 0, 0, 0.2)]; dots.appendChild(d); }
// Top Popular: 타일 108×72 · 사이 12 · 로고 48
const tp = F.findOne(n => n.type === 'FRAME' && n.name === 'Top Popular Exchanges (STG mobile)');
for (const c of tp.children.slice(1)) c.visible = false;
const trow = AL('HORIZONTAL', 'tiles (108×72, 12)', { itemSpacing: 12 }); tp.appendChild(trow);
const pcTiles = ['29602:136419', '29602:136425', '29602:136431', '29602:136437'];
const tdata = [['Bitget', '77% Total Savings'], ['WOO X Pro', '93% Total Savings'], ['Bybit', '52% Total Savings'], ['Toobit', '65% Total Savings']];
for (let i = 0; i < 4; i++) { const tl = AL('VERTICAL', 'tile / ' + tdata[i][0], { itemSpacing: 4 }); trow.appendChild(tl); const src = await figma.getNodeByIdAsync(pcTiles[i]); const box = figma.createFrame(); box.name = 'logo box'; box.resize(108, 72); box.cornerRadius = 4; box.fills = JSON.parse(JSON.stringify(src.fills)); if (i === 0) { box.fills = [sol(0, 240, 255)]; const l = LOGO.Bitget.createInstance(); box.appendChild(l); l.resize(48, 48); l.x = 30; l.y = 12; } tl.appendChild(box); tl.appendChild(T(tdata[i][0], FM, 12, 17, sol(0, 0, 0, 0.6))); tl.appendChild(T(tdata[i][1], FM, 12, 17, sol(0, 0, 0, 0.87))); }
// See All 63×39 (섹션 머리)
for (const head of [evHead, tp.children[0]]) { const b = head.findAll(n => n.type === 'INSTANCE' && /Button/i.test(n.name))[0]; if (b) { try { b.resize(63, 39); } catch (e) {} } }
return { mutatedNodeIds: [F.id], frame: F.id, list: list.id, card: C.id, tiles: trow.id };
