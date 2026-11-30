# -*- coding: utf-8 -*-
"""프로토타입 ↔ Figma 자동 대조

모든 화면 × 상태 × (PC·모바일)을 실제 브라우저(Playwright)로 렌더해 보이는 문구(텍스트·버튼·칩·탭·입력)를 뽑고,
그 상태의 `figma.pc` / `figma.mo` 노드 하위의 보이는 텍스트와 비교한다.

  python -I tools/figma-diff.py [화면id 접두사] [--html PATH] [--top N] [--no-shots] [--no-report]

Figma 쪽 문구 출처(우선순위)
  1. 정밀  ref/figma_text.json      — Figma 실제 문구(characters, 인스턴스 내부 포함). tools/figma-fetch.py(REST) 또는
                                      tools/figma-text-dump.js(Figma MCP use_figma)로 만든다.
  2. 색인  ref/figma_pages/*.xml    — get_metadata 원문. 텍스트 레이어 「이름」을 문구로 본다(자동 이름 = 문구).
                                      인스턴스 내부(버튼·칩 라벨 등)는 색인에 없어 「확인 불가」로 센다.
  3. 보정  05.리포트/Figma수정결과_*.md — 색인 이후 우리가 고친 것: `A` → `B` 문구 교체 · 「숨김」 · 색인에 없는 새 프레임.
보이는 것만 Figma 덤프(tools/figma-text-dump.js)가 불투명도 0 · 채움 없음 · 잘림 · 위 레이어에 완전히 가려진 글자와 설계 메모 레이어를 빼고,
         고정 높이 글상자는 실제 글줄 범위(줄 수 × 줄 높이, 세로 정렬 반영)를 좌표로 남긴다 — 측정 방식 차이는 예외가 아니라 여기서 걸러진다.
         색인(레이어 이름) 출처는 MEMO_NAME으로 설계 메모만 뺀다(불투명도·가림은 색인으로 알 수 없어 정밀 덤프가 필요).
예외     tools/figma-diff-exceptions.json — 결정 기록·정책 REQ로 의도적으로 다르게 한 것만(근거 위치 필수). 결과에서 빼고 따로 센다.
결과     05.리포트/프로토타입_Figma_자동대조.md · _img/ · tools/out/figma-diff.json(전체) · figma-diff.<접두사>.json(접두사 실행)
색       ref/figma_style.json(tools/figma-text-dump.js STYLE 모드 → figma-fetch.py --merge-style)이 있으면 같은 문구끼리 짝지어
         글자색 · 바로 뒤 배경색 · 칩·버튼 테두리색(흰 바탕 위 합성한 겉보기 색, 불투명도 반영)을 ΔE2000으로 비교 → 「색 다름」.
         결과 05.리포트/프로토타입_Figma_색상대조.md(전체 실행 · --no-color-report로 끔). Figma 다크 프레임은 프로토타입에 다크 모드가 없어 건너뜀
부분 프레임  Figma 화면 프레임이 푸터까지 그리지 않았으면 프레임 높이(+40px) 아래 프로토타입 문구는 「추가」로 세지 않는다(frame_cut)
"""
import sys, os, re, io, json, glob, html, unicodedata, difflib, pathlib, datetime, collections, argparse

sys.stdout.reconfigure(encoding='utf-8')
TOOLS = pathlib.Path(__file__).resolve().parent
ROOT = TOOLS.parent                       # _프로토타입_전체
PROJ = ROOT.parent                        # DEX
REPORTS = PROJ / '05.리포트'
OUT_MD = REPORTS / '프로토타입_Figma_자동대조.md'
IMG_DIR_NAME = '프로토타입_Figma_자동대조_img'
FIG_URL = 'https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id='

ap = argparse.ArgumentParser()
ap.add_argument('prefix', nargs='?', default='')
ap.add_argument('--html', default=str(ROOT / '_latest.html'))
ap.add_argument('--text-cache', default=str(ROOT / 'ref' / 'figma_text.json'))
ap.add_argument('--top', type=int, default=20)
ap.add_argument('--no-shots', action='store_true')
ap.add_argument('--no-report', action='store_true')
ap.add_argument('--geom-cache', default=str(ROOT / 'ref' / 'figma_geom.json'))
ap.add_argument('--no-geom', action='store_true')
ap.add_argument('--geom-tol', type=float, default=2.0)
ap.add_argument('--style-cache', default=str(ROOT / 'ref' / 'figma_style.json'))
ap.add_argument('--no-color', action='store_true')
ap.add_argument('--color-tol', type=float, default=5.0)   # ΔE2000 — 이보다 크면 「색 다름」
ap.add_argument('--no-color-report', action='store_true')
ap.add_argument('--out-json', default='')   # 기계용 결과를 다른 곳에(점검용 실행이 공유 결과 파일을 덮어쓰지 않게)
ARGS = ap.parse_args()
# 기계용 결과: 전체 실행 = tools/out/figma-diff.json · 접두사 실행 = tools/out/figma-diff.<접두사>.json(담당별 동시 실행이 서로 덮어쓰지 않게)
OUT_JSON = pathlib.Path(ARGS.out_json) if ARGS.out_json else TOOLS / 'out' / ('figma-diff.json' if not ARGS.prefix else 'figma-diff.' + re.sub(r'[^\w.-]+', '_', ARGS.prefix).strip('.') + '.json')

# ───────────────────────── 공통: 정규화 · 데이터성 판정 ─────────────────────────
def norm(t):
    t = unicodedata.normalize('NFKC', html.unescape(t or ''))
    t = re.sub(r'[  \r\n\t ]+', ' ', t)
    t = t.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('…', '...').replace('–', '-').replace('—', '-')
    return re.sub(r'\s+', ' ', t).strip()

def key(t):
    k = norm(t).lower()
    k = k.strip('"\' ')
    return re.sub(r'[\s.!?:;,]+$', '', k)

BRANDS = set()
for f in (ROOT / 'assets').glob('*'):
    m = re.match(r'(?:calc|logo|dex|hub|ex)-([a-z0-9]+)\.', f.name)
    if m: BRANDS.add(m.group(1))
BRANDS |= {'lighter', 'apex', 'edgex', 'aster', 'binance', 'bybit', 'okx', 'bitget', 'kucoin', 'mexc', 'gate', 'gate.io', 'htx',
           'bingx', 'bitmart', 'bitmex', 'blofin', 'biofin', 'bitunix', 'woo x pro', 'woox', 'woo x', 'coinex', 'lbank', 'phemex',
           'deepcoin', 'toobit', 'weex', 'tethermax', 'tether max', 'hyperliquid', 'orderly', 'zoomex', 'xt.com', 'bitfinex'}
UNIT_RE = re.compile(r'\b(usdt|usd|usdc|utc|kst|am|pm|d|h|m|s|k|b|x|st|nd|rd|th|lv|vs|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|'
                     r'mon|tue|wed|thu|fri|sat|sun|members?|days?|hrs?|mins?|sec|tp|pts?|vip|uid|id|of)\b', re.I)

BR_RE = None
MONTH_RE = re.compile(r'\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\b')

def akey(t):
    """대조 키: 표본 값(숫자·주소·거래소 이름)을 자리표시로 바꿔 「October Bitget」 = 「October EdgeX」로 본다"""
    global BR_RE
    if BR_RE is None:
        BR_RE = re.compile(r'(?<![a-z0-9])(' + '|'.join(re.escape(b) for b in sorted(BRANDS, key=len, reverse=True)) + r')(?![a-z0-9])')
    k = key(t)
    k = re.sub(r'\*+\s*(?=\d+\b)', '', k)          # 마스킹(******7462)
    k = re.sub(r'0x[0-9a-f.…]+|\*{2,}[.…]*[0-9a-f]*', '@', k)   # 주소 · 마스킹 주소(********...51e9)
    k = re.sub(r'\d[\d,.]*', '#', k)
    k = MONTH_RE.sub('§', k)
    k = BR_RE.sub('%', k)
    return re.sub(r'\s+', ' ', k).strip()

def is_data(t):
    """숫자·금액·날짜·주소·마스킹 ID·거래소 이름처럼 표본 값이라 문구 대조 대상이 아닌 것"""
    n = norm(t)
    if not n: return True
    if n.lower() in BRANDS: return True
    if re.match(r'^[\w.-]+\.(mp4|mov|png|jpe?g|gif|pdf|webm)$', n, re.I): return True   # 파일 이름 표본
    s = re.sub(r'0x[0-9a-fA-F.…]+', ' ', n)
    s = re.sub(r'\b[0-9a-fA-F]{8,}\b', ' ', s)
    s = UNIT_RE.sub(' ', s)
    return len(re.findall(r'[A-Za-z가-힣]', s)) < 2

def hangul_ratio(texts):
    a = sum(len(re.findall(r'[가-힣]', t)) for t in texts)
    b = sum(len(re.findall(r'[A-Za-z]', t)) for t in texts)
    return a / (a + b) if a + b else 0

# ───────────────────────── Figma 색인(XML) ─────────────────────────
TAG = re.compile(r'^\s*<(/?)([a-z][a-z-]*)((?:\s+[a-zA-Z_:-]+="[^"]*")*)\s*(/?)>')
ATTR = re.compile(r'([a-zA-Z_:-]+)="([^"]*)"')

class N:
    __slots__ = ('tag', 'id', 'name', 'hidden', 'w', 'h', 'kids', 'parent', 'page')

NODES = {}
for f in sorted(glob.glob(str(ROOT / 'ref' / 'figma_pages' / '*.xml'))):
    page = os.path.basename(f)[:-4].replace('-', ':')
    st = []
    with io.open(f, encoding='utf-8') as fh:
        for line in fh:
            m = TAG.match(line)
            if not m: continue
            if m.group(1):
                if st: st.pop()
                continue
            a = dict(ATTR.findall(m.group(3)))
            n = N(); n.tag = m.group(2); n.id = a.get('id', ''); n.name = norm(a.get('name', ''))
            n.hidden = a.get('hidden') == 'true'
            try: n.w = float(a.get('width') or 0); n.h = float(a.get('height') or 0)
            except ValueError: n.w = n.h = 0.0
            n.kids = []; n.parent = st[-1] if st else None; n.page = page
            if n.parent: n.parent.kids.append(n)
            if n.id: NODES[n.id] = n
            if not m.group(4): st.append(n)
INDEX_DATE = datetime.datetime.fromtimestamp(max(os.path.getmtime(p) for p in glob.glob(str(ROOT / 'ref' / 'figma_pages' / '*.xml')))).strftime('%Y-%m-%d')

def ancestors(n):
    while n is not None:
        yield n; n = n.parent

def is_hidden(n):
    return any(x.hidden or x.id in HIDE for x in ancestors(n))

CAMEL = re.compile(r'^[a-z]+(?:[A-Z][a-z0-9]*)+$')   # labelAfter 같은 변수형 레이어 이름
GENERIC_TEXT = re.compile(r'^(button|label|text|typography|title|subtitle|value|heading|caption|body ?\d*|helper ?text|placeholder|description|'
                          r'content|tooltip|badge|chip|tab|link|name|date|amount|number|input|overline|header|subheader|h[1-6]|footer note|'
                          r'notes?|breadcrumbs?|state|제목|수정 내용·근거|설명|내용|라벨|본문|버튼|문구|메모|lorem ipsum.*|text ?\d+|title ?\d+)$', re.I)
ROLE_NAME = re.compile(r'\((?:[A-Z]{1,4}-?\d+[a-z]?|[A-Z]{1,3}\d*-\d+)\)$|^(headline|lede|eyebrow|kicker|subhead|cta|body copy)\b', re.I)
ANNOT_RE = re.compile(r'^\w+_[A-Z]{1,4}-\d+|\bnote\s*\(|\(\w+ \d{4}-\d{2}-\d{2}\)')   # 설계 메모 레이어(content_CT-23_* · tier note (John 2026-10-14))
# 설계 메모 프레임·글자(화면 문구 아님) — 이 이름의 하위는 통째로 뺀다. tools/figma-text-dump.js의 MEMO와 같은 규칙(정밀 캐시는 덤프 때 이미 빠짐)
MEMO_NAME = re.compile(r'SCREEN-LABEL|^API[- ]?\d|· 입력$|^(상태|판정) · |^(진입|금액 기준|행 기준|수정 내용·근거)$|개발 메모|정책 변경 메모|설계 메모|인계 메모|^A = [\d.]+\s+·\s+B = ', re.I)
ICONISH = re.compile(r'icon|avatar|logo|mark|filled|rounded|outlined$|^ic[-_ ]|^kr$|^(top|right|bottom|left|center)$|status bar|url bar|'
                     r'home indicator|backdrop|divider|scrollbar|slidermark|_elements|step icon|^#|arrow|chevron|badge|checkbox|radio|switch|'
                     r'호버|애니메이션|합체|^dark=|^image|vector|ellipse|^line', re.I)
SHELL_NAME = re.compile(r'webprelogin|gnb|navigation|footer|^header$|^top ?nav|bottom ?nav|tab ?bar|^frame 8100$|bottomnavigation', re.I)
K_BUTTON = re.compile(r'button|variant=|join button|^cta', re.I)
K_CHIP = re.compile(r'chip', re.I)
K_TAB = re.compile(r'\btabs?\b|<tab', re.I)
K_INPUT = re.compile(r'textfield|input|select|toggle|autocomplete|search', re.I)

def kind_of_names(names):
    for nm in names:
        if K_BUTTON.search(nm): return 'button'
        if K_CHIP.search(nm): return 'chip'
        if K_TAB.search(nm): return 'tab'
        if K_INPUT.search(nm): return 'input'
    return 'text'

def opaque_kind(name):
    if ICONISH.search(name): return None
    if SHELL_NAME.search(name): return 'shell'
    if K_BUTTON.search(name): return 'button'
    if K_CHIP.search(name): return 'chip'
    if K_TAB.search(name): return 'tab'
    if K_INPUT.search(name) or re.search(r'pagination|alert|dialog', name, re.I): return 'input' if K_INPUT.search(name) else 'content'
    return 'content'

# ───────────────────────── 보정: Figma수정결과 문서 ─────────────────────────
HIDE, REPL_SCOPED, REPL_GLOBAL, NEW_FRAMES, FIG_IMG = set(), [], [], {}, {}
ID_RE = re.compile(r'node-id=(\d+)-(\d+)|(?<![\d:;I])(\d{3,6}):(\d{2,7})(?![\d:])')
IMG_TOKEN = re.compile(r'`([\w.-]*?_(?:before|after|new))`|Figma수정결과_img/([\w.-]+\.(?:jpg|png))')

def row_ids(s):
    return [(m.group(1) + ':' + m.group(2)) if m.group(1) else (m.group(3) + ':' + m.group(4)) for m in ID_RE.finditer(s)]

FIX_DOCS = sorted(REPORTS.glob('Figma수정결과_*.md'))
for doc in FIX_DOCS:
    for line in io.open(doc, encoding='utf-8'):
        if not line.startswith('|') or line.startswith('|---'): continue
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        ids_all = row_ids(line)
        # 숨김: 같은 칸에서 노드 id 뒤(다음 id 전까지)에 「숨김」, 또는 「숨김」으로 시작하는 칸 → 앞 칸들의 id
        for ci, c in enumerate(cells):
            ms = list(ID_RE.finditer(c))
            for j, m in enumerate(ms):
                seg = c[m.end(): ms[j + 1].start() if j + 1 < len(ms) else len(c)]
                if '숨김' in seg and not re.search(r'해제|→ 표시|복제', seg.split('숨김')[0] + seg):   # 「A 복제(… 숨김)」은 복제본 안의 숨김
                    HIDE.add(row_ids(m.group(0))[0])
            if re.match(r'^\(?숨김\)?$', c) and ci > 0:   # 칸 전체가 「숨김」일 때만 앞 칸의 노드를 숨김
                for x in row_ids(' | '.join(cells[:ci])): HIDE.add(x)
        # 문구 교체 `A` → `B`
        pairs = re.findall(r'`([^`]+)`\s*→\s*`([^`]+)`', line)
        tgt = [i for i in ids_all if i in NODES]
        for a, b in pairs:
            if len(key(a)) < 3: continue
            (REPL_SCOPED.append((tgt, key(a), b)) if tgt else REPL_GLOBAL.append((key(a), b)))
        # 색인에 없는 새 프레임 → 그 행의 바뀐 문구(→ 오른쪽 · 일반 백틱)
        new_ids = [i for i in ids_all if i not in NODES]
        if new_ids:
            srcs = {key(a) for a, _ in pairs}
            texts = [t for t in re.findall(r'`([^`]+)`', line)
                     if key(t) not in srcs and not re.match(r'^[\w.-]*_(before|after|new)$|^_?after$|^r\d_', t) and not re.match(r'^[\d:· ]+$', t)
                     and not re.search(r'[=<>{}]| / |^(…|\.\.\.)', t) and not GENERIC_TEXT.match(norm(t)) and not re.match(r'^(default|done|active|disabled|enabled|hover|focused)$', t, re.I)]
            for i in new_ids:
                NEW_FRAMES.setdefault(i, {'texts': [], 'doc': doc.name})['texts'] += texts
        # Figma 캡처(전/후)
        imgs, base = [], None
        for m in IMG_TOKEN.finditer(line):
            tok = m.group(1) or m.group(2)
            nm = re.sub(r'\.(jpg|png)$', '', tok)
            if nm in ('_after', '_new') and base: nm = base + nm
            elif nm.startswith('_'): continue
            base = re.sub(r'_(before|after|new)$', '', nm)
            if re.search(r'_(after|new)$', nm):
                for ext in ('.jpg', '.png'):
                    if (REPORTS / 'Figma수정결과_img' / (nm + ext)).exists(): imgs.append('Figma수정결과_img/' + nm + ext); break
        if imgs:
            for i in ids_all: FIG_IMG.setdefault(i, imgs[0])
