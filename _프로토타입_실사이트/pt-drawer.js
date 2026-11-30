// 회원 마이페이지 드로어(실서비스 MyPageDrawer) — 계정 아이콘을 누르면 지금 화면 위에 연다(페이지 이동 없음)
// 모양·문구 = 회원 홈에서 수집한 드로어 스냅숏(pages/member__en.pc.s-a723d3a2 · 하위 화면 s-84211965 Account Security · s-810c2841 Notification Settings)
// 항목 → 실서비스 주소: Cashback Summary /en/rewardHistory · Partners Hub /en/mypage/invitefriend/invitefriend · My Coupons /en/coupon
// 배경 · X · Esc = 닫기, 하위 화면 ← = 첫 화면, Log out = 게스트 홈. 스냅숏 수집본(회원 홈 PC 화면 상태)에서도 같은 규칙으로 움직인다
(function () {
  if (window.PT_DRAWER) return;
  var ORIGIN = 'https://tethermax.io';
  var ME = document.currentScript && document.currentScript.src;
  var BASE = ME ? ME.replace(/[^/]*$/, '') : '../';
  var SNAP = { main: 's-a723d3a2', 'Account Security': 's-84211965', 'Notification Settings': 's-810c2841' };
  var GO = { 'Cashback Summary': '/en/rewardHistory', 'Partners Hub': '/en/mypage/invitefriend/invitefriend', 'My Coupons': '/en/coupon' };
  var DUR = 280, EASE = 'cubic-bezier(.42,0,.58,1)';   // 드로어 280ms(05.리포트/모션명세_DEX.md)
  var O = {}, cache = {}, cssP = null;
  var q = function (r, k) { return r.querySelector('[class*="MyPageDrawer"][class*="__' + k + '"]') };
  function lab(el) { return ((el && el.textContent) || '').trim().replace(/\s+/g, ' ') }
  function anim(el, kf) { if (!el || !el.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return null; try { return el.animate(kf, { duration: DUR, easing: EASE, fill: 'both' }) } catch (x) { return null } }
  function snapDoc(k) {
    if (!cache[k]) cache[k] = fetch(BASE + 'pages/member__en.pc.' + SNAP[k] + '.html').then(function (r) { return r.text() }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html') });
    return cache[k];
  }
  // 드로어 안에서 쓰는 클래스의 규칙만 수집 화면의 CSS에서 골라 넣는다(다른 수집 페이지 · DEX 앱에서도 같은 모양)
  function ensureCss(docs) {
    if (cssP) return cssP;
    var used = {}, doc = docs[0];
    docs.forEach(function (d) { [q(d, 'Backdrop'), q(d, 'Drawer')].forEach(function (r) { if (r) [r].concat([].slice.call(r.querySelectorAll('[class]'))).forEach(function (e) { String(e.getAttribute('class')).split(/\s+/).forEach(function (c) { if (c) used[c] = 1 }) }) }) });
    ['Drawer', 'TopBar', 'subView', 'SubView', 'ViewWrapper', 'SectionTitle', 'SecuritySection', 'SecurityRow', 'SecurityTextGroup', 'SecurityLabel', 'SecuritySubLabel', 'NotifRow', 'NotifLabel'].forEach(function (k) { used['MyPageDrawer-module-scss-module__yFHvgG__' + k] = 1 });
    var hit = function (sel) { var m = sel.match(/\.[\w-]+/g); return m && m.some(function (c) { return used[c.slice(1)] }) };
    var pick = function (rules) {
      var out = '';
      [].forEach.call(rules, function (r) {
        if (r.selectorText != null) { if (hit(r.selectorText)) out += r.cssText + '\n' }
        else if (r.media && r.cssRules) { var inner = pick(r.cssRules); if (inner) out += '@media ' + r.media.mediaText + '{' + inner + '}\n' }
      });
      return out;
    };
    var parse = function (txt) { try { var s = new CSSStyleSheet(); s.replaceSync(txt.replace(/@import[^;]+;/g, '')); return pick(s.cssRules) } catch (x) { return '' } };
    var base = BASE + 'pages/';
    var jobs = [].map.call(doc.querySelectorAll('link[rel=stylesheet][href]'), function (l) { return fetch(new URL(l.getAttribute('href'), base).href).then(function (r) { return r.text() }).then(parse, function () { return '' }) });
    var seen = {};
    docs.forEach(function (d) { [].forEach.call(d.querySelectorAll('style'), function (s) { var tx = s.textContent; if (seen[tx]) return; seen[tx] = 1; jobs.push(Promise.resolve(parse(tx))) }) });
    cssP = Promise.all(jobs).then(function (parts) {
      var st = document.createElement('style'); st.setAttribute('data-pt-drawer-css', '');
      st.textContent = parts.join('') + ':where([data-pt-drawer]) *{box-sizing:border-box}:where([data-pt-drawer]) button{font:inherit;color:inherit}:where([data-pt-drawer]) p{margin:0}[data-pt-drawer]{font-family:var(--font-inter,Inter),system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}';
      document.head.appendChild(st);
    });
    return cssP;
  }
  function lock(on) { document.documentElement.style.overflow = on ? 'hidden' : '' }
  function box() { return document.querySelector('[data-pt-drawer]') }
  // 수집 스냅숏(회원 홈 화면 상태)에 원래 들어 있는 드로어 — 닫기·하위 화면은 셸 화면 상태로 바꾼다(셸 주소와 화면이 늘 같게)
  function nativeRoot() { var d = document.querySelector('[class*="MyPageDrawer"][class*="__Drawer"]'); return d && !d.closest('[data-pt-drawer]') ? d : null }

  function open(o) {
    if (o) O = o;
    if (box()) return;
    var mark = document.createElement('div'); mark.setAttribute('data-pt-drawer', 'loading'); mark.style.display = 'none'; document.body.appendChild(mark);
    Promise.all(Object.keys(SNAP).map(snapDoc)).then(function (docs) {
      var doc = docs[0];
      return ensureCss(docs).then(function () {
        if (mark.parentNode !== document.body) return;
        var w = document.createElement('div'); w.setAttribute('data-pt-drawer', 'main'); w.style.cssText = 'position:relative;z-index:1300';
        var bd = document.importNode(q(doc, 'Backdrop'), true), dr = document.importNode(q(doc, 'Drawer'), true);
        bd.style.opacity = '1'; dr.style.transform = 'none';
        w.appendChild(bd); w.appendChild(dr); mark.replaceWith(w); lock(true);
        anim(bd, [{ opacity: 0 }, { opacity: 1 }]); anim(dr, [{ transform: 'translateX(100%)' }, { transform: 'none' }]);
        if (O.opened) O.opened();
      });
    }, function () { mark.remove(); if (O.toast) O.toast('드로어 스냅숏을 불러오지 못했습니다') });
  }
  function close(then) {
    var w = box(), nat = !w && nativeRoot();
    var root = w || (nat && nat.parentNode); if (!root) { if (then) then(); return }
    var bd = q(root, 'Backdrop'), dr = q(root, 'Drawer');
    if (w) w.style.pointerEvents = 'none';
    var a = anim(dr, [{ transform: 'none' }, { transform: 'translateX(100%)' }]); anim(bd, [{ opacity: 1 }, { opacity: 0 }]);
    var done = function () { if (w) { w.remove(); lock(false) } if (then) then(); else if (nat && O.post) O.post({ state: '' }) };
    if (a) a.onfinish = done; else done();
  }
  function sub(k) {
    var w = box();
    if (!w) { if (O.post) O.post({ state: SNAP[k] || SNAP.main }); return }   // 스냅숏 수집본: 셸 화면 상태로
    snapDoc(k).then(function (doc) {
      var dr = q(w, 'Drawer'), nd = q(doc, 'Drawer'); if (!dr || !nd) return;
      dr.innerHTML = nd.innerHTML; w.setAttribute('data-pt-drawer', k);
      var sv = q(dr, 'SubView'); if (sv && k !== 'main') anim(sv, [{ transform: 'translateX(100%)' }, { transform: 'none' }]);
    });
  }
  function back() {
    var w = box();
    if (!w) { if (O.post) O.post({ state: SNAP.main }); return }
    var sv = q(w, 'SubView'), a = sv && anim(sv, [{ transform: 'none' }, { transform: 'translateX(100%)' }]);
    var done = function () { sub('main') };
    if (a) a.onfinish = done; else done();
  }
  function act(t) {
    var w = box(), root = w || (nativeRoot() && nativeRoot().parentNode);
    if (q(root, 'Backdrop') && t.closest('[class*="MyPageDrawer"][class*="__Backdrop"]')) return close();
    var cb = t.closest('[class*="MyPageDrawer"][class*="__CloseButton"]');
    if (cb) { var tb = cb.closest('[class*="__TopBar"]'); return /__subView/.test(tb && tb.className) ? back() : close() }
    var it = t.closest('[class*="MyPageDrawer"][class*="__QuickCard"],[class*="MyPageDrawer"][class*="__MenuItem"]');
    if (it) {
      var l = lab(it);
      if (GO[l]) return close(function () { O.nav(ORIGIN + GO[l]) });
      if (SNAP[l]) return sub(l);
      if (/^log ?out$/i.test(l)) return close(function () { O.logout() });
      return O.toast('「' + l + '」 처리됨 (프로토타입)');
    }
    if (t.closest('[class*="MyPageDrawer"][class*="__CopyButton"]')) {
      var id = (lab(q(root, 'MemberId')).match(/\d+/) || [''])[0];
      try { navigator.clipboard.writeText(id).catch(function () { }) } catch (x) { }
      return O.toast('Copied.');
    }
    var sw = t.closest('.MuiSwitch-root');
    if (sw) { var sb = sw.querySelector('.MuiSwitch-switchBase'), inp = sw.querySelector('input'), on = !sb.classList.contains('Mui-checked'); sb.classList.toggle('Mui-checked', on); if (inp) inp.checked = on; return }
    var row = t.closest('[class*="MyPageDrawer"][class*="__SecurityRow"],[class*="MyPageDrawer"][class*="__Avatar"]');
    if (row) return O.toast('「' + (lab(row.querySelector('[class*="__SecurityLabel"]')) || 'Profile') + '」 처리됨 (프로토타입)');
  }
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var mine = t.closest('[data-pt-drawer]') || (nativeRoot() && t.closest('[class*="MyPageDrawer-module"]'));
    if (!mine) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    act(t);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (box() || nativeRoot())) close() }, true);
  window.PT_DRAWER = { open: open, close: close, init: function (o) { O = o }, isOpen: function () { return !!box() } };
})();
