# -*- coding: utf-8 -*-
"""Figma 정밀 문구 캐시(ref/figma_text.json) 만들기 — figma-diff.py가 색인(레이어 이름) 대신 실제 문구로 대조하게 한다.

  python -I tools/figma-fetch.py              # REST: 환경 변수 FIGMA_TOKEN 필요. 프로토타입이 참조하는 모든 노드를 받음
  python -I tools/figma-fetch.py --ids        # 노드 id 목록만 출력(Figma MCP use_figma 경로용) → tools/out/figma-ids.json
  python -I tools/figma-fetch.py --merge F    # tools/figma-text-dump.js 결과(압축 줄 모음 또는 JSON)를 캐시에 합침 → figma_text.json(+ figma_geom.json)
  python -I tools/figma-fetch.py --style-ids [노드목록.json]
                                              # 색 덤프 실행본 → tools/out/figma-style-dump.js (STYLE = true, EXP = 노드별 문구 캐시 해시)
                                              #   노드 목록을 안 주면 마지막 전체 대조(tools/out/figma-diff.json)에 쓰인 노드 중 문구 캐시에 있는 것
  python -I tools/figma-fetch.py --merge-style F
                                              # 색 덤프 결과(한 줄에 하나)를 → ref/figma_style.json (figma_text.json · figma_geom.json은 건드리지 않음)

색 캐시 ref/figma_style.json: {"fetched", "nodes": {"<id>": {"fetched", "hash", "stale", "bg", "texts": [[문구, 글자색, 배경색, 상자 등급, 테두리색]]}}}
  상자 등급 = 문구를 감싼 가장 안쪽 칠한 상자: 0 없음 · 1 칩·배지(높이 32·폭 240 이하) · 2 컨트롤(높이 64 이하) · 3 영역
  색 = 흰 바탕 위에 합성한 겉보기 색 '#rrggbb'(null = 이미지·그라데이션 위라 알 수 없음) · 테두리색 null = 높이 80 이하 테두리 상자 없음
  stale = 문구 캐시와 덤프 문구 목록이 다른 노드(문구별 해시로 캐시 문구에 순서를 맞추고, 캐시에 없는 새 문구는 뺌)
캐시 형식: {"fetched": ISO, "source": "rest|use_figma", "nodes": {"<id>": {"name","w","h","hidden","texts":[{"t","kind"}]}}}
토큰은 파일에 저장하지 않는다.
"""
import sys, os, io, json, re, time, pathlib, datetime, urllib.request, urllib.error

sys.stdout.reconfigure(encoding='utf-8')
TOOLS = pathlib.Path(__file__).resolve().parent
ROOT = TOOLS.parent
CACHE = ROOT / 'ref' / 'figma_text.json'
FILE_KEY = 'hsa3bSV9QmFTe2jsf6tzTm'
KIND = [('button', re.compile(r'button|variant=|^cta', re.I)), ('chip', re.compile(r'chip', re.I)),
        ('tab', re.compile(r'\btabs?\b|<tab', re.I)), ('input', re.compile(r'textfield|input|select|toggle|autocomplete|search', re.I))]


_LZK = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def unlz(s):
    """figma-text-dump.js의 LZ(base64) 압축 풀기 (lz-string compressToBase64 형식)"""
    vals = [_LZK.index(ch) for ch in s]
    st = {'pos': 0, 'val': vals[0] if vals else 0, 'idx': 1}

    def rb(n):
        r, p = 0, 1
        for _ in range(n):
            bit = (st['val'] >> (5 - st['pos'])) & 1
            st['pos'] += 1
            if st['pos'] == 6:
                st['pos'] = 0; st['val'] = vals[st['idx']] if st['idx'] < len(vals) else 0; st['idx'] += 1
            if bit: r |= p
            p <<= 1
        return r
    d = {0: 0, 1: 1, 2: 2}; enl, dsz, nb = 4, 4, 3
    nx = rb(2)
    if nx == 2: return ''
    c = chr(rb(8 if nx == 0 else 16)); d[3] = c; w = c; res = [c]
    while True:
        cc = rb(nb)
        if cc in (0, 1):
            d[dsz] = chr(rb(8 if cc == 0 else 16)); cc = dsz; dsz += 1; enl -= 1
        elif cc == 2:
            return ''.join(res)
        if enl == 0: enl = 2 ** nb; nb += 1
        e = d[cc] if cc in d else (w + w[0])
        res.append(e); d[dsz] = w + e[0]; dsz += 1; enl -= 1; w = e
        if enl == 0: enl = 2 ** nb; nb += 1