CATALOG = {}
for p in (REPORTS / '기존디자인_카탈로그' / 'img').glob('*.jpg'):
    m = re.match(r'([\d-]+)__([\d-]+)\.jpg$', p.name)
    if m: CATALOG[m.group(2).replace('-', ':')] = '기존디자인_카탈로그/img/' + p.name

def apply_repl2(chain_ids, text):
    k = key(text)
    for tgt, a, b in REPL_SCOPED + [(None, a, b) for a, b in REPL_GLOBAL]:
        if tgt is not None and not any(t in chain_ids for t in tgt): continue
        if k == a: return b, True
        if tgt is not None and len(a) >= 8 and a in k:
            return re.sub(re.escape(a), b, k, flags=re.I), True
    return text, False

# ───────────────────────── Figma 정밀 문구 캐시 ─────────────────────────
PRECISE, PRECISE_META = {}, {}
if os.path.exists(ARGS.text_cache):
    try:
        PRECISE_META = json.load(io.open(ARGS.text_cache, encoding='utf-8'))
        PRECISE = PRECISE_META.get('nodes', {})
    except Exception as e:
        print('정밀 문구 캐시를 읽지 못함:', e)

BACKDROP = re.compile(r'^(backdrop|scrim|dim|dimmed|overlay)\b|/ scrim$|\bbackdrop$|· 배경$|^딤(\s|$)', re.I)
# 정밀 문구 중 화면 문구가 아닌 것: 여백 표시 컴포넌트(Top·Left…·세로 글자), 모바일 브라우저 주소창, 컴포넌트 기본 글자(Chip·Tab·Label)
PRECISE_NOISE = re.compile(r'^(top|bottom|left|right|center|chip|tab|label|button|text|title|value|placeholder)$|^https?://(www\.)?tethermax\.io/?$|^(\S\n)+\S$', re.I)

def precise_texts(d, keep_shell=False):
    out, gen = [], 0
    for x in d.get('texts', []):
        if x.get('hidden'): continue
        if x.get('kind') == 'shell' and not keep_shell: gen += 1; continue   # GNB·푸터·하단 탭 — 공통 셸 화면(cmn.*)에서만 대조
        if PRECISE_NOISE.match((x['t'] or '').strip()): gen += 1; continue
        out.append({'t': x['t'], 'kind': x.get('kind', 'text')})
    return out, gen

def figma_side(node_id, scope_re=None, keep_shell=False):
    """→ dict(src, texts[{t,kind}], opaque Counter, generic n, hidden bool, w, h, name, found, overlay)
    scope_re: 이 이름에 맞는 하위 트리만 본다(예: 헤더 상태인데 근거가 전체 페이지 프레임일 때)"""
    if node_id in PRECISE:
        d = PRECISE[node_id]
        tx, gen = precise_texts(d, keep_shell)
        return {'src': '정밀', 'texts': tx,
                'opaque': collections.Counter(), 'generic': gen, 'hidden': bool(d.get('hidden')), 'w': d.get('w', 0), 'h': d.get('h', 0),
                'name': d.get('name', ''), 'found': True, 'replaced': 0, 'overlay': bool(d.get('overlay'))}
    n = NODES.get(node_id)
    if n is None:
        nf = NEW_FRAMES.get(node_id)
        if nf:
            return {'src': '보정', 'texts': [{'t': t, 'kind': 'text'} for t in dict.fromkeys(nf['texts'])], 'opaque': collections.Counter(),
                    'generic': 0, 'hidden': False, 'w': 0, 'h': 0, 'name': f"색인 이후 새 프레임({nf['doc']})", 'found': True, 'replaced': 0, 'overlay': False}
        return {'src': '없음', 'texts': [], 'opaque': collections.Counter(), 'generic': 0, 'hidden': False, 'w': 0, 'h': 0, 'name': '', 'found': False, 'replaced': 0, 'overlay': False}
    texts, opaque, generic, replaced = [], collections.Counter(), 0, 0
    def walk(x, chain, names):
        nonlocal generic, replaced
        if x.hidden or x.id in HIDE: return
        if x is not n and MEMO_NAME.search(x.name): generic += 1; return   # 설계 메모(프레임·글자)
        if x.tag == 'text':
            if GENERIC_TEXT.match(x.name) or CAMEL.match(x.name) or ROLE_NAME.search(x.name) or ANNOT_RE.search(x.name) or key(x.name) in FIG_ANNOT: generic += 1; return
            t, ch = apply_repl2(chain, x.name)
            replaced += ch
            texts.append({'t': t, 'kind': kind_of_names(names), 'id': x.id, 'trunc': (not ch) and len(x.name) == 40}); return
        if BACKDROP.search(x.name): return   # 모달 뒤 배경(흐린 화면) — 대조 대상은 모달
        if x.tag == 'instance' and not x.kids:
            k = opaque_kind(x.name)
            if k: opaque[k] += 1
            return
        if SHELL_NAME.search(x.name) and x is not n: return
        for c in x.kids: walk(c, chain | {x.id}, [x.name] + names[:3])
    chain0 = {a.id for a in ancestors(n)}
    roots = [n]
    if scope_re is not None:
        roots = []
        def find(x, d=0):
            if d > 8: return
            if scope_re.search(x.name): roots.append(x); return
            for c in x.kids: find(c, d + 1)
        find(n)
        if not roots: opaque['content'] += 1
    # 배경 위 모달 프레임: 배경(Backdrop) 위에 그려진 형제(목록에서 배경 뒤쪽)만 본다
    if scope_re is None:
        for lvl in [n] + [c for c in n.kids if c.kids]:
            bi = next((i for i, c in enumerate(lvl.kids) if BACKDROP.search(c.name)), None)
            if bi is not None and bi + 1 < len(lvl.kids):
                roots = list(lvl.kids[bi + 1:])
                break
    for r in roots:
        if r.tag == 'text': walk(r, chain0, [r.name]); continue
        if not r.kids: opaque['content'] += 1   # 색인이 이 프레임 안을 담지 않음(인스턴스 · 깊이 제한된 심볼)
        for c in r.kids: walk(c, chain0 | {r.id}, [r.name])
    overlay = any(BACKDROP.search(c.name) for c in n.kids) or any(BACKDROP.search(g.name) for c in n.kids for g in c.kids)
    return {'src': '색인', 'texts': texts, 'opaque': opaque, 'generic': generic, 'hidden': is_hidden(n), 'w': n.w, 'h': n.h,
            'name': n.name, 'found': True, 'replaced': replaced, 'overlay': overlay}

def screen_sized(w, h, vp):
    return (w >= 1000 and h >= 560) if vp == 'pc' else (330 <= w <= 460 and h >= 560)

def figma_image(node_id):
    n = NODES.get(node_id)
    if node_id in FIG_IMG: return FIG_IMG[node_id], 'Figma 수정 후 캡처'
    if n is not None:
        for a in list(ancestors(n))[1:]:
            if a.id in FIG_IMG and a.tag != 'section': return FIG_IMG[a.id], 'Figma 수정 후 캡처(상위 프레임)'
        sub = []
        def walk(x, d=0):
            if d > 6 or sub: return
            if x.id in FIG_IMG: sub.append(FIG_IMG[x.id]); return
            for c in x.kids: walk(c, d + 1)
        walk(n)
        if sub: return sub[0], 'Figma 수정 후 캡처(일부 영역)'
        for a in ancestors(n):
            if a.id in CATALOG: return CATALOG[a.id], '기존 디자인 카탈로그(섹션 전체)'
    return None, None

# ───────────────────────── 예외 ─────────────────────────
EXC_PATH = TOOLS / 'figma-diff-exceptions.json'
EXC = json.load(io.open(EXC_PATH, encoding='utf-8')) if EXC_PATH.exists() else {'rules': []}
for t in EXC.get('brands', []): BRANDS.add(t.lower())
FIG_ANNOT = {key(x['name']) for x in EXC.get('figmaAnnotations', [])}

def excluded(rule, sid, st, vp):
    """규칙의 except 목록(`화면:상태` 또는 `화면:상태@pc|mo`) — 범위 안이지만 근거가 사라진 상태(예: 새 Figma 프레임으로 바뀐 상태)는 뺀다"""
    ex = rule.get('except') or []
    return f'{sid}:{st}' in ex or f'{sid}:{st}@{vp}' in ex

def rule_hits(rule, sid, st, vp, typ, ftxt, ptxt):
    sc = rule.get('scope', '*')
    if sc != '*' and not (f'{sid}:{st}' == sc or sid == sc or (sc.endswith('.') and sid.startswith(sc)) or (sc.endswith('*') and f'{sid}:{st}'.startswith(sc[:-1]))):
        return False
    if excluded(rule, sid, st, vp): return False
    if rule.get('vp', '*') not in ('*', vp): return False
    if rule.get('type', 'any') not in ('any', typ): return False
    def m(pat, t):
        if t is None or pat is None: return pat is None
        if pat.startswith('/') and pat.rfind('/') > 0:
            body, flags = pat[1:pat.rfind('/')], pat[pat.rfind('/') + 1:]
            return re.search(body, norm(t), re.I if 'i' in flags else 0) is not None
        a, b = key(pat), key(t)
        return a == b or (len(a) >= 6 and a in b)
    if 'equiv' in rule and typ == 'diff':
        f, p = key(ftxt), key(ptxt)
        for x, y in rule['equiv']:
            f = re.sub(re.escape(key(x)), key(y), f)
        return f == p
    fpat, ppat = rule.get('figma'), rule.get('proto')
    if typ == 'missing': return fpat is not None and m(fpat, ftxt)
    if typ == 'added': return ppat is not None and m(ppat, ptxt)
    return (fpat is None or m(fpat, ftxt)) and (ppat is None or m(ppat, ptxt)) and (fpat or ppat)

def geom_rule(sid, st, vp, iss):
    """위치·크기 예외: type=geom 규칙의 label(이슈 라벨) · geomType(이슈 종류) 패턴 — 결정·Figma 오류로 다르게 둔 배치"""
    def rx(pat, t):
        if pat.startswith('/') and pat.rfind('/') > 0:
            return re.search(pat[1:pat.rfind('/')], t or '', re.I if 'i' in pat[pat.rfind('/') + 1:] else 0) is not None
        return pat.lower() == (t or '').lower()
    for r in EXC.get('rules', []):
        if r.get('type') != 'geom': continue
        sc = r.get('scope', '*')
        if sc != '*' and not (f'{sid}:{st}' == sc or sid == sc or (sc.endswith('.') and sid.startswith(sc)) or (sc.endswith('*') and f'{sid}:{st}'.startswith(sc[:-1]))): continue
        if excluded(r, sid, st, vp) or r.get('vp', '*') not in ('*', vp): continue
        if rx(r.get('label', '/.*/'), iss.get('label')) and (r.get('geomType') is None or rx(r['geomType'], iss.get('type'))): return r
    return None

def find_rule(sid, st, vp, typ, ftxt=None, ptxt=None):
    for r in EXC.get('rules', []):
        if rule_hits(r, sid, st, vp, typ, ftxt, ptxt): return r
    return None

# ───────────────────────── 대조 ─────────────────────────
def word_in(a, b):
    """짧은 a가 b 안에 단어 경계로 들어 있는가"""
    if len(a) < 4: return False
    return re.search(r'(?<![a-z0-9가-힣])' + re.escape(a) + r'(?![a-z0-9가-힣])', b) is not None

def compare(F, P, allow_added_kinds):
    Fk, Pk = {}, {}
    for x in F:
        k = akey(x['t'])
        if k and not is_data(x['t']): Fk.setdefault(k, x)
    for x in P:
        k = akey(x['t'])
        if k and not is_data(x['t']): Pk.setdefault(k, x)
    matched, fm, pm = [], set(), set()
    for k in Fk:
        if k in Pk: matched.append(k); fm.add(k); pm.add(k)
    for k in Fk:
        if k in fm: continue
        tr = Fk[k].get('trunc')
        hit = [pk for pk in Pk if (k in pk if tr else word_in(k, pk))]
        if hit:
            matched.append(k); fm.add(k)
            if tr: pm.update(pk for pk in hit if pk.startswith(k))
    # Figma 한 덩어리를 프로토타입이 여러 조각으로 나눈 경우: 조각들이 80% 이상 덮으면 일치
    for k in Fk:
        if k in fm or len(k) < 8: continue
        pieces = {pk for pk in Pk if word_in(pk, k)}
        core = len(re.sub(r'[#@%§]|\busdt\b|\busd\b|\s', '', k)) or 1
        if pieces and sum(len(re.sub(r'\s', '', pk)) for pk in pieces) >= 0.75 * core:
            matched.append(k); fm.add(k); pm.update(pieces)
    # 문구 다름 — 비슷한 것끼리 짝 (프로토타입 쪽은 아직 짝 없는 것 전부)
    rf = [k for k in Fk if k not in fm]; rp = [k for k in Pk if k not in pm]
    cands = []
    for a in rf:
        for b in rp:
            if Fk[a].get('trunc'): b2 = b[:len(a)]
            else: b2 = b
            la, lb = len(a), len(b2)
            if max(la, lb) < 5 or min(la, lb) / max(la, lb) < 0.45: continue
            sm = difflib.SequenceMatcher(None, a, b2, autojunk=False)
            if sm.real_quick_ratio() < 0.6 or sm.quick_ratio() < 0.6: continue
            r = sm.ratio()
            if r >= 0.6: cands.append((r, a, b))
    diffs = []
    for r, a, b in sorted(cands, reverse=True):
        if a in fm or b in pm: continue
        fm.add(a); pm.add(b); diffs.append((Fk[a], Pk[b], round(r, 2)))
    # 남은 프로토타입 조각이 Figma 문구 안에 들어 있으면 「추가」가 아님
    for pk in Pk:
        if pk not in pm and any(word_in(pk, k) for k in Fk): pm.add(pk)
    missing = [Fk[k] for k in Fk if k not in fm]
    added, unv = [], []
    for k in Pk:
        if k in pm: continue
        (added if Pk[k]['kind'] in allow_added_kinds else unv).append(Pk[k])
    return {'nF': len(Fk), 'nP': len(Pk), 'matched': len(set(matched)), 'missing': missing, 'added': added, 'unverifiable': unv, 'diff': diffs}

