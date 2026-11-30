// Figma MCP `use_figma`로 실행 — 노드별 「보이는 실제 문구」(인스턴스 내부 포함 · 불투명도 0 · 채움 없음 · 잘림 · 위 레이어에 가려짐 · 설계 메모 레이어 제외)와, GEO = true면 문구·버튼·카드의 좌표(프레임 원점 기준)를 돌려준다.
// use_figma 반환은 48KB 한도 → 결과를 LZ 압축해 {"s","n","next","total","z"}로 돌려준다. n < total - s 이면 START = next로 다시 실행.
// 1) python -I tools/figma-fetch.py --ids  → tools/out/figma-ids.json
// 2) 아래 IDS·GEO·START를 채워 use_figma(fileKey hsa3bSV9QmFTe2jsf6tzTm)로 실행(한도 오류 시 60초 대기 후 재시도)
// 3) 반환 문자열을 한 줄씩 파일에 모아 → python -I tools/figma-fetch.py --merge <파일>  → ref/figma_text.json · ref/figma_geom.json
// 4) python -I tools/figma-diff.py
// 색 모드(STYLE = true): 문구 목록은 다시 보내지 않고(이미 ref/figma_text.json에 있음 — 같은 순서·해시로 맞춤), 문구마다
//   조합 번호 하나만 돌려준다. 조합 = [글자 겉보기 색, 바로 뒤 배경 겉보기 색, 가장 안쪽 칠한 상자 등급(0 없음·1 칩·배지·2 컨트롤·3 영역), 높이 80 이하 테두리 상자의 테두리 겉보기 색](색은 팔레트 p 번호, 조합 표 u).
//   문구 캐시와 해시(EXP)가 다른 노드(캐시 이후 Figma가 바뀌었거나 캐시를 옛 덤프 규칙으로 만든 노드)는 문구별 2자 해시를 함께 보내 figma-fetch.py가 순서를 맞춘다.
//   겉보기 색 = 흰 바탕 위에 그 문구 중심을 덮는 칠한 상자(FRAME·INSTANCE·COMPONENT·RECTANGLE, 그리기 순서)를 채움 불투명도 × 누적 불투명도로 합성한 결과.
//   이미지·그라데이션 채움 = -1(알 수 없음). → python -I tools/figma-fetch.py --merge-style <파일> → ref/figma_style.json
const IDS = [/* "28960:126884", ... */]; const GEO = false; const STYLE = false; const START = 0;
const EXP = {/* 색 모드: "노드id": "문구 캐시 해시" — figma-fetch.py --style-ids가 채움. 다르면 문구도 함께 보냄 */};
const LZ=(u)=>{const K="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";const bits=6;let i,v,dict={},create={},wc,w="",enl=2,dsz=3,nb=2,data=[],dv=0,dp=0;const out=(b)=>{dv=(dv<<1)|b;if(dp==bits-1){dp=0;data.push(K.charAt(dv));dv=0}else dp++};const outv=(val,n)=>{for(let j=0;j<n;j++){out(val&1);val>>=1}};for(let ii=0;ii<u.length;ii++){const c=u.charAt(ii);if(!Object.prototype.hasOwnProperty.call(dict,c)){dict[c]=dsz++;create[c]=true}wc=w+c;if(Object.prototype.hasOwnProperty.call(dict,wc))w=wc;else{if(Object.prototype.hasOwnProperty.call(create,w)){const cc=w.charCodeAt(0);if(cc<256){outv(0,nb);outv(cc,8)}else{outv(1,nb);outv(cc,16)}enl--;if(enl==0){enl=Math.pow(2,nb);nb++}delete create[w]}else outv(dict[w],nb);enl--;if(enl==0){enl=Math.pow(2,nb);nb++}dict[wc]=dsz++;w=String(c)}}if(w!==""){if(Object.prototype.hasOwnProperty.call(create,w)){const cc=w.charCodeAt(0);if(cc<256){outv(0,nb);outv(cc,8)}else{outv(1,nb);outv(cc,16)}enl--;if(enl==0){enl=Math.pow(2,nb);nb++}delete create[w]}else outv(dict[w],nb);enl--;if(enl==0){enl=Math.pow(2,nb);nb++}}outv(2,nb);while(true){dv=(dv<<1);if(dp==bits-1){data.push(K.charAt(dv));break}else dp++}return data.join('')};
const KIND = [['b', /button|variant=|^cta/i], ['c', /chip/i], ['t', /\btabs?\b|<tab/i], ['i', /textfield|input|select|toggle|autocomplete|search/i]];
const BD = /^(backdrop|scrim|dim|dimmed|overlay)\b|\/ scrim$|\bbackdrop$|· 배경$|^딤(\s|$)/i;
// 설계 메모 레이어(화면 문구 아님): 프레임 이름 또는 글자 레이어 이름으로 판정 — 비교 대상에서 뺀다
const MEMO = /SCREEN-LABEL|^API[- ]?\d|· 입력$|^(상태|판정) · |^(진입|금액 기준|행 기준|수정 내용·근거)$|개발 메모|정책 변경 메모|설계 메모|인계 메모/i;
// 토스트(떴다 사라지는 알림 — 프로토타입은 화면 틀 밖 동작으로 그림): 화면 프레임 안에 겹쳐 그린 토스트 레이어는 빼고, 프레임 자체가 토스트인 경우(토스트 상태 프레임)만 대조한다
const TOAST = /toast|snackbar/i;
const SHELL = /webprelogin|gnb|navigation|footer|^header$|^top ?nav|bottom ?nav|tab ?bar|^frame 8100$|bottomnavigation/i;
// 위에 겹친 불투명 레이어(나중에 그려지는 형제 · 단색 채움)에 완전히 가려진 글자는 보이지 않는 것으로 본다
const inside = (a, c) => a.x >= c.x - 1 && a.y >= c.y - 1 && a.x + a.width <= c.x + c.width + 1 && a.y + a.height <= c.y + c.height + 1;
const opaque = n => n.visible !== false && n.type !== 'TEXT' && !!n.absoluteBoundingBox && !('opacity' in n && n.opacity < 0.99) && !(n.blendMode && !['NORMAL', 'PASS_THROUGH'].includes(n.blendMode)) && Array.isArray(n.fills) && n.fills.some(f => f.visible !== false && (f.opacity === undefined || f.opacity >= 0.99) && f.type === 'SOLID');
// 고정 높이 글상자(textAutoResize NONE · TRUNCATE): 글상자 대신 실제 글줄 범위(줄 수 × 줄 높이, 세로 정렬 반영)로 잰다
const contentBox = (n, b, rb) => {
  if (!rb || !['NONE', 'TRUNCATE'].includes(n.textAutoResize)) return [b.y, b.height];
  const fs = typeof n.fontSize === 'number' ? n.fontSize : 14, lh = n.lineHeight && n.lineHeight.unit === 'PIXELS' ? n.lineHeight.value : n.lineHeight && n.lineHeight.unit === 'PERCENT' ? fs * n.lineHeight.value / 100 : fs * 1.2;
  const h = Math.min(b.height, Math.max(1, Math.ceil((rb.height - fs * 0.2) / lh)) * lh);
  const y = n.textAlignVertical === 'CENTER' ? b.y + (b.height - h) / 2 : n.textAlignVertical === 'BOTTOM' ? b.y + b.height - h : b.y;
  return [y, h];
};
const kindOf = names => { for (const nm of names) for (const [k, rx] of KIND) if (rx.test(nm)) return k; return ''; };
const own = nm => { for (const [k, rx] of KIND) if (rx.test(nm)) return k; return ''; };
const R = v => Math.round(v);
// ── 색 모드 도우미 ──
const PAL = [], PALI = {};
const pal = c => { if (!c) return -1; const h = c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); if (!(h in PALI)) { PALI[h] = PAL.length; PAL.push(h); } return PALI[h]; };
const over = (top, a, bot) => top.map((v, j) => v * a + bot[j] * (1 - a));
const TUP = [], TUPI = {};
const rle = a => { const o = []; for (let j = 0; j < a.length;) { let k = j; while (k < a.length && a[k] === a[j]) k++; o.push(k - j > 1 ? a[j] + '*' + (k - j) : '' + a[j]); j = k; } return o.join('.'); };   // 같은 조합 연속 = 번호*개수
const tup = a => { const k = a.join('.'); if (!(k in TUPI)) { TUPI[k] = TUP.length; TUP.push(k); } return TUPI[k]; };
const BOXT = new Set(['FRAME', 'INSTANCE', 'COMPONENT', 'COMPONENT_SET', 'RECTANGLE']);
const solidMix = (paints, op) => {   // → {c:[r,g,b] 0~255, a} | 'unk' | null(칠 없음)
  if (!Array.isArray(paints)) return null;
  let c = [0, 0, 0], a = 0, any = false;
  for (const f of paints) {
    if (f.visible === false) continue;
    const fa = f.opacity === undefined ? 1 : f.opacity; if (fa <= 0.01) continue;
    if (f.type !== 'SOLID') return 'unk';
    const fc = [f.color.r * 255, f.color.g * 255, f.color.b * 255];
    const na = fa + a * (1 - fa); c = na > 0 ? fc.map((v, j) => (v * fa + c[j] * a * (1 - fa)) / na) : fc; a = na; any = true;
  }
  return any ? { c, a: a * op } : null;
};
const fullStroke = n => { if (!Array.isArray(n.strokes) || !n.strokes.length) return false; if (typeof n.strokeWeight === 'number') return n.strokeWeight > 0; return ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'].every(k => (n[k] || 0) > 0); };
const djb = a => { let h = 5381; for (const t of a) { for (let j = 0; j < t.length; j++) h = (Math.imul(h, 33) + t.charCodeAt(j)) >>> 0; h = (Math.imul(h, 33) + 1) >>> 0; } return h.toString(36); };
const parts = []; const t0 = Date.now(); let i = START;
for (; i < IDS.length; i++) {
  if (Date.now() - t0 > 40000) break;
  const id = IDS[i];
  const node = await figma.getNodeByIdAsync(id);
  if (!node) { parts.push(JSON.stringify([id, 0])); continue; }
  let hidden = false;
  for (let p = node; p && p.type !== 'PAGE' && p.type !== 'DOCUMENT'; p = p.parent) if (p.visible === false) hidden = true;
  const bb = node.absoluteBoundingBox || { x: 0, y: 0 };
  const ox = bb.x, oy = bb.y;
  const X = [], E = [], BX = [], TS = []; let rootBg = null;
  const firstText = n => { if (n.type === 'TEXT') return n.characters; if ('children' in n) for (const c of n.children) { if (c.visible === false) continue; const r = firstText(c); if (r) return r; } return ''; };
  // 화면에 실제로 보이는 글자만: 누적 불투명도 0 · 보이는 채움 없음 · 렌더 범위 없음 · 잘림(clipsContent) 밖 · 설계 메모 레이어는 뺀다
  const isect = (a, c) => !c || (a.x < c.x + c.width && a.x + a.width > c.x && a.y < c.y + c.height && a.y + a.height > c.y);
  const rootToast = /토스트/.test(node.name) || /^(error |success )?(toast|snackbar)/i.test(node.name);   // 프레임 자체가 토스트(이름이 토스트로 시작 · 국문 「토스트」) — 화면 이름에 `→ error toast`가 들어간 경우는 화면
  const walk = (n, names, d, op = 1, clip = null, covers = [], shell = false) => {
    if (d > 0 && !rootToast && TOAST.test(n.name)) return;
    shell = shell || (d > 0 && SHELL.test(n.name));   // GNB · 푸터 · 하단 탭 하위 = 종류 's'(figma-diff.py가 공통 셸 화면 cmn.*에서만 대조)
    if (n.visible === false || (names.length && BD.test(n.name))) return;
    if (d > 0 && MEMO.test(n.name)) return;
    op *= ('opacity' in n ? n.opacity : 1); if (op <= 0.01) return;
    const b = GEO ? n.absoluteBoundingBox : null;
    if (n.type === 'TEXT') {
      if (d === 1 && /^state$/i.test(n.name)) return;   // 프레임 위 상태 제목 라벨(설계 메모 — 예: 주소 검증 프레임 `State`)
      const fillOk = !Array.isArray(n.fills) || n.fills.some(f => f.visible !== false && (f.opacity === undefined || f.opacity > 0.01));
      const rb = n.absoluteRenderBounds;
      const ab = n.absoluteBoundingBox, inRoot = ab && isect(ab, node.absoluteBoundingBox);   // 프레임 아래로 접힌(잘린) 내용은 그대로 둔다
      if (!fillOk || (!rb && inRoot) || (rb && !isect(rb, clip)) || ((rb || ab) && covers.some(c => inside(rb || ab, c)))) return;
      const k = shell ? 's' : kindOf(names);
      if (STYLE) {
        const tb = rb || ab || { x: 0, y: 0, width: 0, height: 0 }, cx = tb.x + tb.width / 2, cy = tb.y + tb.height / 2;
        let cur = [255, 255, 255], known = true, inner = null, sbox = null;
        for (const q of BX) {
          if (cx < q.x || cx > q.x + q.w || cy < q.y || cy > q.y + q.h) continue;
          if (q.f === 'unk') { known = false; inner = q; }
          else if (q.f) { cur = q.f.a >= 0.99 ? q.f.c : over(q.f.c, q.f.a, cur); if (q.f.a >= 0.99) known = true; inner = q; }
          if (q.s) { inner = q; if (q.h <= 80) sbox = { q, col: over(q.s.c, Math.min(1, q.s.a), cur) }; }
        }
        let tf = n.fills; if (tf === figma.mixed) { try { const sg = n.getStyledTextSegments(['fills']).sort((a, b) => (b.end - b.start) - (a.end - a.start)); tf = sg.length ? sg[0].fills : null; } catch (e) { tf = null; } }   // 글자색이 섞이면 가장 긴 구간의 색(앞 상태 점 ● 등 한 글자 색으로 재지 않게)
        const tm = solidMix(tf, op);
        const tc = !tm || tm === 'unk' ? null : (known ? over(tm.c, Math.min(1, tm.a), cur) : (tm.a >= 0.99 ? tm.c : null));
        TS.push(tup([pal(tc), known ? pal(cur) : -1, !inner ? 0 : inner.h <= 32 && inner.w <= 240 ? 1 : inner.h <= 64 ? 2 : 3, sbox ? pal(sbox.col) : -1]));   // 상자 등급 0 없음 · 1 칩·배지(높이 32·폭 240 이하) · 2 컨트롤(높이 64 이하) · 3 영역
      }
      if (!b) { X.push(k ? [n.characters, k] : [n.characters]); return; }
      const [cy, ch] = contentBox(n, b, rb);
      X.push([n.characters, k, R(b.x - ox), R(cy - oy), R(b.width), R(ch)]); return;
    }
    if (STYLE && BOXT.has(n.type) && n.absoluteBoundingBox) {
      const a0 = n.absoluteBoundingBox, a = clip ? (() => { const x = Math.max(a0.x, clip.x), y = Math.max(a0.y, clip.y); return { x, y, width: Math.min(a0.x + a0.width, clip.x + clip.width) - x, height: Math.min(a0.y + a0.height, clip.y + clip.height) - y }; })() : a0;
      const f = solidMix(n.fills, op), st = fullStroke(n) ? solidMix(n.strokes, op) : null;
      const fv = f === 'unk' ? 'unk' : (f && f.a > 0.01 ? f : null), sv = st && st !== 'unk' && st.a > 0.05 ? st : null;
      if (a.width > 0 && a.height > 0 && (fv || sv)) BX.push({ x: a.x, y: a.y, w: a.width, h: a.height, f: fv, s: sv, seq: BX.length });
      if (d === 0) rootBg = fv && fv !== 'unk' ? (fv.a >= 0.99 ? fv.c : over(fv.c, fv.a, [255, 255, 255])) : (fv === 'unk' ? null : [255, 255, 255]);
    }
    if (d > 0 && n.clipsContent && n.absoluteBoundingBox) { const a = n.absoluteBoundingBox; clip = clip ? (() => { const x = Math.max(a.x, clip.x), y = Math.max(a.y, clip.y); return { x, y, width: Math.max(0, Math.min(a.x + a.width, clip.x + clip.width) - x), height: Math.max(0, Math.min(a.y + a.height, clip.y + clip.height) - y) }; })() : a; }
    if (GEO && b && d > 0 && E.length < 400) {
      const k = (n.type === 'INSTANCE' || n.type === 'FRAME') ? own(n.name) : '';
      let kind = k;
      if (!kind && Array.isArray(n.fills) && n.fills.some(f => f.type === 'IMAGE' && f.visible !== false)) kind = 'img';
      if (!kind && (n.type === 'FRAME' || n.type === 'INSTANCE' || n.type === 'COMPONENT') && b.width >= 120 && b.height >= 40 && !(Math.abs(b.width - node.width) < 2 && Math.abs(b.height - node.height) < 2)) {
        const cr = typeof n.cornerRadius === 'number' ? n.cornerRadius : 4;
        const fill = Array.isArray(n.fills) && n.fills.some(f => f.visible !== false && f.type === 'SOLID' && (f.opacity === undefined || f.opacity > 0.05));
        const stroke = Array.isArray(n.strokes) && n.strokes.some(f => f.visible !== false);
        if (cr >= 4 && (fill || stroke)) kind = 'card';
      }
      if (kind) E.push([kind, (kind === 'card' || kind === 'img') ? n.name.slice(0, 30) : firstText(n).slice(0, 40), R(b.x - ox), R(b.y - oy), R(b.width), R(b.height)]);
    }
    // 배경(Backdrop) 위 모달 프레임: 배경보다 먼저 그려진 형제(흐려진 뒤 화면)는 대조하지 않는다 — figma-diff.py 색인 규칙과 같음
    if ('children' in n) { const ks = n.children; let bi = -1; ks.forEach((c, j) => { if (c.visible !== false && BD.test(c.name)) bi = j }); for (let k = bi + 1; k < ks.length; k++) { const later = []; for (let j = k + 1; j < ks.length; j++) if (opaque(ks[j])) later.push(ks[j].absoluteBoundingBox); walk(ks[k], [n.name, ...names].slice(0, 4), d + 1, op, clip, later.length ? covers.concat(later) : covers, shell); } }
  };
  walk(node, [], 0);
  const kids = 'children' in node ? node.children : [];
  // 배경 위 모달 프레임 = 프레임 폭을 덮고 프레임 맨 위에서 시작하는 배경(Backdrop). 히어로 안 장식 scrim(히어로 이미지 위 어둡게)은 모달 배경이 아님
  const isBd = c => c.visible !== false && BD.test(c.name) && (() => { const a = c.absoluteBoundingBox; return !a || (a.width >= node.width - 2 && a.y <= bb.y + 1); })();
  const overlay = kids.some(c => isBd(c) || ('children' in c && c.children.some(isBd)));
  if (STYLE) { const tx = X.map(x => typeof x === 'string' ? x : x[0]), h = djb(tx); parts.push(JSON.stringify(EXP[id] === h ? [id, 3, h, X.length, pal(rootBg), rle(TS)] : [id, 3, h, X.length, pal(rootBg), rle(TS), tx.map(t => (parseInt(djb([t]), 36) % 1296).toString(36).padStart(2, '0')).join('')])); continue; }   // 캐시와 다르면 문구별 2자 해시(순서 맞춤용)
  parts.push(JSON.stringify([id, 1, node.name, R(node.width), R(node.height), hidden ? 1 : 0, overlay ? 1 : 0, X, GEO ? E : 0]));
}
let n = parts.length, z = '';
const pack = k => STYLE ? '{"p":"' + PAL.join(',') + '","u":"' + TUP.join(',') + '","r":[' + parts.slice(0, k).join(',') + ']}' : '[' + parts.slice(0, k).join(',') + ']';   // 색 모드: 팔레트 p · 조합 표 u도 압축 안에
if (STYLE) { while (n > 1 && pack(n).length > 46000) n = Math.max(1, Math.floor(n * 46000 / pack(n).length * 0.97)); return { s: START, n, next: START + n, done: i, total: IDS.length, j: JSON.parse(pack(n)) }; }   // 색 모드: 숫자 위주라 LZ가 오히려 커짐 → 평문 객체 그대로(j)
while (n > 0) { z = LZ(pack(n)); if (z.length <= 46500) break; n = Math.max(1, Math.min(n - 1, Math.floor(n * 46500 / z.length * 0.92))); if (n === 1) { z = LZ(pack(1)); if (z.length > 46500) z = LZ('[' + JSON.stringify([IDS[START], 2]) + ']'); break; } }
return { s: START, n, next: START + n, done: i, total: IDS.length, z };