def kind_of(names):
    for nm in names:
        for k, rx in KIND:
            if rx.search(nm): return k
    return 'text'


def referenced_ids(html=None):
    from playwright.sync_api import sync_playwright
    html = pathlib.Path(html or ROOT / '_latest.html').resolve().as_uri()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.goto(html + '#landing.main/normal'); pg.wait_for_timeout(1000)
        ids = pg.evaluate("() => R.screens.filter(s => !s.doc).flatMap(s => s.states.flatMap(t => { const f = t.figma; "
                          "return !f ? [] : typeof f === 'string' ? [f] : [f.pc, f.mo].filter(Boolean); }))")
        b.close()
    return sorted(set(i for i in ids if re.match(r'^\d+:\d+$', i)))


def load_cache():
    if CACHE.exists():
        return json.load(io.open(CACHE, encoding='utf-8'))
    return {'nodes': {}}


def save_cache(c, source):
    c['fetched'] = datetime.datetime.now().isoformat(timespec='minutes'); c['source'] = source
    json.dump(c, io.open(CACHE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(CACHE, len(c['nodes']), 'nodes')


def from_rest(doc):
    texts = []

    def walk(n, names):
        if n.get('visible') is False: return
        if re.search(r'^(backdrop|scrim|dim|dimmed|overlay)\b|/ scrim$|\bbackdrop$|· 배경$|^딤(\s|$)', n.get('name', ''), re.I) and names: return
        if n.get('type') == 'TEXT':
            texts.append({'t': n.get('characters', ''), 'kind': kind_of(names)}); return
        for c in n.get('children', []): walk(c, ([n.get('name', '')] + names)[:4])
    walk(doc, [])
    bb = doc.get('absoluteBoundingBox') or {}
    bd = re.compile(r'^(backdrop|scrim|dim|dimmed|overlay)\b|/ scrim$|\bbackdrop$|· 배경$|^딤(\s|$)', re.I)
    kids = doc.get('children', [])
    def is_bd(c):   # 프레임 폭을 덮고 프레임 맨 위에서 시작하는 배경만 모달 배경(히어로 안 장식 scrim 제외) — figma-text-dump.js와 같음
        a = c.get('absoluteBoundingBox') or {}
        return c.get('visible') is not False and bool(bd.search(c.get('name', ''))) and (not a or (a.get('width', 0) >= bb.get('width', 0) - 2 and a.get('y', 0) <= bb.get('y', 0) + 1))
    overlay = any(is_bd(c) for c in kids) or any(is_bd(g) for c in kids for g in c.get('children', []))
    return {'name': doc.get('name', ''), 'w': bb.get('width', 0), 'h': bb.get('height', 0), 'hidden': doc.get('visible') is False,
            'overlay': overlay, 'texts': texts}


def fetch_rest(ids):
    tok = os.environ.get('FIGMA_TOKEN')
    if not tok:
        sys.exit('FIGMA_TOKEN 환경 변수가 없습니다. (PowerShell: $env:FIGMA_TOKEN="..." / bash: export FIGMA_TOKEN=...)')
    c = load_cache()
    for i in range(0, len(ids), 20):
        part = ids[i:i + 20]
        url = f'https://api.figma.com/v1/files/{FILE_KEY}/nodes?ids=' + ','.join(part)
        for attempt in range(5):
            try:
                req = urllib.request.Request(url, headers={'X-Figma-Token': tok})
                data = json.load(urllib.request.urlopen(req, timeout=120))
                break
            except urllib.error.HTTPError as e:
                if e.code == 429: time.sleep(30 * (attempt + 1)); continue
                raise
        for nid, v in (data.get('nodes') or {}).items():
            if v and v.get('document'):
                c['nodes'][nid] = from_rest(v['document'])
        print(f'{min(i + 20, len(ids))}/{len(ids)}')
    save_cache(c, 'rest')


STYLE_CACHE = ROOT / 'ref' / 'figma_style.json'


def text_hash(texts):
    """figma-text-dump.js의 djb()와 같은 해시 — 문구 목록(UTF-16 단위) → 36진수"""
    h = 5381
    for t in texts:
        b = t.encode('utf-16-le', 'surrogatepass')
        for j in range(0, len(b), 2):
            h = (h * 33 + (b[j] | (b[j + 1] << 8))) & 0xFFFFFFFF
        h = (h * 33 + 1) & 0xFFFFFFFF
    d, out = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36); out = d[r] + out
        if not h: return out


def style_script(ids):
    """색 덤프 실행본: 주석·들여쓰기를 뺀 figma-text-dump.js + STYLE = true + EXP(노드별 문구 캐시 해시)"""
    c = load_cache()['nodes']
    exp = {i: (text_hash([x['t'] for x in c[i]['texts']]) if i in c else '') for i in ids}
    src = io.open(TOOLS / 'figma-text-dump.js', encoding='utf-8').read()
    lines = [l.strip() for l in src.splitlines()]
    src = '\n'.join(l for l in lines if l and not l.startswith('//'))
    head = 'const IDS = [/* "28960:126884", ... */]; const GEO = false; const STYLE = false; const START = 0;'
    assert head in src
    src = src.replace(head, 'const EXP = ' + json.dumps(exp, separators=(',', ':')) + '; const IDS = Object.keys(EXP); const GEO = false; const STYLE = true; const START = 0;')
    src = re.sub(r'^const EXP = \{/\*.*?\*/\};$', '', src, flags=re.M)
    return src


def merge_style(path):
    import difflib
    raw = io.open(path, encoding='utf-8').read().strip()
    c = load_cache()['nodes']
    sc = json.load(io.open(STYLE_CACHE, encoding='utf-8')) if STYLE_CACHE.exists() else {'nodes': {}}
    now = datetime.datetime.now().isoformat(timespec='minutes')
    th = lambda t: _b36(int(text_hash([t]), 36) % 1296).rjust(2, '0')
    n = stale = miss = lost = 0
    for ln in raw.splitlines():
        ln = ln.strip()
        if not ln.startswith('{'): continue
        d = json.loads(ln)
        pk = (d['j'] if isinstance(d['j'], dict) else json.loads(d['j'])) if 'j' in d else json.loads(unlz(d['z']).encode('utf-16-le', 'surrogatepass').decode('utf-16-le'))
        if isinstance(pk, list): continue   # 한 노드도 못 담은 경우([id, 2])
        P = pk['p'].split(',') if pk['p'] else []
        U = [[int(v) for v in u.split('.')] for u in pk['u'].split(',')] if pk['u'] else []
        col = lambda i: ('#' + P[i]) if i >= 0 else None
        for r in pk['r']:
            if r[1] != 3 or r[0] not in c: miss += 1; continue
            nid, _, h, cnt, bg = r[:5]
            TS = [int(a) for v in r[5].split('.') for a, m in [(v.split('*') + ['1'])[:2]] for _ in range(int(m))] if r[5] else []   # 번호*개수 = 연속 반복
            cached = [x['t'] for x in c[nid]['texts']]
            if len(r) > 6:   # 문구 캐시와 다름 → 문구별 2자 해시로 캐시 문구에 순서 맞춤(캐시에 없는 새 문구는 문구를 몰라 뺌)
                hs = [r[6][j:j + 2] for j in range(0, len(r[6]), 2)]
                ch = [th(t) for t in cached]
                tx = [None] * cnt
                for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, hs, ch, autojunk=False).get_opcodes():
                    if tag == 'equal':
                        for k in range(i2 - i1): tx[i1 + k] = cached[j1 + k]
                lost += tx.count(None)
            else:
                tx = cached
            if len(tx) != cnt or len(TS) != cnt: miss += 1; continue
            rows = []
            for t, k in zip(tx, TS):
                if t is None: continue
                tc, bc, cls, sc_ = U[k]
                rows.append([t, col(tc), col(bc), cls, col(sc_)])
            sc['nodes'][nid] = {'fetched': now, 'hash': h, 'stale': len(r) > 6, 'bg': col(bg), 'texts': rows}
            n += 1; stale += len(r) > 6
    sc['fetched'] = now
    json.dump(sc, io.open(STYLE_CACHE, 'w', encoding='utf-8'), ensure_ascii=False)
    print('색 캐시 합침', n, '· 문구 캐시와 달라 순서 맞춤', stale, '(새 문구라 뺀 것', lost, ') · 못 읽음', miss, '→', STYLE_CACHE, len(sc['nodes']), 'nodes')