# ───────────────────────── 프로토타입 렌더 (Playwright) ─────────────────────────
EXTRACT_JS = r"""
([sid, st, vp, lang, scopeOverlay, withShell]) => {
  const authFor = () => {
    const sc = R.byId[sid], s = sc.states.find(x => x.id === st) || sc.states[0], lb = (s.label || '') + ' ' + s.id;
    if (typeof AUTH_ONLY_GUEST !== 'undefined' && AUTH_ONLY_GUEST.includes(sid)) return 'guest';
    const m = (typeof AUTH_STATE !== 'undefined') && AUTH_STATE[sid];
    if (m) { if (m.guest === st && m.s4 !== st) return 'guest'; if (m.s3 === st && m.s4 !== st) return 's3'; if (m.s4 === st) return 's4'; }
    if (/따름|따라/.test(lb)) return 's4';   // 「로그인 상태를 따름」 상태는 회원(연동) 기준으로 본다
    if (/게스트|비로그인|비회원|guest/i.test(lb)) return 'guest';
    if (/연동\s*0|연동 없음|s3/i.test(lb)) return 's3';
    return 's4';
  };
  S.vp = vp; S.lang = lang; S.design = true; S.screen = sid; S.state = st; S.auth = authFor(); S.live = false;
  try { render(); } catch (e) { return {err: String(e), items: []}; }
  const fr = document.getElementById('pt-frame');
  let root = fr, scoped = false;
  if (scopeOverlay) { const s = fr.querySelector('.scrim, .modal, .dialog, .toast'); if (s) { root = s; scoped = true; } }
  const SHELL = 'header.gnb, footer, .mo-top, .mo-nav';
  const SKIP = '.note, .tbd, script, style, template, .pt-b, .sheet-grab';
  const INLINE = new Set(['SPAN','B','STRONG','EM','I','A','CODE','SMALL','BR','IMG','SVG','U','SUP','SUB','MARK','S','PATH','LABEL','WBR']);
  const KINDSEL = [['button', 'button, .btn, [role=button]'], ['chip', '.chip'], ['tab', '.tab'], ['badge', '.badge']];
  const kindOf = el => { for (const [k, s] of KINDSEL) if (el.matches(s)) return k; return null; };
  const vis = el => (!el.checkVisibility || el.checkVisibility({checkVisibilityCSS: true}));
  const out = [];
  // 영문 렌더 안의 국문은 개발 메모·미정 자리표시라 대조하지 않는다
  const top0 = root.getBoundingClientRect().top;
  const push = (t, kind, el) => { t = (t || '').replace(/\s+/g, ' ').trim(); if (!t || /^\[.*\]$/.test(t) && /미정|미수신/.test(t) || lang === 'en' && /[가-힣]/.test(t)) return; out.push({t, kind, y: el ? Math.round(el.getBoundingClientRect().top - top0) : null}); };
  const isLeafBlock = el => { for (const d of el.querySelectorAll('*')) { if (!INLINE.has(d.tagName) || kindOf(d) || d.tagName === 'INPUT') return false; } return true; };
  const walk = el => {
    if (el.matches(SKIP)) return;
    if (!withShell && el.matches(SHELL)) return;
    if (!vis(el)) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { if (el.placeholder) push(el.placeholder, 'input', el); if (el.value) push(el.value, 'input', el); return; }
    if (el.tagName === 'SELECT') { const o = el.options[el.selectedIndex]; if (o) push(o.text, 'input', el); return; }
    const k = kindOf(el);
    if (k) { push(el.innerText, k, el); return; }
    let own = ''; for (const c of el.childNodes) if (c.nodeType === 3) own += c.textContent;
    // 한 문장 안의 굵게·링크처럼 글자와 인라인 요소가 섞인 경우만 한 덩어리로. 글자 없이 span만 나란히 있으면(라벨·값) 따로 센다
    if (isLeafBlock(el) && (own.trim() || el.children.length <= 1)) { push(el.innerText, el.closest('.tf, label') ? 'input' : 'text', el); return; }
    push(own, el.closest('.tf') ? 'input' : 'text', el);
    for (const c of el.children) walk(c);
  };
  walk(root);
  return {items: out, scoped, auth: S.auth, err: /없는 화면:|at Object\.render/.test(fr.textContent) ? fr.textContent.slice(0, 120) : null};
}
"""

# ───────────────────────── 위치·크기 대조 (기하 모드) ─────────────────────────
# Figma: ref/figma_geom.json — 노드별 texts=[문구,종류,x,y,w,h] · els=[종류,라벨,x,y,w,h] (프레임 원점 기준 px, use_figma로 받음)
# 프로토타입: 같은 상태를 렌더한 뒤 #pt-frame(모달 프레임이면 모달 상자) 원점 기준으로 같은 문구·역할 요소의 rect를 잰다.
GEOM = {}
if not ARGS.no_geom and os.path.exists(ARGS.geom_cache):
    try:
        GEOM = json.load(io.open(ARGS.geom_cache, encoding='utf-8')).get('nodes', {})
    except Exception as e:
        print('기하 캐시를 읽지 못함:', e)

# ───────────────────────── 공통 셸(GNB·푸터) — Figma 쪽도 프로토타입과 같은 기준으로 뺀다 ─────────────────────────
# 프로토타입 쪽은 EXTRACT_JS·GEOM_JS가 `header.gnb, footer, .mo-top, .mo-nav`를 뺀다(공통 셸 화면 cmn.*만 대조).
# 새 Figma 프레임은 GNB·푸터까지 한 프레임에 그려져 있어, 화면 크기 프레임이면 좌표 캐시로 같은 영역을 뺀다.
#   상단 GNB 띠  PC 64px(.gnb 높이) · 모바일 56px(.mo-top 높이) — 모바일 프레임에 상태 표시줄(9:41)이 있으면 +44px. 문구 중심이 띠 안이면 셸
#   하단 푸터    푸터 고정 문구(FOOTER_ANCHOR)가 프레임 아래 절반에 3개 이상이면 그중 가장 위 문구부터 프레임 끝까지.
#               그 안의 버튼·입력 중 푸터 고정 문구가 아닌 것은 화면 아래 고정 CTA(예: 모바일 게스트 Sign Up 띠)라 남긴다
#   같은 문구가 본문에도 있으면 빼지 않는다(문구 키 단위). 좌표 캐시가 없는 화면 크기 프레임은, 좌표 캐시의 모든 프레임에서 셸에만 나온 문구(SHELL_ONLY)만 뺀다.
SHELL_TOP = {'pc': 64, 'mo': 56}
STATUS_BAR_H = 44
FOOTER_ANCHOR = re.compile(r'^(live chat|support@tethermax\.io|company|about tethermax|notices|affiliate partner inquiry|legal|privacy policy|terms of use|'
                           r'© \d{4} tethermax\. all rights reserved\.?)$', re.I)
CTL_KIND = {'button', 'chip', 'tab', 'input', 'b', 'c', 't', 'i'}

def shell_band(fg, vp):
    """좌표 캐시 프레임 → (GNB 띠 높이, 푸터 시작 y 또는 None)"""
    top = SHELL_TOP[vp]
    if vp == 'mo' and any(re.match(r'^\d{1,2}:\d{2}$', norm(t[0])) and t[3] < 30 for t in fg['texts']): top += STATUS_BAR_H
    an = [t[3] for t in fg['texts'] if FOOTER_ANCHOR.match(norm(t[0])) and t[3] > fg['h'] * 0.5]
    return top, (min(an) - 8 if len(an) >= 3 else None)

def in_shell(r, kind, label, band):
    """r = (x, y, w, h). kind = 문구 종류(text·button…) 또는 요소 종류(b·c·t·i·card·img)"""
    top, ftop = band
    if r[1] + r[3] / 2 < top: return True
    if ftop is not None and r[1] >= ftop:
        return kind not in CTL_KIND or FOOTER_ANCHOR.match(norm(label)) is not None
    return False

def shell_split(fg, vp):
    """→ (셸에만 있는 문구 키 집합, 본문 문구 키 집합)"""
    band = shell_band(fg, vp)
    sh, body = set(), set()
    for t, k, *r in fg['texts']:
        (sh if in_shell(r, k, t, band) else body).add(akey(t))
    return sh - body, body

SHELL_ONLY, _body_any = set(), set()
for _nid, _fg in GEOM.items():
    _vp = 'pc' if _fg['w'] >= 1000 else 'mo'
    if not screen_sized(_fg['w'], _fg['h'], _vp): continue
    _s, _b = shell_split(_fg, _vp)
    SHELL_ONLY |= _s; _body_any |= _b
for _fg in GEOM.values():
    _body_any |= {akey(t[0]) for t in _fg['texts'] if not screen_sized(_fg['w'], _fg['h'], 'pc' if _fg['w'] >= 1000 else 'mo')}
SHELL_ONLY -= _body_any

def frame_cut(fs, nid, vp):
    """부분 프레임 범위: Figma 화면 프레임이 페이지 끝(푸터)까지 그리지 않았으면 → 프레임 높이 + 40px(이 아래의 프로토타입 문구는 「추가」로 세지 않음).
    예: 회원 오퍼 박스 프레임(1440×695)처럼 페이지 위쪽만 그린 시안. 페이지 끝까지 그린 프레임(푸터 있음)은 None"""
    h = fs.get('h') or 0
    if not h: return None
    fg = GEOM.get(nid)
    if fg and screen_sized(fg['w'], fg['h'], vp):
        if shell_band(fg, vp)[1] is not None: return None
    elif sum(1 for x in PRECISE.get(nid, {}).get('texts', fs['texts']) if FOOTER_ANCHOR.match(norm(x['t']))) >= 3:   # 셸 빼기 전 원래 문구로
        return None
    return h + 40

def drop_shell(fs, nid, vp):
    """Figma 문구에서 GNB·푸터 문구를 뺀다 → 뺀 개수"""
    if not screen_sized(fs['w'], fs['h'], vp): return 0   # 배경 위 모달 프레임이어도 화면 크기면 GNB·푸터는 뺀다(프로토타입은 모달만 봄)
    fg = GEOM.get(nid)
    drop = shell_split(fg, vp)[0] if fg and screen_sized(fg['w'], fg['h'], vp) else SHELL_ONLY
    before = len(fs['texts'])
    fs['texts'] = [x for x in fs['texts'] if akey(x['t']) not in drop]
    return before - len(fs['texts'])

GEOM_JS = r"""
([scopeOverlay, withShell, onlyOv]) => {
  const fr = document.getElementById('pt-frame');
  const ov = onlyOv ? fr.querySelector('.scrim.pt-fixed') : null;   // 바텀시트: 흐린 배경 뒤 화면은 재지 않는다(Figma도 배경 앞만 덤프)
  let root = fr;
  if (scopeOverlay) { const s = fr.querySelector('.modal, .dialog, .sheet, .toast') || fr.querySelector('.scrim'); if (s) root = s; }
  const o = root.getBoundingClientRect();
  // 아래에 붙는 고정 띠(position: sticky · bottom 0 — 모바일 게스트 가입 띠 등)는 Figma처럼 프레임 맨 아래에 놓인 것으로 잰다(브라우저에서는 뷰포트 아래에 붙어 화면 위쪽에 잡힘)
  const sticks = scopeOverlay ? [] : [...root.querySelectorAll('[style*="sticky"]')].filter(e => { const cs = getComputedStyle(e); return cs.position === 'sticky' && cs.bottom === '0px'; });
  const stickY = el => { const s = sticks.find(x => x.contains(el)); return s ? (o.top + o.height) - s.getBoundingClientRect().bottom : 0; };
  const R = (r, el) => [Math.round(r.left - o.left), Math.round(r.top - o.top + (el ? stickY(el) : 0)), Math.round(r.width), Math.round(r.height)];
  const vis = el => (!el.checkVisibility || el.checkVisibility({checkVisibilityCSS: true}));
  const SKIP = '.note, .tbd, script, style, template, .pt-b, .sheet-grab';
  const SHELL = 'header.gnb, footer, .mo-top, .mo-nav';   // EXTRACT_JS와 같은 셸 — 공통 셸 화면(cmn.*)만 잰다
  const texts = [], els = [], cards = [];
  for (const el of root.querySelectorAll('*')) {
    if (el.closest(SKIP) || !vis(el)) continue;
    if (!withShell && el.closest(SHELL)) continue;
    if (ov && !ov.contains(el)) continue;
    let own = false; for (const c of el.childNodes) if (c.nodeType === 3 && c.textContent.trim()) { own = true; break; }
    if (own) {
      const rg = document.createRange(); rg.selectNodeContents(el); const r = rg.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) texts.push([(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim(), R(r, el)]);
    }
    const isCtl = el.matches('button, .btn, [role=button], .chip, .tab, input, select, textarea');
    if (isCtl) {
      // 칠해진 상자: 자기 배경·테두리가 없으면 배경·테두리가 있는 가장 바깥 자손(감싼 여백 제외)
      const painted = e => { const cs = getComputedStyle(e); const bga = /rgba\(.*,\s*([\d.]+)\)/.exec(cs.backgroundColor); return (cs.backgroundColor !== 'transparent' && !(bga && parseFloat(bga[1]) < 0.05)) || (parseFloat(cs.borderTopWidth) || 0) > 0 || (parseFloat(cs.borderBottomWidth) || 0) > 0; };
      let pe = el; if (!painted(el)) { const q = [...el.querySelectorAll('*')].find(painted); if (q) pe = q; }
      const r = pe.getBoundingClientRect();
      const k = el.matches('.chip') ? 'c' : el.matches('.tab') ? 't' : el.matches('input, select, textarea') ? 'i' : 'b';
      if (r.width > 0) els.push([k, ((el.innerText || el.placeholder || el.value || '') + '').replace(/\s+/g, ' ').trim().slice(0, 40), R(r, el)]);
    }
    const r = el.getBoundingClientRect();
    if (cards.length < 500 && r.width >= 120 && r.height >= 40 && !(Math.abs(r.width - o.width) < 2 && Math.abs(r.height - o.height) < 2)) {
      const cs = getComputedStyle(el);
      const rad = parseFloat(cs.borderTopLeftRadius) || 0;
      const bg = cs.backgroundColor; const bga = /rgba\(.*,\s*([\d.]+)\)/.exec(bg); const hasBg = bg && bg !== 'transparent' && !(bga && parseFloat(bga[1]) < 0.05);
      const bw = parseFloat(cs.borderTopWidth) || 0;
      if (rad >= 4 && (hasBg || bw > 0)) cards.push(R(r, el));
    }
  }
  return {fw: Math.round(o.width), fh: Math.round(o.height), texts, els, cards};
}
"""

def _inside(a, b, m=1):
    """a(x,y,w,h)가 b 안에 있는가"""
    return a[0] >= b[0] - m and a[1] >= b[1] - m and a[0] + a[2] <= b[0] + b[2] + m and a[1] + a[3] <= b[1] + b[3] + m

def _pair(F, P):
    """[(key, rect)] 두 목록을 같은 키끼리 짝짓기 — 키가 양쪽에 같은 개수로 있을 때 위→아래 순서대로"""
    fk, pk = collections.defaultdict(list), collections.defaultdict(list)
    for k, r in F: fk[k].append(r)
    for k, r in P: pk[k].append(r)
    out = []
    for k, fl in fk.items():
        pl = pk.get(k)
        if not pl or len(pl) != len(fl): continue
        for a, b in zip(sorted(fl, key=lambda r: (r[1], r[0])), sorted(pl, key=lambda r: (r[1], r[0]))): out.append((k, a, b))
    return out

def geom_compare(fg, pg, tol, vp=None):
    """→ 이슈 목록 [{type, label, figma, proto, d}] · 짝지은 수. vp를 주면 Figma 쪽 GNB·푸터 영역(shell_band)을 뺀다"""
    issues = []
    vis_f = lambda r: r[1] < fg['h'] and r[0] < fg['w'] and r[1] + r[3] > 0   # 프레임 밖(잘려 안 보이는) Figma 요소는 뺀다
    band = shell_band(fg, vp) if vp and screen_sized(fg['w'], fg['h'], vp) else None
    keep_t = lambda t: vis_f(t[2:6]) and not (vp and t[1] in ('shell', 's')) and not (band and in_shell(t[2:6], t[1], t[0], band))
    keep_e = lambda e: vis_f(e[2:6]) and not (vp and e[0] in ('shell', 's')) and not (band and in_shell(e[2:6], e[0], e[1], band))
    fg = {**fg, 'texts': [t for t in fg['texts'] if keep_t(t)], 'els': [e for e in fg['els'] if keep_e(e)]}
    ok = lambda t: not is_data(t) and len(re.findall(r'[a-z가-힣]', akey(t))) >= 3   # 숫자·금액 같은 표본 값은 짝이 모호해서 뺌
    # 화면보다 작은(컴포넌트 크기) 프레임인데 프로토타입 쪽이 화면 전체 원점이면(모달이 아닌 카드·섹션), 같은 문구 짝의 위치 차이 중앙값만큼 옮겨 원점을 맞춘다
    if vp and not screen_sized(fg['w'], fg['h'], vp):
        pr0 = _pair([(akey(t), r) for t, k, *r in fg['texts'] if ok(t)], [(akey(t), r) for t, r in pg['texts'] if ok(t)])
        if pr0:
            # 가로 원점은 글상자 폭 ≈ 글자 폭인 짝으로만 잰다. Figma 글상자가 글자보다 넓으면(고정 폭) 정렬 기준(왼·가운데·오른쪽)을 몰라
            # 왼쪽 끝 차이가 정렬 여백만큼 틀어진다(예: 칩 폭 64에 고정된 가운데 정렬 라벨). 모두 고정 폭이면 전부 쓴다
            px0 = [(k, a, b) for k, a, b in pr0 if a[2] - b[2] <= 4] or pr0
            dx = sorted(b[0] - a[0] for k, a, b in px0)[len(px0) // 2]; dy = sorted(b[1] - a[1] for k, a, b in pr0)[len(pr0) // 2]
            if abs(dx) > tol or abs(dy) > tol:
                mv = lambda r: [r[0] - dx, r[1] - dy] + list(r[2:])
                pg = {**pg, 'texts': [(t, mv(r)) for t, r in pg['texts']], 'els': [(k, lb, mv(r)) for k, lb, r in pg['els']], 'cards': [mv(r) for r in pg['cards']]}
    ft = [(akey(t), r) for t, k, *r in fg['texts'] if ok(t)]
    pt = [(akey(t), r) for t, r in pg['texts'] if ok(t)]
    fb = [(akey(lb), r) for k, lb, *r in fg['els'] if k in ('b', 'c', 't', 'i') and akey(lb)]
    pb = [(akey(lb), r) for k, lb, r in pg['els'] if akey(lb)]
    tp, bp = _pair(ft, pt), _pair(fb, pb)
    fcards = [r for k, lb, *r in fg['els'] if k == 'card']
    pcards = pg['cards']
    # 카드 짝: 안에 든 (짝지은) 문구 키 집합이 가장 비슷한 것
    items = [(k, a, b, 'text') for k, a, b in tp] + [(k, a, b, 'btn') for k, a, b in bp]
    cpairs = []
    for fc in fcards:
        fs = {i for i, (k, a, b, _) in enumerate(items) if _inside(a, fc)}
        if not fs: continue
        best = None
        for pc in pcards:
            ps = {i for i, (k, a, b, _) in enumerate(items) if _inside(b, pc)}
            if not ps: continue
            j = len(fs & ps) / len(fs | ps)
            # 문구 겹침이 같으면 넓이가 Figma 카드에 가장 가까운 것(겹친 카드 — 예: 이벤트 카드 335×300과 그 안 배너 303×140 — 에서 배너를 고르지 않게)
            if j >= 0.5 and (best is None or j > best[0] or (j == best[0] and abs(pc[2] * pc[3] - fc[2] * fc[3]) < abs(best[1][2] * best[1][3] - fc[2] * fc[3]))): best = (j, pc)
        if best: cpairs.append((fc, best[1], fs & {i for i, (k, a, b, _) in enumerate(items) if _inside(b, best[1])}, best[0]))
    # 프로토타입 카드 하나에는 Figma 카드 하나만: 여러 Figma 카드가 같은 카드를 고르면 문구 겹침(j)이 가장 큰 것, 같으면 넓이가 가장 가까운 것
    # (예: Figma 달력 상자 717×695와 그 안의 월간 카드 669×150이 둘 다 프로토타입 월간 카드를 고르면 월간 카드끼리만 짝 — 달력 상자 안 나머지 문구는 바깥 카드 기준)
    win = {}
    for fc, pc, idx, j in cpairs:
        sc = (j, -abs(fc[2] * fc[3] - pc[2] * pc[3]))
        if tuple(pc) not in win or sc > win[tuple(pc)]: win[tuple(pc)] = sc
    cpairs = [(fc, pc, idx) for fc, pc, idx, j in cpairs if win[tuple(pc)] == (j, -abs(fc[2] * fc[3] - pc[2] * pc[3]))]
    # 같은 Figma 카드가 여러 겹이면 가장 작은 카드만(안쪽 카드 기준 여백)
    inner = {}
    for fc, pc, idx in cpairs:
        for i in idx:
            if i not in inner or fc[2] * fc[3] < inner[i][0][2] * inner[i][0][3]: inner[i] = (fc, pc)
    seen_cards = set()
    for fc, pc, idx in cpairs:
        lab = next((items[i][0] for i in sorted(idx, key=lambda i: (items[i][1][1], items[i][1][0]))), '')
        if tuple(fc) in seen_cards: continue
        seen_cards.add(tuple(fc))
        dw, dh = pc[2] - fc[2], pc[3] - fc[3]
        # 컴포넌트 크기 프레임에서 프레임 폭을 꽉 채운 카드는 폭을 보지 않는다(캔버스에 그린 프레임 폭이라 화면 폭과 무관 — 예: 모바일 리뷰 검토 중 카드 315 프레임)
        if abs(dw) > tol and not (vp and not screen_sized(fg['w'], fg['h'], vp) and abs(fc[0]) <= 1 and abs(fc[2] - fg['w']) <= 2): issues.append({'type': '카드 폭', 'label': lab, 'figma': fc, 'proto': pc, 'd': dw, 'card': fc, 'pcard': pc})
        if abs(dh) > tol: issues.append({'type': '카드 높이', 'label': lab, 'figma': fc, 'proto': pc, 'd': dh, 'card': fc, 'pcard': pc})
    # 카드 안 요소의 여백(왼·위·오른쪽) — 오른쪽은 버튼만(문구 폭은 글꼴 렌더링 차이가 큼)
    in_btn = [a for k, a, b in bp]
    for i, (k, a, b, kind) in enumerate(items):
        if kind == 'text' and any(_inside(a, ba) for ba in in_btn): continue   # 버튼 안 글자는 버튼으로 본다
        if i in inner:
            fc, pc = inner[i]
            fl, pl = a[0] - fc[0], b[0] - pc[0]
            # 문구는 줄 상자(Figma)와 글자 상자(브라우저) 높이가 달라 세로는 중심으로 잰다. 버튼은 상자 위쪽 모서리
            ftop, ptop = (a[1] - fc[1], b[1] - pc[1]) if kind == 'btn' else (round(a[1] + a[3] / 2 - fc[1]), round(b[1] + b[3] / 2 - pc[1]))
            # Figma 글상자가 글자보다 넓으면(고정 폭) 정렬 기준점으로 잰다: 가운데 정렬 = 중심, 오른쪽 정렬 = 오른쪽 끝
            if kind == 'text' and a[2] - b[2] > 4 and (abs((b[0] + b[2] / 2 - pc[0]) - (a[0] + a[2] / 2 - fc[0])) <= tol or abs((b[0] + b[2] - pc[0]) - (a[0] + a[2] - fc[0])) <= tol): pl = fl
            if abs(pl - fl) > tol: issues.append({'type': '안쪽 왼쪽 여백', 'label': k, 'figma': a, 'proto': b, 'd': pl - fl, 'fv': fl, 'pv': pl, 'card': fc, 'pcard': pc})
            # Figma 글상자가 글자보다 훨씬 높으면(고정 높이 — 예: 두 줄 자리에 한 줄) 위쪽 모서리로 잰다
            if kind != 'btn' and a[3] - b[3] > 8 and abs((b[1] - pc[1]) - (a[1] - fc[1])) <= tol + 4: ptop = ftop
            if abs(ptop - ftop) > tol: issues.append({'type': '안쪽 위 여백' if kind == 'btn' else '안쪽 세로 위치(중심)', 'label': k, 'figma': a, 'proto': b, 'd': ptop - ftop, 'fv': ftop, 'pv': ptop, 'card': fc, 'pcard': pc})
            if kind == 'btn':
                fr_, pr_ = fc[0] + fc[2] - (a[0] + a[2]), pc[0] + pc[2] - (b[0] + b[2])
                if abs(pr_ - fr_) > tol: issues.append({'type': '안쪽 오른쪽 여백', 'label': k, 'figma': a, 'proto': b, 'd': pr_ - fr_, 'fv': fr_, 'pv': pr_, 'card': fc, 'pcard': pc})
        elif kind == 'text':
            # 카드 밖 문구: 세로 위치는 위쪽 구성 차이가 누적되므로 가로 정렬만(왼·가운데·오른쪽 중 가장 가까운 기준)
            dx = min(abs(b[0] - a[0]), abs((b[0] + b[2] / 2) - (a[0] + a[2] / 2)), abs((b[0] + b[2]) - (a[0] + a[2])))
            if dx > max(tol, 4): issues.append({'type': '가로 위치', 'label': k, 'figma': a, 'proto': b, 'd': round(b[0] - a[0])})
        if kind == 'btn':
            if abs(b[2] - a[2]) > tol: issues.append({'type': '버튼 폭', 'label': k, 'figma': a, 'proto': b, 'd': b[2] - a[2]})
            if abs(b[3] - a[3]) > tol: issues.append({'type': '버튼 높이', 'label': k, 'figma': a, 'proto': b, 'd': b[3] - a[3]})
    # 같은 카드 안 세로 간격(위아래로 이웃한 두 요소)
    by_card = collections.defaultdict(list)
    for i, (k, a, b, kind) in enumerate(items):
        if i in inner and not (kind == 'text' and any(_inside(a, ba) for ba in in_btn)): by_card[tuple(inner[i][0])].append((k, a, b))
    pc_of = {tuple(v[0]): v[1] for v in inner.values()}
    for fc, xs in by_card.items():
        xs.sort(key=lambda x: (x[1][1], x[1][0]))
        for (k1, a1, b1), (k2, a2, b2) in zip(xs, xs[1:]):
            if a2[1] < a1[1] + a1[3] or b2[1] < b1[1] + b1[3]: continue   # 같은 줄(옆으로 나란한 것)
            fgap = round((a2[1] + a2[3] / 2) - (a1[1] + a1[3] / 2)); pgap = round((b2[1] + b2[3] / 2) - (b1[1] + b1[3] / 2))   # 중심 사이 거리
            if a2[3] - b2[3] > 8 and abs(((b2[1] - b1[1]) - (a2[1] - a1[1]))) <= tol + 4: pgap = fgap   # 고정 높이 글상자(위 정렬) — 위쪽 모서리 기준으로 같으면 통과
            if abs(pgap - fgap) > tol: issues.append({'type': '요소 간격', 'label': f'{k1} → {k2}', 'figma': a2, 'proto': b2, 'd': pgap - fgap, 'fv': fgap, 'pv': pgap, 'card': list(fc), 'pcard': pc_of.get(fc)})
    return issues, len(tp) + len(bp), len(cpairs)

def geom_score(x):
    return sum(min(abs(i['d']), 40) for i in x['geom']['issues']) if x.get('geom') else 0

def geom_top(results, n=12):
    """위치·크기 상위: 이슈 크기 합이 큰 순, 같은 Figma 노드는 한 번만. → [(결과, 대표 이슈)]"""
    out, seen = [], set()
    for x in sorted([x for x in results if x.get('geom') and x['geom']['issues']], key=lambda x: -geom_score(x)):
        if x['node'] in seen: continue
        seen.add(x['node'])
        iss = max(x['geom']['issues'], key=lambda i: (('여백' in i['type'] or '간격' in i['type']), abs(i['d']) <= 40, abs(i['d'])))   # 여백 차이(40px 이하)를 대표로
        out.append((x, iss))
        if len(out) >= n: break
    return out

# ───────────────────────── 색 대조 ─────────────────────────
# Figma: ref/figma_style.json — 노드별 texts=[문구, 글자색, 배경색, 상자 등급, 테두리색] (흰 바탕 위 합성한 겉보기 색 · null = 이미지·그라데이션 위)
# 프로토타입: 같은 상태를 렌더한 뒤 문구를 가진 요소마다 같은 방식(조상의 배경을 바깥→안쪽으로 합성, 누적 불투명도 반영)으로 잰다.
STYLE = {}
if not ARGS.no_color and os.path.exists(ARGS.style_cache):
    try:
        STYLE = json.load(io.open(ARGS.style_cache, encoding='utf-8')).get('nodes', {})
    except Exception as e:
        print('색 캐시를 읽지 못함:', e)

STYLE_JS = r"""
([scopeOverlay, withShell, lang]) => {
  const fr = document.getElementById('pt-frame');
  let root = fr;
  if (scopeOverlay) { const s = fr.querySelector('.scrim, .modal, .dialog, .toast'); if (s) root = s; }   // EXTRACT_JS와 같은 범위
  const SKIP = '.note, .tbd, script, style, template, .pt-b, .sheet-grab';
  const SHELL = 'header.gnb, footer, .mo-top, .mo-nav';
  const vis = el => (!el.checkVisibility || el.checkVisibility({checkVisibilityCSS: true}));
  const rgba = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const over = (t, a, b) => t.map((v, j) => v * a + b[j] * (1 - a));
  const hex = c => c ? '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('') : null;
  const fullBorder = cs => ['Top', 'Right', 'Bottom', 'Left'].every(k => (parseFloat(cs['border' + k + 'Width']) || 0) > 0 && cs['border' + k + 'Style'] !== 'none');
  const KIND = [['button', 'button, .btn, [role=button]'], ['chip', '.chip'], ['tab', '.tab'], ['badge', '.badge']];
  const out = [];
  // 칠한 상자(배경 · 그라데이션/이미지 · 네 변 테두리)를 문서 순서(≈ 그리기 순서)로: 프레임의 조상 + 프레임 하위. Figma 덤프처럼 「문구 중심을 덮는 상자」를 위치로 찾는다
  const opc = new Map(); const cop = e => { if (!e || e.nodeType !== 1) return 1; if (opc.has(e)) return opc.get(e); const v = (parseFloat(getComputedStyle(e).opacity) || 0) * cop(e.parentElement); opc.set(e, v); return v; };
  const order = new Map(), boxes = [];
  const anc = []; for (let p = fr.parentElement; p; p = p.parentElement) anc.unshift(p);
  [...anc, fr, ...fr.querySelectorAll('*')].forEach((e, i) => {
    order.set(e, i);
    if (e.closest && e !== fr && fr.contains(e) && (e.closest(SKIP) || !vis(e))) return;
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const bg = rgba(cs.backgroundColor), o = cop(e), ba = bg ? bg[3] * o : 0;
    const bi = cs.backgroundImage && cs.backgroundImage !== 'none' && e !== document.documentElement && e !== document.body;
    const bc = fullBorder(cs) ? rgba(cs.borderTopColor) : null, bca = bc ? bc[3] * o : 0;
    if (ba > 0.01 || bi || bca > 0.05) boxes.push({ i, r, bg: ba > 0.01 ? [bg.slice(0, 3), ba] : null, bi, bc: bca > 0.05 ? [bc.slice(0, 3), bca] : null });
  });
  const measure = (el, t, colorCss) => {
    const ti = order.get(el), er = el.getBoundingClientRect(), cx = er.left + er.width / 2, cy = er.top + er.height / 2;
    let cur = [255, 255, 255], known = true, inner = null, sbox = null;
    const M = 4;   // 테두리 선 위에 걸친 글자(입력 칸 윗변에 뜬 라벨)는 그 테두리 상자 안으로 본다
    for (const q of boxes) {
      const inBox = !(cx < q.r.left || cx > q.r.right || cy < q.r.top || cy > q.r.bottom);
      const onEdge = !inBox && q.bc && !(cx < q.r.left - M || cx > q.r.right + M || cy < q.r.top - M || cy > q.r.bottom + M);
      if (!inBox && !onEdge) continue;
      if (q.i > ti || onEdge) {   // 문구 뒤에 그려지는 상자 · 선 위에 걸친 상자: 배경 없는 외곽선(입력 칸 테두리 등)만 본다
        if ((onEdge || (!q.bg && !q.bi)) && q.bc && q.r.height <= 80) sbox = over(q.bc[0], Math.min(1, q.bc[1]), cur);
        continue;
      }
      if (q.bi) { known = false; inner = q.r; }
      if (q.bg) { cur = q.bg[1] >= 0.99 ? q.bg[0] : over(q.bg[0], q.bg[1], cur); if (q.bg[1] >= 0.99) known = true; inner = q.r; }
      if (q.bc) { inner = q.r; if (q.r.height <= 80) sbox = over(q.bc[0], Math.min(1, q.bc[1]), cur); }
    }
    if (cop(el) < 0.05) return;   // 보이지 않는 글자(누적 불투명도 0) — Figma 덤프도 뺀다
    const csE = getComputedStyle(el);
    let tc = rgba(colorCss || csE.color);
    if (csE.backgroundClip === 'text' || csE.webkitBackgroundClip === 'text') tc = null;
    const ta = tc ? tc[3] * cop(el) : 0;
    const tcol = !tc ? null : known ? over(tc.slice(0, 3), Math.min(1, ta), cur) : (ta >= 0.99 ? tc.slice(0, 3) : null);
    const cls = !inner ? 0 : inner.height <= 32 && inner.width <= 240 ? 1 : inner.height <= 64 ? 2 : 3;
    let kind = ''; for (const [k, sel] of KIND) if (el.closest(sel)) { kind = k; break; }
    if (!kind && el.matches('input, textarea, select')) kind = 'input';
    out.push([t, hex(tcol), known ? hex(cur) : null, cls, sbox ? hex(sbox) : null, kind, Math.round(er.top), Math.round(er.left)]);
  };
  for (const el of root.querySelectorAll('*')) {
    if (el.closest(SKIP) || !vis(el)) continue;
    if (!withShell && el.closest(SHELL)) continue;
    if (el.matches('input, textarea')) {
      if (el.placeholder && !el.value) measure(el, el.placeholder, getComputedStyle(el, '::placeholder').color);
      if (el.value && el.type !== 'hidden' && el.type !== 'checkbox' && el.type !== 'radio') measure(el, el.value);
      continue;
    }
    let own = false; for (const c of el.childNodes) if (c.nodeType === 3 && c.textContent.trim()) { own = true; break; }
    if (!own) continue;
    const t = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t || (lang === 'en' && /[가-힣]/.test(t))) continue;
    measure(el, t);
  }
  const fcs = getComputedStyle(fr);
  return {items: out, bg: rgba(fcs.backgroundColor)};
}
"""

def _lab(h):
    """'#rrggbb' → CIELAB (D65)"""
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c]
    x = (c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047
    y = (c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722)
    z = (c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)

def delta_e(h1, h2):
    """CIEDE2000"""
    import math
    L1, a1, b1 = _lab(h1); L2, a2, b2 = _lab(h2)
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2); Cb = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360; h2p = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2p - h1p if abs(h2p - h1p) <= 180 else h2p - h1p - 360 if h2p - h1p > 180 else h2p - h1p + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lb, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    hb = h1p + h2p if C1p * C2p == 0 else ((h1p + h2p) / 2 if abs(h1p - h2p) <= 180 else (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2)
    T = 1 - 0.17 * math.cos(math.radians(hb - 30)) + 0.24 * math.cos(math.radians(2 * hb)) + 0.32 * math.cos(math.radians(3 * hb + 6)) - 0.20 * math.cos(math.radians(4 * hb - 63))
    SL = 1 + 0.015 * (Lb - 50) ** 2 / math.sqrt(20 + (Lb - 50) ** 2); SC = 1 + 0.045 * Cbp; SH = 1 + 0.015 * Cbp * T
    RT = -2 * math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-((hb - 275) / 25) ** 2)))
    return math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))