def _b36(h):
    d, out = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36); out = d[r] + out
        if not h: return out

if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--style-ids':
        if len(a) > 1:
            ids = json.load(io.open(a[1], encoding='utf-8'))
        else:
            tc = load_cache()['nodes']
            res = json.load(io.open(TOOLS / 'out' / 'figma-diff.json', encoding='utf-8'))['results']
            ids = list(dict.fromkeys(r['node'] for r in res if r['node'] in tc))
        (TOOLS / 'out').mkdir(exist_ok=True)
        js = style_script(ids)
        io.open(TOOLS / 'out' / 'figma-style-dump.js', 'w', encoding='utf-8').write(js)
        print(len(ids), '노드 ·', len(js), '자 →', TOOLS / 'out' / 'figma-style-dump.js', '(use_figma로 실행, 끝나지 않으면 START = next로 다시)')
    elif a and a[0] == '--merge-style':
        merge_style(a[1])
    elif a and a[0] == '--ids':
        ids = referenced_ids()
        (TOOLS / 'out').mkdir(exist_ok=True)
        json.dump(ids, io.open(TOOLS / 'out' / 'figma-ids.json', 'w', encoding='utf-8'))
        print(len(ids), '개 →', TOOLS / 'out' / 'figma-ids.json')
    elif a and a[0] == '--merge':
        raw = io.open(a[1], encoding='utf-8').read().strip()
        c = load_cache(); n = 0
        if raw.startswith('{"s"') or '\n{"s"' in raw:
            # figma-text-dump.js 압축 결과(한 줄에 하나) → 문구 캐시 + 좌표 캐시
            gpath = ROOT / 'ref' / 'figma_geom.json'
            geom = json.load(io.open(gpath, encoding='utf-8')) if gpath.exists() else {'nodes': {}}
            kmap = {'b': 'button', 'c': 'chip', 't': 'tab', 'i': 'input', 's': 'shell', '': 'text'}   # s = GNB·푸터·하단 탭 하위(공통 셸)
            for ln in raw.splitlines():
                ln = ln.strip()
                if not ln.startswith('{'): continue
                d = json.loads(ln)
                recs = json.loads(unlz(d['z']).encode('utf-16-le', 'surrogatepass').decode('utf-16-le'))
                for r in recs:
                    if r[0] == '__shell' or r[1] != 1: continue
                    nid, _, name, w, h, hid, ov, X, E = r
                    texts, gt = [], []
                    for x in X:
                        t, k, rect = (x, '', None) if isinstance(x, str) else (x[0], x[1] if len(x) > 1 else '', x[2:6] if len(x) >= 6 else None)
                        texts.append({'t': t, 'kind': kmap.get(k, 'text')})
                        if rect: gt.append([t, kmap.get(k, 'text')] + rect)
                    c['nodes'][nid] = {'name': name, 'w': w, 'h': h, 'hidden': bool(hid), 'overlay': bool(ov), 'texts': texts}; n += 1
                    if isinstance(E, list): geom['nodes'][nid] = {'name': name, 'w': w, 'h': h, 'texts': gt, 'els': E}
            geom['fetched'] = datetime.datetime.now().isoformat(timespec='minutes')
            json.dump(geom, io.open(gpath, 'w', encoding='utf-8'), ensure_ascii=False)
        else:
            src = json.loads(raw)
            if isinstance(src, str): src = json.loads(src)
            for nid, v in src.get('nodes', {}).items():
                if v and not v.get('missing'): c['nodes'][nid] = v; n += 1
        print('합침', n)
        save_cache(c, 'use_figma')
    else:
        fetch_rest(referenced_ids())