def is_dark(h):
    return h is not None and _lab(h)[0] < 40

def color_rule(sid, st, vp, iss):
    """색 예외: type=color 규칙의 label(문구) · colorType(색 종류) 패턴 — 결정·REQ로 의도적으로 다르게 둔 요소만"""
    def rx(pat, t):
        if pat.startswith('/') and pat.rfind('/') > 0:
            return re.search(pat[1:pat.rfind('/')], t or '', re.I if 'i' in pat[pat.rfind('/') + 1:] else 0) is not None
        return key(pat) == key(t or '')
    for r in EXC.get('rules', []):
        if r.get('type') != 'color': continue
        sc = r.get('scope', '*')
        if sc != '*' and not (f'{sid}:{st}' == sc or sid == sc or (sc.endswith('.') and sid.startswith(sc)) or (sc.endswith('*') and f'{sid}:{st}'.startswith(sc[:-1]))): continue
        if excluded(r, sid, st, vp) or r.get('vp', '*') not in ('*', vp): continue
        if r.get('figmaColor') and r['figmaColor'].lower() != (iss['figma'] or '').lower(): continue   # Figma 쪽 색이 이 값일 때만(예: Figma 수정 필요 색)
        if any(rx(r.get('label', '/.*/'), lb) for lb in iss.get('labels') or [iss['label']]) and (r.get('colorType') is None or rx(r['colorType'], iss['type'])): return r
    return None

COLOR_KIND_KO = {'badge': '배지', 'chip': '칩', 'button': '버튼', 'tab': '탭', 'input': '입력'}

def element_kind(pk, fcls, pcls):
    """보고용 요소 종류: 프로토타입 요소 역할 → 없으면 상자 등급(칩·배지 / 컨트롤 / 문구)"""
    if pk in COLOR_KIND_KO: return COLOR_KIND_KO[pk]
    if 1 in (fcls, pcls): return '칩·배지'
    if 2 in (fcls, pcls): return '컨트롤'
    return '문구'

def color_compare(nid, P, vp, lang, keep_shell, tol):
    """Figma 색 캐시 노드 vs 프로토타입 측정 → (이슈 목록, 짝 수, 다크 건너뜀 여부)"""
    fsn = STYLE.get(nid)
    if not fsn: return None
    if is_dark(fsn.get('bg')) and not is_dark(P.get('bgHex')):
        return {'issues': [], 'pairs': 0, 'dark': True}
    shell = {akey(x['t']) for x in PRECISE.get(nid, {}).get('texts', []) if x.get('kind') == 'shell'} if not keep_shell else set()
    fg = GEOM.get(nid)
    if not keep_shell:
        shell |= (shell_split(fg, vp)[0] if fg and screen_sized(fg['w'], fg['h'], vp) else (SHELL_ONLY if screen_sized(PRECISE.get(nid, {}).get('w', 0), PRECISE.get(nid, {}).get('h', 0), vp) else set()))
    ok = lambda t: not is_data(t) and len(re.findall(r'[a-z가-힣]', akey(t))) >= 3
    F = collections.defaultdict(list); Pp = collections.defaultdict(list)
    for t, tc, bc, cls, sc in fsn['texts']:
        if not ok(t) or akey(t) in shell or (lang == 'en' and re.search(r'[가-힣]', t)): continue
        F[akey(t)].append((t, tc, bc, cls, sc))
    for t, tc, bc, cls, sc, kd, y, x in sorted(P['items'], key=lambda r: (r[6], r[7])):
        if ok(t): Pp[akey(t)].append((t, tc, bc, cls, sc, kd))
    pairs = []
    for k, fl in F.items():
        pl = Pp.get(k)
        if not pl: continue
        if len(fl) == len(pl) and len(fl) > 1 and len({f[1:3] for f in fl}) > 1:
            # 같은 문구가 여러 곳(목차 · 본문 제목 등)에서 색이 다르면 순서(Figma 레이어 순 ↔ 화면 위→아래)가 어긋날 수 있다 → 색 차이 합이 가장 작은 짝부터
            cost = lambda f, p: sum(delta_e(a, b) for a, b in ((f[1], p[1]), (f[2], p[2])) if a and b)
            cand = sorted((cost(f, p), i, j) for i, f in enumerate(fl) for j, p in enumerate(pl))
            ui, uj = set(), set()
            for c, i, j in cand:
                if i in ui or j in uj: continue
                ui.add(i); uj.add(j); pairs.append((fl[i], pl[j]))
        elif len(fl) == len(pl): pairs += list(zip(fl, pl))
        elif len({f[1:] for f in fl}) == 1: pairs += [(fl[0], p) for p in pl]   # Figma 쪽이 모두 같은 색이면 프로토타입 각각과
        elif len({p[1:] for p in pl}) == 1: pairs += [(f, pl[0]) for f in fl]
    issues = {}
    for f, p in pairs:
        t, ftc, fbc, fcls, fsc = f; _, ptc, pbc, pcls, psc, pk = p
        kind = element_kind(pk, fcls, pcls)
        chk = []
        if fbc and pbc: chk.append(('배경색', fbc, pbc))
        if ftc and ptc and not re.match(r'^\s*[●•·◆■▪︎]', t): chk.append(('글자색', ftc, ptc))   # 옛 색 캐시: 글자색 섞인 문구는 첫 글자 색 — 앞 상태 점(●)이면 글자색 비교 안 함
        if (fsc or psc) and min(fcls or 9, pcls or 9) <= 2:   # 칩·버튼·입력 크기 상자의 테두리
            if fsc and psc: chk.append(('테두리색', fsc, psc))
            elif fbc and pbc and delta_e(fsc or fbc, psc or pbc) > tol: chk.append(('테두리 있음/없음', fsc or '없음', psc or '없음'))
        for typ, a, b in chk:
            if typ == '테두리 있음/없음':
                d = round(delta_e(a if a != '없음' else fbc, b if b != '없음' else pbc), 1)
            else:
                d = round(delta_e(a, b), 1)
                if d <= tol: continue
            kk = (typ, a, b, kind)
            if kk not in issues: issues[kk] = {'type': typ, 'kind': kind, 'figma': a, 'proto': b, 'd': d, 'label': t, 'labels': []}
            issues[kk]['labels'].append(t)
    return {'issues': list(issues.values()), 'pairs': len(pairs), 'dark': False}

def main():
    from playwright.sync_api import sync_playwright
    html_uri = pathlib.Path(ARGS.html).resolve().as_uri()
    results, nodesign, oneside = [], [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pages = {}
        for vp in ('pc', 'mo'):
            pg = b.new_page(viewport={'width': 1800 if vp == 'pc' else 700, 'height': 1000})
            pg.add_init_script("localStorage.setItem('tm-full-proto', JSON.stringify({lang:'en',vp:'%s',auth:'s4',design:true}))" % vp)
            pg.goto(html_uri + '#landing.main/normal'); pg.wait_for_timeout(1200)
            pages[vp] = pg
        style_pages = {}
        def style_page(vp):
            """색 측정용: 문구 대조 페이지와 같은 크기 · 움직임 줄이기(진입 애니메이션 없이 최종 상태)"""
            if vp not in style_pages:
                sp = b.new_page(viewport={'width': 1800 if vp == 'pc' else 700, 'height': 1000}, reduced_motion='reduce')
                sp.add_init_script("localStorage.setItem('tm-full-proto', JSON.stringify({lang:'en',vp:'%s',auth:'s4',design:true}))" % vp)
                sp.goto(html_uri + '#landing.main/normal'); sp.wait_for_timeout(1200)
                style_pages[vp] = sp
            return style_pages[vp]
        geo_pages = {}
        def geo_page(vp, w):
            """위치·크기 대조용: 뷰포트 폭 = Figma 프레임 폭, 목록판·상단 바 숨김"""
            k = (vp, int(w))
            if k not in geo_pages:
                gp = b.new_page(viewport={'width': int(w), 'height': 1000}, reduced_motion='reduce')   # 카운트업 등 진행 중 값으로 재지 않게(움직임 줄이기 = 최종 값)
                gp.add_init_script("localStorage.setItem('tm-full-proto', JSON.stringify({lang:'en',vp:'%s',auth:'s4',design:true}))" % vp)
                gp.goto(html_uri + '#landing.main/normal'); gp.wait_for_timeout(1200)
                gp.add_style_tag(content=':root{--pt-bar-h:0px}#pt{display:block;height:auto}#pt-side,#pt-bar{display:none}#pt-main{height:auto;display:block}'
                                         '#pt-stage{overflow:visible;padding:0;background:#fff}.pt-frame{box-shadow:none;margin:0}.pt-frame.vp-pc{min-width:0}')
                geo_pages[k] = gp
            return geo_pages[k]
        reg = pages['pc'].evaluate("() => ({groups: R.groups.map(g => ({id: g.id, label: g.label, order: g.order})), "
                                   "screens: R.screens.map(s => ({id: s.id, group: s.group, title: s.title, route: s.route || '', doc: !!s.doc, "
                                   "states: s.states.map(t => ({id: t.id, label: t.label, figma: t.figma}))}))})")
        for sc in reg['screens']:
            if not sc['id'].startswith(ARGS.prefix) or sc['doc']: continue
            for st in sc['states']:
                f = st['figma']
                fig = {'pc': f if isinstance(f, str) else (f or {}).get('pc'), 'mo': None if isinstance(f, str) else (f or {}).get('mo')}
                if not fig['pc'] and not fig['mo']:
                    nodesign.append({'screen': sc['id'], 'state': st['id'], 'label': st['label'], 'group': sc['group']}); continue
                for vp in ('pc', 'mo'):
                    nid = fig[vp]
                    if not nid:
                        oneside.append({'screen': sc['id'], 'state': st['id'], 'label': st['label'], 'missing_vp': vp, 'has': fig['pc'] or fig['mo'], 'group': sc['group']})
                        continue
                    fsc = next((x for x in EXC.get('figmaScope', []) if sc['id'] == x['scope'] or (x['scope'].endswith('.') and sc['id'].startswith(x['scope']))), None)
                    fs = figma_side(nid, re.compile(fsc['match'], re.I) if fsc else None, keep_shell=sc['id'].startswith('cmn.'))
                    if fs['src'] == '정밀' and not sc['id'].startswith('cmn.'):   # 셸 종류 표시가 없는 덤프 → 좌표로 GNB·푸터 영역 문구를 뺀다
                        fs['generic'] += drop_shell(fs, nid, vp)
                    lang ='ko' if hangul_ratio([x['t'] for x in fs['texts']]) > 0.5 else 'en'
                    if lang == 'en':   # 영문 화면 안의 국문 = 설계 메모·상태 카드 라벨(화면 문구 아님)
                        ann = [x for x in fs['texts'] if re.search(r'[가-힣]', x['t'])]
                        fs['texts'] = [x for x in fs['texts'] if not re.search(r'[가-힣]', x['t'])]
                        fs['generic'] += len(ann)
                    full = fs['src'] == '정밀' and screen_sized(fs['w'], fs['h'], vp) or (fs['src'] == '색인' and screen_sized(fs['w'], fs['h'], vp))
                    if fs.get('overlay'): full = False   # 배경 위 모달 프레임 → 프로토타입도 모달만
                    scope_overlay = fs['src'] in ('정밀', '색인') and not full
                    with_shell = sc['id'].startswith('cmn.')
                    r = pages[vp].evaluate(EXTRACT_JS, [sc['id'], st['id'], vp, lang, scope_overlay, with_shell])
                    P = r['items']
                    col = None
                    if nid in STYLE and not r.get('err'):   # 색: 같은 렌더(같은 범위)에서 문구별 겉보기 색을 잰다
                        spg = style_page(vp)   # 움직임 줄이기 페이지: 스크롤 진입·카운트업 애니메이션 전(불투명도 0) 상태로 재지 않게 최종 상태에서
                        spg.evaluate(EXTRACT_JS, [sc['id'], st['id'], vp, lang, scope_overlay, with_shell])
                        ps = spg.evaluate(STYLE_JS, [scope_overlay, with_shell, lang])
                        b0 = ps.get('bg')
                        ps['bgHex'] = '#%02x%02x%02x' % tuple(int(round(v)) for v in b0[:3]) if b0 and b0[3] > 0.5 else '#ffffff'
                        col = color_compare(nid, ps, vp, lang, with_shell, ARGS.color_tol)
                        if col:
                            cx = [(i, color_rule(sc['id'], st['id'], vp, i)) for i in col['issues']]
                            col['issues'] = [i for i, ru in cx if not ru]; col['excepted'] = [dict(i, rule=ru['id']) for i, ru in cx if ru]
                    geo = None
                    # 바텀시트: 배경 위 프레임이라도 화면 크기 프레임에 화면 폭 카드가 프레임 아래 끝에 붙어 있으면 위치를 잰다.
                    #   프로토타입 시트는 뷰포트 아래(고정 배치)에 붙으므로 뷰포트 높이를 Figma 프레임 높이로 맞춘 뒤 잰다
                    fgm = GEOM.get(nid)
                    bsheet = bool(fgm and PRECISE.get(nid, {}).get('overlay') and screen_sized(fgm['w'], fgm['h'], vp) and
                                  any(e[0] == 'card' and e[2] <= 1 and e[4] >= fgm['w'] - 2 and e[3] > 0 and abs(e[3] + e[5] - fgm['h']) <= 2 for e in fgm['els']))
                    if nid in GEOM and not r.get('err') and (not PRECISE.get(nid, {}).get('overlay') or bsheet):   # 배경 위 모달 프레임(바텀시트 제외)은 뒤 화면과 겹쳐 짝이 틀어지므로 뺀다
                        gpage = geo_page(vp, GEOM[nid]['w'] if screen_sized(GEOM[nid]['w'], GEOM[nid]['h'], vp) else (1440 if vp == 'pc' else 375))   # 컴포넌트 크기 프레임은 화면 폭(1440·375)에서 그 요소만 잰다
                        if bsheet: gpage.set_viewport_size({'width': int(fgm['w']), 'height': int(fgm['h'])})
                        gpage.evaluate(EXTRACT_JS, [sc['id'], st['id'], vp, lang, False, with_shell])
                        gpage.wait_for_timeout(50)
                        g_scope = not screen_sized(GEOM[nid]['w'], GEOM[nid]['h'], vp)
                        pgm = gpage.evaluate(GEOM_JS, [g_scope, with_shell, bsheet])
                        if bsheet: gpage.set_viewport_size({'width': int(fgm['w']), 'height': 1000})
                        gi, npair, ncard = geom_compare(GEOM[nid], pgm, ARGS.geom_tol, None if with_shell else vp)
                        geo = {'issues': gi, 'pairs': npair, 'cards': ncard, 'fw': GEOM[nid]['w'], 'pw': pgm['fw'], 'scope': g_scope}
                        gx = [(i, geom_rule(sc['id'], st['id'], vp, i)) for i in gi]
                        geo['issues'] = [i for i, r in gx if not r]; geo['excepted'] = [dict(i, rule=r['id']) for i, r in gx if r]
                    # 「추가」를 판정할 수 있는 종류: Figma 쪽에 그 종류가 인스턴스로 가려져 있지 않을 때만
                    op = fs['opaque']
                    if fs['src'] == '정밀': allow = {'text', 'button', 'chip', 'tab', 'input', 'badge'}
                    elif fs['src'] in ('보정', '없음'): allow = set()
                    else:
                        allow = set()
                        if not op['content']: allow |= {'text', 'badge'}
                        for k in ('button', 'chip', 'tab', 'input'):
                            if not op[k] and not op['content']: allow.add(k)
                    if not full and not r['scoped']: allow = set()   # 부분 프레임인데 프로토타입 범위를 못 좁힘 → 누락만
                    cmpd = compare(fs['texts'], P, allow) if fs['found'] else {'nF': 0, 'nP': 0, 'matched': 0, 'missing': [], 'added': [], 'unverifiable': [], 'diff': []}
                    # 예외 적용
                    exc = []
                    def keep(items, typ):
                        o = []
                        for x in items:
                            ru = find_rule(sc['id'], st['id'], vp, typ, x['t'] if typ == 'missing' else None, x['t'] if typ == 'added' else None)
                            (exc.append({'type': typ, 't': x['t'], 'rule': ru['id']}) if ru else o.append(x))
                        return o
                    cmpd['missing'] = keep(cmpd['missing'], 'missing')
                    cut = frame_cut(fs, nid, vp) if full and not r.get('scoped') and not sc['id'].startswith('cmn.') else None   # 공통 셸 프레임은 셸 자체가 대상
                    below = [x for x in cmpd['added'] if cut is not None and x.get('y') is not None and x['y'] >= cut]
                    cmpd['added'] = keep([x for x in cmpd['added'] if x not in below], 'added')
                    dd = []
                    for fx, px, ratio in cmpd['diff']:
                        ru = find_rule(sc['id'], st['id'], vp, 'diff', fx['t'], px['t'])
                        (exc.append({'type': 'diff', 't': f"{fx['t']} ⇄ {px['t']}", 'rule': ru['id']}) if ru else dd.append({'figma': fx['t'], 'proto': px['t'], 'ratio': ratio, 'kind': fx['kind']}))
                    cmpd['diff'] = dd
                    results.append({'screen': sc['id'], 'group': sc['group'], 'title': sc['title'], 'state': st['id'], 'label': st['label'], 'vp': vp,
                                    'node': nid, 'src': fs['src'], 'node_name': fs['name'], 'found': fs['found'], 'fig_hidden': fs['hidden'],
                                    'full': bool(full), 'scoped': r.get('scoped'), 'lang': lang, 'auth': r.get('auth'), 'render_err': r.get('err'),
                                    'opaque': dict(op), 'generic': fs['generic'], 'replaced': fs['replaced'], 'allow_added': sorted(allow),
                                    'nF': cmpd['nF'], 'nP': cmpd['nP'], 'matched': cmpd['matched'],
                                    'missing': [{'t': x['t'], 'kind': x['kind']} for x in cmpd['missing']],
                                    'added': [{'t': x['t'], 'kind': x['kind']} for x in cmpd['added']], 'below_frame': len(below), 'frame_cut': cut,
                                    'unverifiable': len(cmpd['unverifiable']), 'diff': cmpd['diff'], 'excepted': exc, 'geom': geo, 'color': col,
                                    'scope_overlay': bool(scope_overlay)})
        # 상위 문제 캡처
        # 상위 문제: 누락 + 다름 우선(추가는 동점 정리용), 같은 Figma 노드는 한 번만
        top, seen_nodes = [], set()
        for x in sorted([x for x in results if x['missing'] or x['diff'] or x['added']],
                        key=lambda x: (-(len(x['missing']) + len(x['diff']) + 0.1 * len(x['added'])), x['screen'], x['state'])):
            sig = (x['screen'], frozenset(m['t'] for m in x['missing']) | frozenset(d['figma'] for d in x['diff']))
            if x['node'] in seen_nodes or sig in seen_nodes: continue
            seen_nodes.add(x['node']); seen_nodes.add(sig); top.append(x)
            if len(top) >= ARGS.top: break
        for x in top:
            xs = {m['t'] for m in x['missing']} | {d['figma'] for d in x['diff']}
            x['same_node'] = [f"{y['screen']}:{y['state']}" + ('' if y['vp'] == x['vp'] else f"({'PC' if y['vp'] == 'pc' else '모바일'})") for y in results
                              if y is not x and (y['node'] == x['node'] or (y['screen'] == x['screen'] and xs and xs == ({m['t'] for m in y['missing']} | {d['figma'] for d in y['diff']})))]
        shots = {}
        if not ARGS.no_shots and top:
            imgdir = REPORTS / IMG_DIR_NAME; imgdir.mkdir(exist_ok=True)
            for old in imgdir.glob('p_*.jpg'): old.unlink()   # 지난 실행의 캡처(이번 상위 목록에 없는 것) 정리
            for x in top:
                pg = pages[x['vp']]
                pg.evaluate(EXTRACT_JS, [x['screen'], x['state'], x['vp'], x['lang'], False, True])
                pg.add_style_tag(content='#pt{display:block;height:auto}#pt-side,#pt-bar{display:none}#pt-main{height:auto;display:block}#pt-stage{overflow:visible;padding:0;background:#fff}.pt-frame{box-shadow:none;margin:0}')
                pg.wait_for_timeout(150)
                box = pg.locator('#pt-frame').bounding_box()
                if not box: continue
                fn = f"p_{x['screen'].replace('.', '-')}_{x['state']}_{x['vp']}.jpg"
                pg.screenshot(path=str(imgdir / fn), clip={'x': box['x'], 'y': box['y'], 'width': box['width'],
                              'height': min(box['height'], 2400 if x['vp'] == 'pc' else 1800)}, full_page=True, type='jpeg', quality=70)
                shots[(x['screen'], x['state'], x['vp'])] = f'{IMG_DIR_NAME}/{fn}'
        # 위치·크기 상위 문제: 같은 Figma 노드는 한 번만, 가장 큰 어긋남이 있는 카드 둘레를 잘라 찍는다
        gtop = geom_top(results)
        if not ARGS.no_shots and gtop:
            imgdir = REPORTS / IMG_DIR_NAME; imgdir.mkdir(exist_ok=True)
            for old in imgdir.glob('g_*_proto.jpg'): old.unlink()
            for i, (x, iss) in enumerate(gtop, 1):
                pg = geo_page(x['vp'], x['geom']['fw'])
                pg.evaluate(EXTRACT_JS, [x['screen'], x['state'], x['vp'], x['lang'], False, x['screen'].startswith('cmn.')])
                pg.wait_for_timeout(150)
                o = pg.evaluate("(so) => { const fr = document.getElementById('pt-frame'); let root = fr; if (so) { const s = fr.querySelector('.modal, .dialog, .sheet, .toast') || fr.querySelector('.scrim'); if (s) root = s; } const r = root.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; }", x['geom']['scope'])
                box = iss.get('pcard') or iss['proto']
                pad = 24
                clip = {'x': max(0, o[0] + box[0] - pad), 'y': max(0, o[1] + box[1] - pad), 'width': box[2] + pad * 2, 'height': min(box[3] + pad * 2, 1600)}
                fn = f"g_{i:02d}_proto.jpg"
                try:
                    pg.screenshot(path=str(imgdir / fn), clip=clip, full_page=True, type='jpeg', quality=80)
                    x['geom']['shot'] = f'{IMG_DIR_NAME}/{fn}'
                except Exception as e:
                    print('기하 캡처 실패', x['screen'], x['state'], e)
        b.close()
    return reg, results, nodesign, oneside, top, shots

# ───────────────────────── 보고서 ─────────────────────────
def cell(s):
    return (s or '').replace('|', '／').replace('\n', ' ')

def flink(nid):
    return f'[{nid}]({FIG_URL}{nid.replace(":", "-")})' if nid and re.match(r'^\d+:\d+$', nid) else (nid or '-')

KIND_KO = {'text': '', 'button': '[버튼] ', 'chip': '[칩] ', 'tab': '[탭] ', 'input': '[입력] ', 'badge': '[배지] '}

def joinlist(items, cap=10):
    s = [f"{KIND_KO.get(x['kind'], '')}`{cell(x['t'])[:90]}`" for x in items[:cap]]
    if len(items) > cap: s.append(f'외 {len(items) - cap}')
    return ' · '.join(s)

def _r(r): return f'({r[0]},{r[1]}) {r[2]}×{r[3]}'

def geom_section(results):
    gx = [x for x in results if x.get('geom')]
    L = ['## 5. 위치·크기 대조', '',
         f'Figma 좌표 캐시 `ref/figma_geom.json`(주요 흐름 대표 상태 {len(GEOM)}노드)에 있는 상태×뷰만 대조합니다. 프로토타입은 같은 상태를 디자인 보기로 렌더해 프레임(모달 프레임이면 모달 상자) 원점 기준 rect를 잽니다. 허용 오차 {ARGS.geom_tol:g}px.', '',
         '| 비교 | 짝 짓는 법 | 무엇을 봄 |', '|---|---|---|',
         '| 버튼·칩·탭·입력 | 라벨이 같은 것(양쪽 같은 개수일 때 위→아래 순서) | 폭·높이 |',
         '| 카드(모서리 둥근 채운 상자) | 안에 든 짝지은 문구가 가장 많이 겹치는 것 | 폭·높이 |',
         '| 카드 안 요소 | 가장 안쪽 카드 기준 | 왼쪽 여백 · 세로 위치(문구는 중심, 버튼은 위 모서리) · 버튼은 오른쪽 여백도(예: 버튼이 카드 오른쪽 끝에 붙었는가) · 위아래 이웃 요소의 중심 사이 거리(요소 간격) |',
         '| 카드 밖 문구 | 문구가 같은 것 | 가로 위치만(왼·가운데·오른쪽 중 가까운 기준). 세로 위치는 위쪽 구성 차이가 누적되므로 보지 않음 |', '',
         '> 한계: 글자 폭은 글꼴 렌더링 차이가 있어 문구의 폭은 보지 않습니다. 배경 화면 위에 모달을 그린 Figma 프레임은 뒤 화면 요소와 겹쳐 짝이 틀어지므로 대조하지 않습니다. 같은 라벨이 양쪽 개수가 다르면 짝을 짓지 않습니다. Figma 프레임 폭과 프로토타입 프레임 폭이 다르면 표의 「폭」 열에 함께 적습니다.', '']
    if not gx:
        return L + ['대조한 상태×뷰 없음(좌표 캐시 없음 또는 `--no-geom`).', '']
    cnt = collections.Counter(i['type'] for x in gx for i in x['geom']['issues'])
    L += ['| 항목 | 값 |', '|---|---|',
          f'| 대조한 상태×뷰 | {len(gx)} |',
          f'| 짝지은 요소 · 카드 | {sum(x["geom"]["pairs"] for x in gx)} · {sum(x["geom"]["cards"] for x in gx)} |',
          f'| 어긋남(>{ARGS.geom_tol:g}px) | **{sum(cnt.values())}** — ' + ' · '.join(f'{k} {v}' for k, v in cnt.most_common()) + ' |',
          f'| 그중 40px 넘음 | {sum(1 for x in gx for i in x["geom"]["issues"] if abs(i["d"]) > 40)} — 대개 여백이 아니라 배치 구조가 다름(다른 열·다른 카드 안에 있음). 표에 「배치 다름」으로 표시 |', '']
    top = geom_top(results)
    L += [f'### 5.1 상위 문제 {len(top)}건', '', '어긋남 크기(요소당 최대 40px로 잘라 합산) 큰 순, 같은 Figma 프레임은 한 번만. 대표 이슈 = 여백·간격 이슈 중 가장 큰 것.', '',
          '| # | 화면:상태 | 뷰 | Figma | 폭(Figma/프로토) | 이슈 수 | 대표 이슈 |', '|---|---|---|---|---|---|---|']
    for i, (x, iss) in enumerate(top, 1):
        fv = f" {iss['fv']}→{iss['pv']}px" if 'fv' in iss else ''
        L.append(f"| {i} | `{x['screen']}:{x['state']}` {cell(x['label'])} | {'PC' if x['vp'] == 'pc' else '모바일'} | {flink(x['node'])} | {x['geom']['fw']}/{x['geom']['pw']} | {len(x['geom']['issues'])} | {iss['type']} `{cell(iss['label'])[:40]}`{fv} (Δ{iss['d']:+}{' · 배치 다름' if abs(iss['d']) > 40 else ''}) |")
    L.append('')
    for i, (x, iss) in enumerate(top, 1):
        fimg = f'{IMG_DIR_NAME}/g_{i:02d}_figma.jpg'
        has_f = (REPORTS / fimg).exists()
        pimg = x['geom'].get('shot')
        L += [f"#### 5.1.{i} `{x['screen']}:{x['state']}` · {'PC' if x['vp'] == 'pc' else '모바일'} — {iss['type']} `{cell(iss['label'])[:50]}`", '',
              '| 프로토타입 | Figma |', '|---|---|',
              f"| {('![프로토타입](' + pimg + ')') if pimg else '(캡처 생략)'} | {('![Figma](' + fimg + ')') if has_f else 'Figma 캡처 없음'} |", '',
              '| 구분 | 대상 | Figma | 프로토타입 | Δ |', '|---|---|---|---|---|']
        for it in sorted(x['geom']['issues'], key=lambda i: (abs(i['d']) > 40, -abs(i['d'])))[:12]:   # 여백 차이 먼저, 배치 다름은 뒤로
            fv = f"{it['fv']}px" if 'fv' in it else _r(it['figma'])
            pv = f"{it['pv']}px" if 'pv' in it else _r(it['proto'])
            L.append(f"| {it['type']}{' · 배치 다름' if abs(it['d']) > 40 else ''} | `{cell(it['label'])[:50]}` | {fv} | {pv} | {it['d']:+} |")
        if len(x['geom']['issues']) > 12: L.append(f"| … | 외 {len(x['geom']['issues']) - 12}건 | | | |")
        L.append('')
    L += ['### 5.2 상태×뷰별 어긋남', '', '| 화면:상태 | 뷰 | Figma | 짝 | 어긋남 | 유형 |', '|---|---|---|---|---|---|']
    for x in sorted(gx, key=lambda x: (x['screen'], x['state'], x['vp'])):
        c = collections.Counter(i['type'] for i in x['geom']['issues'])
        L.append(f"| `{x['screen']}:{x['state']}` | {'PC' if x['vp'] == 'pc' else '모바일'} | {flink(x['node'])} | {x['geom']['pairs']} | {len(x['geom']['issues'])} | " + (' · '.join(f'{k} {v}' for k, v in c.most_common()) or '—') + ' |')
    L.append('')
    return L

COLOR_MD = REPORTS / '프로토타입_Figma_색상대조.md'
COLOR_PRIO = {'배지': 1, '칩': 1, '칩·배지': 1, '버튼': 2, '탭': 3, '입력': 3, '컨트롤': 4, '문구': 5}

def css_tokens():
    """src/00-core.css :root 색 토큰 → {흰 바탕 위 겉보기 '#rrggbb': [토큰 이름]} — 프로토타입 색이 어느 토큰인지(없으면 하드코딩) 원인 힌트"""
    out = collections.defaultdict(list)
    try:
        css = io.open(ROOT / 'src' / '00-core.css', encoding='utf-8').read()
    except OSError:
        return out
    m = re.search(r':root\{(.*?)\n\}', css, re.S)
    for name, val in re.findall(r'(--[\w-]+):\s*([^;]+);', m.group(1) if m else ''):
        val = val.strip()
        h = re.fullmatch(r'#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})', val)
        if h:
            x = h.group(1); x = ''.join(c * 2 for c in x) if len(x) == 3 else x
            out['#' + x.lower()].append(name); continue
        r = re.fullmatch(r'rgba?\(([^)]+)\)', val)
        if r:
            v = [float(t) for t in re.split(r'[ ,/]+', r.group(1).strip()) if t]
            a = v[3] if len(v) > 3 else 1
            out['#%02x%02x%02x' % tuple(int(round(c * a + 255 * (1 - a))) for c in v[:3])].append(name)
    return out

def write_color_report(reg, results):
    groups = {g['id']: g for g in reg['groups']}
    titles = {s['id']: s['title'] for s in reg['screens']}
    cx = [x for x in results if x.get('color')]
    dark = [x for x in cx if x['color'].get('dark')]
    tok = css_tokens()
    tokname = lambda h: ' · '.join(f'`{t}`' for t in tok.get((h or '').lower(), [])) or ''
    # 같은 Figma 노드·뷰에서 같은 색 쌍은 한 줄(여러 상태가 같은 프레임을 쓰면 상태를 모아 적음)
    rows = {}
    for x in cx:
        for i in x['color']['issues']:
            k = (x['node'], x['vp'], i['type'], i['kind'], i['figma'], i['proto'])
            r = rows.setdefault(k, {'x': x, 'i': i, 'states': [], 'labels': []})
            r['states'].append(f"{x['screen']}:{x['state']}")
            r['labels'] += i['labels']
    rows = sorted(rows.values(), key=lambda r: (COLOR_PRIO.get(r['i']['kind'], 9), r['i']['kind'], r['i']['type'] == '글자색', -r['i']['d'], r['x']['screen']))
    exc = [(x, e) for x in cx for e in x['color'].get('excepted', [])]
    tcnt = collections.Counter(r['i']['type'] for r in rows); kcnt = collections.Counter(r['i']['kind'] for r in rows)
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    smeta = json.load(io.open(ARGS.style_cache, encoding='utf-8')) if os.path.exists(ARGS.style_cache) else {}
    stale = sum(1 for v in STYLE.values() if v.get('stale'))
    L = ['# 프로토타입 ↔ Figma 색상 대조', '',
         '| 항목 | 내용 |', '|---|---|',
         f'| 생성 | {now} · `python -I _프로토타입_전체/tools/figma-diff.py` 전체 실행 (스크립트가 이 문서를 통째로 다시 씁니다) |',
         f'| 프로토타입 | `_프로토타입_전체/{pathlib.Path(ARGS.html).name}` — 상태마다 디자인 보기로 렌더(문구 대조와 같은 화면 · 같은 범위) |',
         f'| Figma 기준 | 색 캐시 `ref/figma_style.json` {len(STYLE)}노드({smeta.get("fetched", "")} 수신, `tools/figma-text-dump.js` STYLE 모드). 그중 {stale}노드는 문구 캐시가 옛 덤프라 문구별 해시로 순서를 맞춤(캐시에 없는 새 문구는 색 대조에서 빠짐) |',
         f'| 비교 | 같은 문구끼리 짝(문구 대조와 같은 대조 키)지어 **글자색 · 바로 뒤 배경색 · 칩·버튼·입력 크기(높이 80 이하) 상자의 테두리색**을 비교. 색은 흰 바탕 위에 덮인 상자를 그리기 순서대로 합성한 **겉보기 색**(채움·요소 불투명도 반영) · 차이 = ΔE2000, **{ARGS.color_tol:g} 넘으면 「색 다름」** |',
         f'| 예외 | `tools/figma-diff-exceptions.json`의 `type: "color"` 규칙(결정·REQ 근거가 있는 요소만) — 적용 {len(exc)}건 |',
         '', '## 1. 요약', '',
         '| 항목 | 값 |', '|---|---|',
         f'| 색 대조한 상태×뷰 | {len(cx) - len(dark)} (Figma 다크 프레임 {len(dark)}건은 프로토타입에 다크 모드가 없어 건너뜀) |',
         f'| 짝지은 문구 | {sum(x["color"]["pairs"] for x in cx)} |',
         f'| **색 다름** (같은 Figma 프레임·뷰·색 쌍은 한 줄) | **{len(rows)}** — ' + ' · '.join(f'{k} {v}' for k, v in tcnt.most_common()) + ' |',
         f'| 요소별 | ' + ' · '.join(f'{k} {v}' for k, v in sorted(kcnt.items(), key=lambda kv: COLOR_PRIO.get(kv[0], 9))) + ' |',
         f'| 뚜렷(ΔE 15 넘음) | {sum(1 for r in rows if r["i"]["d"] > 15)} |', '',
         '### 읽는 법', '',
         '| 구분 | 뜻 |', '|---|---|',
         '| 배경색 | 그 문구 바로 뒤의 겉보기 색(칩·배지·버튼이면 그 채움) |',
         '| 글자색 | 문구의 겉보기 색(글자 불투명도 · 요소 불투명도를 배경 위에 합성) |',
         '| 테두리색 · 테두리 있음/없음 | 칩·버튼·입력 크기 상자의 네 변 테두리. 한쪽만 있으면 「있음/없음」(ΔE는 테두리 색 ↔ 배경 색) |',
         '| 요소 | 프로토타입 요소 역할(배지 · 칩 · 버튼 · 탭 · 입력). 역할이 없으면 상자 크기로 칩·배지(높이 32·폭 240 이하) · 컨트롤(높이 64 이하) · 문구 |',
         '| 프로토타입 토큰 | 프로토타입 색과 같은 `src/00-core.css` 토큰. 비어 있으면 토큰 밖 하드코딩 색(공통 원인 찾기 힌트) |', '']
    # 2. 공통 원인 후보: 같은 색 쌍이 여러 화면에 반복
    pairs = collections.defaultdict(lambda: {'n': 0, 'screens': set(), 'kinds': collections.Counter(), 'labels': collections.Counter()})
    for r in rows:
        p = pairs[(r['i']['type'], r['i']['figma'], r['i']['proto'])]
        p['n'] += 1; p['screens'] |= {s.split(':')[0] for s in r['states']}; p['kinds'][r['i']['kind']] += 1
        for lb in dict.fromkeys(r['labels']): p['labels'][lb] += 1
    rep = sorted([(k, v) for k, v in pairs.items() if len(v['screens']) >= 2], key=lambda kv: (-len(kv[1]['screens']), -kv[1]['n']))
    L += [f'## 2. 공통 원인 후보 — 같은 색 쌍이 2개 화면 이상에 반복 ({len(rep)})', '',
          '같은 Figma 색 → 같은 프로토타입 색이 여러 화면에서 나오면 공통 컴포넌트·토큰 한 곳이 원인일 가능성이 큽니다.', '',
          '| # | 구분 | Figma | 프로토타입 | 프로토타입 토큰 | 화면 수 | 행 수 | 요소 | 대표 문구 |', '|---|---|---|---|---|---|---|---|---|']
    for n, ((typ, a, b), v) in enumerate(rep[:40], 1):
        L.append(f"| {n} | {typ} | `{a}` | `{b}` | {tokname(b) or '(토큰 밖)'} | {len(v['screens'])} | {v['n']} | " + ' · '.join(f'{k} {c}' for k, c in v['kinds'].most_common()) + ' | ' + ' · '.join(f'`{cell(t)[:30]}`' for t, _ in v['labels'].most_common(4)) + ' |')
    if len(rep) > 40: L.append(f'| … | 외 {len(rep) - 40} | | | | | | | |')
    L.append('')
    # 2-1. 사람이 확인한 공통 원인(tools/figma-color-notes.md — 스크립트가 다시 써도 남도록 별도 파일)
    notes = TOOLS / 'figma-color-notes.md'
    if notes.exists():
        L += io.open(notes, encoding='utf-8').read().rstrip().splitlines() + ['']
    # 3. 우선순위 목록
    L += [f'## 3. 색 다름 목록 ({len(rows)}) — 칩·배지 → 버튼 → 탭·입력 → 컨트롤 → 문구 순, 같은 순위는 ΔE 큰 순', '']
    cur = None
    for r in rows:
        k = r['i']['kind']
        if k != cur:
            cur = k
            L += ['', f'### {k}', '', '| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |', '|---|---|---|---|---|---|---|---|---|']
        st = list(dict.fromkeys(r['states']))
        head = f"`{st[0]}`" + (f" 외 {len(st) - 1}" if len(st) > 1 else '')
        lb = list(dict.fromkeys(r['labels']))
        L.append(f"| {head} | {'PC' if r['x']['vp'] == 'pc' else '모바일'} | {flink(r['x']['node'])} | " + ' · '.join(f'`{cell(t)[:40]}`' for t in lb[:3]) + (f' 외 {len(lb) - 3}' if len(lb) > 3 else '') +
                 f" | {r['i']['type']} | `{r['i']['figma']}` | `{r['i']['proto']}` | {r['i']['d']}{' 뚜렷' if r['i']['d'] > 15 else ''} | {tokname(r['i']['proto']) if r['i']['proto'].startswith('#') else ''} |")
    L.append('')
    # 4. 화면 묶음별
    by = collections.defaultdict(lambda: collections.Counter())
    for r in rows:
        by[r['x']['group']][r['i']['type']] += 1
    L += ['## 4. 화면 묶음별 건수', '', '| 묶음 | 색 다름 | 구분 |', '|---|---|---|']
    for gid in sorted(by, key=lambda g: groups.get(g, {}).get('order', 999)):
        L.append(f"| {groups.get(gid, {}).get('label', gid)} | {sum(by[gid].values())} | " + ' · '.join(f'{k} {v}' for k, v in by[gid].most_common()) + ' |')
    L.append('')
    if dark:
        L += [f'## 5. Figma 다크 프레임이라 건너뜀 ({len(dark)})', '', '| 화면:상태 | 뷰 | Figma 노드 |', '|---|---|---|']
        L += [f"| `{x['screen']}:{x['state']}` | {'PC' if x['vp'] == 'pc' else '모바일'} | {flink(x['node'])} |" for x in dark]
        L.append('')
    if exc:
        L += ['## 6. 예외로 뺀 것', '', '| 화면:상태 | 뷰 | 규칙 | 구분 | 문구 | Figma | 프로토타입 |', '|---|---|---|---|---|---|---|']
        L += [f"| `{x['screen']}:{x['state']}` | {'PC' if x['vp'] == 'pc' else '모바일'} | {e['rule']} | {e['type']} | `{cell(e['label'])[:40]}` | `{e['figma']}` | `{e['proto']}` |" for x, e in exc]
        L.append('')
    L += ['## 7. 측정 방법과 한계', '',
          '| 항목 | 내용 |', '|---|---|',
          '| Figma 쪽 | 보이는 문구마다(문구 대조와 같은 규칙 — 숨김 · 불투명도 0 · 잘림 · 가림 · 설계 메모 제외) 그 문구 중심을 덮는 FRAME·INSTANCE·COMPONENT·RECTANGLE의 단색 채움을 그리기 순서대로 흰 바탕 위에 합성. 채움 불투명도 × 누적 레이어 불투명도. 이미지·그라데이션 위 = 알 수 없음(비교 안 함) |',
          '| 프로토타입 쪽 | 같은 상태를 문구 대조와 같은 범위(모달 프레임이면 모달)로 렌더한 뒤, 문구를 가진 요소마다 그 중심을 덮는 칠한 요소(배경색 · 배경 이미지 · 네 변 테두리)를 문서 순서대로 합성. 입력 칸은 placeholder(::placeholder 색)·값. 테두리 선 위에 걸친 글자(입력 칸 윗변의 라벨)는 그 테두리 상자 안으로 봄 |',
          '| 짝 | 대조 키가 같은 문구끼리. 양쪽 개수가 같으면 순서대로(Figma = 레이어 순서, 프로토타입 = 위→아래), 다르면 한쪽 색이 모두 같을 때만 그 색과 비교 |',
          '| 다크 모드 | 프로토타입에 다크 모드가 없어 Figma 프레임 배경이 어두우면(L* 40 미만) 건너뜀 |',
          '| 한계 | 숫자·금액·거래소 이름 같은 표본 값과 3글자 미만 문구는 짝이 모호해 뺌. 그림자·블러·혼합 모드는 보지 않음. 아이콘 색은 문구가 아니라 대상 밖 |', '',
          '## 8. 실행 방법', '',
          '| 할 일 | 명령 (`_프로토타입_전체/`에서) |', '|---|---|',
          '| Figma 색 캐시 다시 받기 | `python -I tools/figma-fetch.py --style-ids` → `tools/out/figma-style-dump.js`를 `use_figma`로 실행(끝나지 않으면 `START = next`로 이어서) → 반환 JSON을 한 줄씩 파일에 모아 `python -I tools/figma-fetch.py --merge-style 파일` |',
          '| 전체 대조 + 이 문서 갱신 | `python -I tools/figma-diff.py` (색만 끄기 `--no-color` · 이 문서만 안 쓰기 `--no-color-report` · 허용 오차 `--color-tol 5`) |',
          '| 예외 추가 | `figma-diff-exceptions.json` `rules`에 `{"id","scope","vp","type":"color","label","colorType","figmaColor","reason","ref"}`(`figmaColor` = Figma 쪽 색이 이 값일 때만) — `label` = 문구(또는 `/정규식/i`), `colorType` = 배경색·글자색·테두리색·테두리 있음/없음. **결정 기록·REQ 근거가 있는 요소만** |', '']
    io.open(COLOR_MD, 'w', encoding='utf-8').write('\n'.join(L))
    return len(rows)

def write_report(reg, results, nodesign, oneside, top, shots):
    groups = {g['id']: g for g in reg['groups']}
    screens = [s for s in reg['screens'] if not s['doc'] and s['id'].startswith(ARGS.prefix)]
    n_states = sum(len(s['states']) for s in screens)
    tot = lambda k: sum(len(x[k]) for x in results)
    nF = sum(x['nF'] for x in results); nM = sum(x['matched'] for x in results)
    mis, add, dif = tot('missing'), tot('added'), tot('diff')
    exc = tot('excepted'); unv = sum(x['unverifiable'] for x in results)
    rate = nM / (nM + mis + dif) * 100 if (nM + mis + dif) else 0
    src = collections.Counter(x['src'] for x in results)
    opq = collections.Counter()
    for x in results:
        for k, v in x['opaque'].items():
            if k != 'shell': opq[k] += v
    clean = sum(1 for x in results if not (x['missing'] or x['added'] or x['diff']))
    gx = [x for x in results if x.get('geom')]
    gcnt = collections.Counter(i['type'] for x in gx for i in x['geom']['issues'])
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    L = ['# 프로토타입 ↔ Figma 자동 대조', '',
         '| 항목 | 내용 |', '|---|---|',
         f'| 생성 | {now} · `python -I _프로토타입_전체/tools/figma-diff.py` (스크립트가 이 문서를 통째로 다시 씁니다) |',
         f'| 프로토타입 | `_프로토타입_전체/{pathlib.Path(ARGS.html).name}` — 모든 화면 × 상태 × PC·모바일을 실제 브라우저로 렌더(디자인 보기 · 주석 숨김 · 상태에 맞는 로그인 상태) |',
         f'| Figma 기준 | 상태의 `figma.pc` / `figma.mo` 노드. 문구 출처: 정밀 캐시 `ref/figma_text.json` {"있음 " + str(len(PRECISE)) + "노드" if PRECISE else "없음"} → 오프라인 색인 `ref/figma_pages/*.xml`({INDEX_DATE} 파일 기준) → 색인 이후 수정 `05.리포트/Figma수정결과_*.md` {len(FIX_DOCS)}개(문구 교체 {len(REPL_SCOPED) + len(REPL_GLOBAL)} · 숨김 {len(HIDE)} · 새 프레임 {len(NEW_FRAMES)}) |',
         f'| 예외 | `_프로토타입_전체/tools/figma-diff-exceptions.json` 규칙 {len(EXC.get("rules", []))}개 — 결정 기록으로 의도적으로 다르게 한 것. 결과에서 빼고 8장에 따로 적음 |',
         '', '## 1. 요약', '',
         '| 항목 | 값 |', '|---|---|',
         f'| 화면 · 상태 (문서 화면 제외) | {len(screens)} 화면 · {n_states} 상태 |',
         f'| 대조한 상태×뷰 | **{len(results)}** (Figma 출처: ' + ' · '.join(f'{k} {v}' for k, v in src.most_common()) + ') |',
         f'| 디자인 없음 | 상태 {len(nodesign)} (PC·모바일 모두 없음) · 한쪽 뷰만 있음 {len(oneside)} — 7장 |',
         f'| **일치율** (Figma 문구 기준) | **{rate:.1f}%** — Figma 문구 {nF}개 중 일치 {nM} |',
         f'| **누락** (Figma에만) | **{mis}** |',
         f'| **문구 다름** | **{dif}** |',
         f'| **추가** (프로토타입에만) | **{add}** |',
         f'| 문제 없는 상태×뷰 | {clean} / {len(results)} |',
         f'| 예외로 뺀 건 | {exc} |',
         f'| 위치·크기 (기하 모드) | 대조한 상태×뷰 {len(gx)} · 2px 넘게 어긋난 요소 {sum(len(x["geom"]["issues"]) for x in gx)}건(' + ' · '.join(f'{k} {v}' for k, v in gcnt.most_common()) + ') — 5장 |',
         f'| 색 (색 캐시 {len(STYLE)}노드) | 색 대조한 상태×뷰 {sum(1 for x in results if x.get("color") and not x["color"].get("dark"))} · 색 다름 {sum(len(x["color"]["issues"]) for x in results if x.get("color"))}건(상태×뷰 단위) — `05.리포트/프로토타입_Figma_색상대조.md` |',
         f'| 확인 불가 | Figma 색인에서 내부가 안 보이는 인스턴스 {sum(opq.values())}개(버튼 {opq["button"]} · 칩 {opq["chip"]} · 탭 {opq["tab"]} · 입력 {opq["input"]} · 블록 {opq["content"]}) · 그래서 판정을 보류한 프로토타입 문구 {unv}개 |',
         '', '### 읽는 법', '',
         '| 구분 | 뜻 | 보는 법 |', '|---|---|---|',
         '| 누락 | Figma 프레임에 보이는 문구인데 프로토타입 그 상태에 없음 | 프로토타입에 넣거나, 의도적이면 예외 파일에 근거와 함께 등록 |',
         '| 문구 다름 | 비슷하지만 다른 문구(유사도 0.6 이상 짝) | `Figma` ⇄ `프로토타입` |',
         '| 추가 | 프로토타입에만 있음 | Figma 쪽에 같은 종류의 요소가 인스턴스로 가려져 있으면 판정하지 않고 「확인 불가」로 셈 |',
         '| 제외 | 숫자·금액·날짜·주소·마스킹 ID·거래소 이름 같은 표본 값, Figma의 이름뿐인 레이어(`Button`·`Label`·`Description`·`h6`·`headline (DX-1)` 등), GNB·푸터(공통 셸 화면 `cmn.*`에서만 대조 — 프로토타입은 `header.gnb`·`footer`·`.mo-top`·`.mo-nav`, Figma는 셸 레이어 하위 또는 좌표 캐시의 상단 GNB 띠(PC 64px · 모바일 56px, 상태 표시줄 있으면 +44px)·하단 푸터 영역. 문구·위치 대조 모두) | — |',
         '| 출처 | 정밀 = Figma 실제 문구 · 색인 = 텍스트 레이어 이름(자동 이름 = 문구라서 대부분 맞지만, 이름을 바꾼 레이어는 틀릴 수 있음) · 보정 = 색인 이후 새 프레임이라 수정결과 문서의 문구로만 대조(누락만 판정) | — |',
         '',
         (f'> 정밀 모드: Figma 쪽 문구는 정밀 캐시({PRECISE_META.get("fetched", "")} 수신, {len(PRECISE)}노드 — 인스턴스 안 버튼·칩·탭 라벨까지 실제 문구)를 우선 쓰고, 캐시에 없는 노드만 색인(레이어 이름)으로 대조합니다. 출처별 수는 위 「대조한 상태×뷰」. 색인으로 남은 노드는 인스턴스 내부를 못 봐서 「확인 불가」로 셉니다.'
          if PRECISE else '> 한계: 지금 Figma 쪽은 **색인(레이어 이름)** 기준입니다. 버튼·칩·탭 라벨처럼 컴포넌트 인스턴스 안에 있는 문구는 색인에 없어서 그 부분은 누락을 잡지 못합니다(위 「확인 불가」). 10장 방법으로 정밀 캐시를 만들면 같은 명령으로 인스턴스 내부까지 대조합니다.'),
         '']
    # 2. 상위 문제
    L += [f'## 2. 상위 문제 {len(top)}건', '', '누락 + 문구 다름이 많은 순(추가는 동점 정리용). 같은 Figma 프레임 · 같은 내용의 상태는 한 번만 싣고 「같은 문제」로 묶음. 캡처: 왼쪽 프로토타입(디자인 보기, 위쪽 최대 2400px) · 오른쪽 Figma(기존 캡처 재사용, 없으면 「Figma 캡처 필요(연결 후)」).', '',
          '| # | 화면:상태 | 뷰 | Figma | 누락 | 다름 | 추가 | 대표 내용 |', '|---|---|---|---|---|---|---|---|']
    for i, x in enumerate(top, 1):
        rep = (joinlist(x['missing'], 3) if x['missing'] else '') + (' / 다름 ' + ' · '.join(f"`{cell(d['figma'])[:50]}`⇄`{cell(d['proto'])[:50]}`" for d in x['diff'][:2]) if x['diff'] else '')
        L.append(f"| {i} | `{x['screen']}:{x['state']}` {cell(x['label'])} | {'PC' if x['vp'] == 'pc' else '모바일'} | {flink(x['node'])} | {len(x['missing'])} | {len(x['diff'])} | {len(x['added'])} | {rep or joinlist(x['added'], 3)} |")
    L.append('')
    for i, x in enumerate(top, 1):
        img, what = figma_image(x['node'])
        pimg = shots.get((x['screen'], x['state'], x['vp']))
        L += [f"### 2.{i} `{x['screen']}:{x['state']}` · {'PC' if x['vp'] == 'pc' else '모바일'} — {cell(x['label'])}", '',
              f"Figma {flink(x['node'])} `{cell(x['node_name'])}` · 출처 {x['src']}" + (f" · 같은 문제: {', '.join('`' + k + '`' for k in dict.fromkeys(x['same_node']))}" if x.get('same_node') else ''), '',
              '| 프로토타입 | Figma |', '|---|---|',
              f"| {('![프로토타입](' + pimg + ')') if pimg else '(캡처 생략)'} | {('![Figma](' + img + ')<br>' + what) if img else 'Figma 캡처 필요(연결 후)'} |", '']
        if x['missing']: L.append(f"- 누락: {joinlist(x['missing'], 20)}")
        if x['diff']: L.append('- 다름: ' + ' · '.join(f"`{cell(d['figma'])}` ⇄ `{cell(d['proto'])}`" for d in x['diff'][:12]))
        if x['added']: L.append(f"- 추가: {joinlist(x['added'], 12)}")
        L.append('')
    # 3. 화면별 불일치
    L += ['## 3. 화면별 불일치 표', '', '이 표만 보면 됩니다. 한 행 = 상태 × 뷰 × 구분. 문제 없는 상태는 4장 집계에만 나옵니다.', '']
    by_group = collections.defaultdict(list)
    for x in results: by_group[x['group']].append(x)
    for gid in sorted(by_group, key=lambda g: groups.get(g, {}).get('order', 999)):
        rows = [x for x in by_group[gid] if x['missing'] or x['diff'] or x['added'] or x['fig_hidden'] or not x['found'] or x['render_err']]
        if not rows: continue
        L += [f"### {groups.get(gid, {}).get('label', gid)}", '', '| 화면:상태 | 뷰 | Figma 노드 | 구분 | 내용 |', '|---|---|---|---|---|']
        for x in rows:
            head = f"`{x['screen']}:{x['state']}` {cell(x['label'])}"
            vpk = 'PC' if x['vp'] == 'pc' else '모바일'
            nd = flink(x['node']) + ('' if x['src'] == '색인' else f" ({x['src']})")
            if not x['found']: L.append(f'| {head} | {vpk} | {nd} | ⚠ 노드 없음 | 색인·수정결과 어디에도 없는 노드 — 노드 id 확인 또는 Figma 연결 후 재실행 |')
            if x['fig_hidden']: L.append(f'| {head} | {vpk} | {nd} | ⚠ 숨긴 프레임 | Figma에서 숨긴(또는 숨김 처리된 상위) 프레임을 근거로 쓰고 있음 |')
            if x['render_err']: L.append(f'| {head} | {vpk} | {nd} | ⚠ 렌더 오류 | {cell(x["render_err"])} |')
            if x['missing']: L.append(f"| {head} | {vpk} | {nd} | 누락 {len(x['missing'])} | {joinlist(x['missing'])} |")
            if x['diff']: L.append(f"| {head} | {vpk} | {nd} | 다름 {len(x['diff'])} | " + ' · '.join(f"`{cell(d['figma'])[:70]}` ⇄ `{cell(d['proto'])[:70]}`" for d in x['diff'][:6]) + (f" 외 {len(x['diff']) - 6}" if len(x['diff']) > 6 else '') + ' |')
            if x['added']: L.append(f"| {head} | {vpk} | {nd} | 추가 {len(x['added'])} | {joinlist(x['added'], 8)} |")
        L.append('')
    # 4. 그룹 집계
    L += ['## 4. 그룹별 집계', '', '| 그룹 | 상태×뷰 | 문제 없음 | 일치율 | 누락 | 다름 | 추가 | 확인 불가 인스턴스 |', '|---|---|---|---|---|---|---|---|']
    for gid in sorted(by_group, key=lambda g: groups.get(g, {}).get('order', 999)):
        xs = by_group[gid]; m = sum(x['matched'] for x in xs); mi = sum(len(x['missing']) for x in xs); di = sum(len(x['diff']) for x in xs)
        o = sum(v for x in xs for k, v in x['opaque'].items() if k != 'shell')
        L.append(f"| {groups.get(gid, {}).get('label', gid)} | {len(xs)} | {sum(1 for x in xs if not (x['missing'] or x['added'] or x['diff']))} | "
                 f"{(f'{m / (m + mi + di) * 100:.0f}%' if m + mi + di else '— (Figma 문구 못 읽음)')} | {mi} | {di} | {sum(len(x['added']) for x in xs)} | {o} |")
    L.append('')
    # 5. 대조 근거가 약한 상태
    weak = [x for x in results if x['found'] and x['nF'] == 0]
    L += geom_section(results)
    L += ['## 6. Figma 문구를 하나도 못 읽은 상태×뷰', '', f'{len(weak)}건. 프레임 전체가 인스턴스이거나 이름뿐인 레이어만 있어 색인으로는 대조할 수 없습니다. 정밀 캐시(10장)에 넣어야 대조됩니다.', '',
          '| 화면:상태 | 뷰 | Figma 노드 | 프레임 이름 | 가려진 인스턴스 |', '|---|---|---|---|---|']
    for x in weak:
        L.append(f"| `{x['screen']}:{x['state']}` {cell(x['label'])} | {'PC' if x['vp'] == 'pc' else '모바일'} | {flink(x['node'])} | {cell(x['node_name'])} | " + (' · '.join(f'{k} {v}' for k, v in x['opaque'].items()) or '-') + ' |')
    L.append('')
    # 6. 디자인 없음
    L += ['## 7. 디자인 없는 상태', '', f'### 7.1 PC·모바일 모두 Figma 노드 없음 ({len(nodesign)})', '', '| 그룹 | 화면:상태 | 상태 |', '|---|---|---|']
    for x in sorted(nodesign, key=lambda x: groups.get(x['group'], {}).get('order', 999)):
        L.append(f"| {groups.get(x['group'], {}).get('label', x['group'])} | `{x['screen']}:{x['state']}` | {cell(x['label'])} |")
    L += ['', f'### 7.2 한쪽 뷰만 있음 ({len(oneside)})', '', '| 화면:상태 | 상태 | 없는 쪽 | 있는 쪽 노드 |', '|---|---|---|---|']
    for x in oneside:
        L.append(f"| `{x['screen']}:{x['state']}` | {cell(x['label'])} | {'PC' if x['missing_vp'] == 'pc' else '모바일'} | {flink(x['has'])} |")
    L.append('')
    # 7. 예외
    rules = {r['id']: r for r in EXC.get('rules', [])}
    used = collections.Counter(e['rule'] for x in results for e in x['excepted'])
    L += ['## 8. 예외로 뺀 것', '', '| 규칙 | 범위 | 구분 | 대상 | 근거 | 적용 건수 |', '|---|---|---|---|---|---|']
    for rid, r in rules.items():
        tgt = r.get('figma') or r.get('proto') or (' · '.join(f'{a}→{b}' for a, b in r.get('equiv', [])))
        L.append(f"| {rid} | `{r.get('scope', '*')}` {r.get('vp', '')} | {r.get('type', 'any')} | `{cell(tgt)}` | {cell(r.get('reason', ''))} ({cell(r.get('ref', ''))}) | {used.get(rid, 0)} |")
    L.append('')
    # 8. 실행 방법
    L += ['## 9. 실행 방법', '',
          '| 할 일 | 명령 (`_프로토타입_전체/`에서) |', '|---|---|',
          '| 최신 프로토타입 빌드 | `node build.cjs` (→ `_latest.html`) |',
          '| 전체 대조 + 이 문서 갱신 | `python -I tools/figma-diff.py` |',
          '| 일부 화면만 (문서는 그 범위로 다시 씀) | `python -I tools/figma-diff.py events.` |',
          '| 캡처 없이 빠르게 | `python -I tools/figma-diff.py --no-shots` |',
          '| 다른 빌드 파일로 | `python -I tools/figma-diff.py --html TetherMax_전체프로토타입_YYYYMMDD_HHMM.html` |',
          '| 위치·크기 대조 끄기 · 허용 오차 | `--no-geom` · `--geom-tol 2` (기본 2px). Figma 좌표 캐시 `ref/figma_geom.json`에 있는 노드만 대조 |',
          '| 기계용 결과 | 전체 실행 `tools/out/figma-diff.json` · 접두사 실행 `tools/out/figma-diff.<접두사>.json`(담당별 동시 실행이 덮어쓰지 않게) — 상태×뷰별 누락·추가·다름·예외·위치 이슈·`below_frame`(부분 프레임 높이 아래라 「추가」에서 뺀 수) |',
          '| 예외 추가 | `tools/figma-diff-exceptions.json`의 `rules`에 `{"id","scope","vp","type","figma"/"proto"/"equiv","reason","ref"}` 추가. `scope` = `*` · `화면id` · `화면id:상태` · `그룹접두사.` · `접두사*` / `type` = `missing`·`added`·`diff`·`any` / 문구는 정규화 후 같거나 포함(6자 이상), `/정규식/i`도 됨. **근거(결정 기록 위치)가 없으면 넣지 않는다** |',
          '',
          '## 10. Figma 최신 색인으로 다시 돌리는 법', '',
          '| 단계 | 방법 |', '|---|---|',
          '| A. 정밀 문구 캐시 — REST (권장) | Figma 개인 액세스 토큰을 환경 변수로: `set FIGMA_TOKEN=...`(PowerShell `$env:FIGMA_TOKEN=\'...\'`) → `python -I tools/figma-fetch.py` → 프로토타입이 참조하는 모든 노드의 실제 문구(인스턴스 내부 포함, 숨김 반영)를 `ref/figma_text.json`에 저장. 토큰은 파일에 저장하지 않음 |',
          '| A2. 정밀 문구·좌표 캐시 — Figma MCP | `python -I tools/figma-fetch.py --ids`로 노드 목록 → `tools/figma-text-dump.js`의 `IDS`(좌표까지 받으려면 `GEO = true`)를 채워 `use_figma`로 실행. `use_figma` 반환은 48KB 한도라 결과를 LZ 압축(`{"s","n","next","z"}`)해 돌려주고, 다 못 담으면 `START = next`로 이어서 다시 실행(한도 오류 시 60초 대기). 반환 문자열들을 한 파일에 줄 단위로 모아 `python -I tools/figma-fetch.py --merge 받은파일.txt` → `ref/figma_text.json`·`ref/figma_geom.json` |',
          '| B. 색인(레이어 이름) 갱신 | 페이지마다 `get_metadata(fileKey=hsa3bSV9QmFTe2jsf6tzTm, nodeId=페이지 id)` 결과를 `ref/figma_pages/<페이지id 콜론→하이픈>.xml`로 덮어쓰기 → `python tools/figindex.py` |',
          '| C. 다시 대조 | `python -I tools/figma-diff.py` — 정밀 캐시에 있는 노드는 정밀, 없는 노드는 색인으로 자동 선택. 수정결과 문서의 보정은 색인 노드에만 적용(정밀 캐시는 이미 최신이므로) |',
          '| 캡처 | Figma 이미지는 `Figma수정결과_img`·`기존디자인_카탈로그/img` 중 그 노드(또는 상위·하위 프레임)를 찍은 것을 재사용. 없으면 「Figma 캡처 필요(연결 후)」 — 연결 후 `get_screenshot`으로 받아 `Figma수정결과_img/<이름>_after.jpg`로 두고 수정결과 문서 행에 노드 id와 함께 적으면 다음 실행부터 붙음 |',
          '']
    io.open(OUT_MD, 'w', encoding='utf-8').write('\n'.join(L))
    return rate, mis, add, dif

if __name__ == '__main__':
    reg, results, nodesign, oneside, top, shots = main()
    (TOOLS / 'out').mkdir(exist_ok=True)
    json.dump({'generated': datetime.datetime.now().isoformat(timespec='minutes'), 'html': ARGS.html, 'results': results,
               'nodesign': nodesign, 'oneside': oneside,
               'geom_top': [{'i': i, 'node': x['node'], 'screen': x['screen'], 'state': x['state'], 'vp': x['vp'], 'type': iss['type'],
                             'label': iss['label'], 'crop': iss.get('card') or iss['figma']} for i, (x, iss) in enumerate(geom_top(results), 1)]},
              io.open(OUT_JSON, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(OUT_JSON)
    if STYLE and not ARGS.prefix and not ARGS.no_color_report:
        print('색 다름', write_color_report(reg, results), '→', COLOR_MD)
    if not ARGS.no_report:
        rate, mis, add, dif = write_report(reg, results, nodesign, oneside, top, shots)
        print(f'대조 {len(results)} 상태×뷰 · 일치율 {rate:.1f}% · 누락 {mis} · 다름 {dif} · 추가 {add} · 디자인 없음 {len(nodesign)}')
        print(OUT_MD)
