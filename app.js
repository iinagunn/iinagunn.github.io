/* ============================================================
   INAGUN — 동작
   1) 언어 전환 (한국어 / 日本語 / ENGLISH)
   2) 가격 표시 · 견적 계산기 (KRW / JPY / USD)
   3) 포트폴리오 슬라이더
   4) 신청서 복사
   ============================================================ */

(function () {
  'use strict';

  var CFG = window.INAGUN_CONFIG;
  var I18N = window.INAGUN_I18N;
  if (!CFG || !I18N) { return; }

  var LANGS = CFG.languages || ['ko', 'ja', 'en'];
  var lang = CFG.defaultLang || 'ko';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ---------- 언어 · 통화 도우미 ---------- */

  function dict() { return I18N[lang] || I18N.ko; }

  function T(key) {
    var d = dict();
    if (d && d[key] !== undefined) { return d[key]; }
    if (I18N.ko[key] !== undefined) { return I18N.ko[key]; }
    return key;
  }

  function currencyCode() {
    return lang === 'ko' ? 'KRW' : (lang === 'ja' ? 'JPY' : 'USD');
  }

  function money(n) {
    var c = CFG.currency[currencyCode()];
    var num = Number(n) || 0;
    return c.prefix + num.toLocaleString(c.locale) + c.suffix;
  }

  function moneyRange(a, b) {
    if (Number(b) > Number(a)) {
      var c = CFG.currency[currencyCode()];
      /* 원화는 뒤쪽에만 '원'을 붙여 120,000 ~ 200,000원 처럼 표기 */
      if (!c.prefix) {
        return (Number(a) || 0).toLocaleString(c.locale) + ' ~ ' + money(b);
      }
      return money(a) + ' ~ ' + money(b);
    }
    return money(a);
  }

  function priceOf(key) {
    var p = CFG.prices[key];
    if (!p) { return 0; }
    return Number(p[currencyCode()]) || 0;
  }

  /* ---------- 토큰 치환 ---------- */

  function tokens() {
    var s = CFG.slots;
    var booked = Number(s.booked[s.openMonth] || 0);
    var left = Math.max(0, Number(s.total) - booked);
    var m = s.openMonth;
    var monthName = T('month_' + m);
    return {
      m: String(m),
      mname: monthName,
      n: String(left),
      word: left === 1 ? 'slot' : 'slots',
      email: CFG.contact.email,
      x: CFG.contact.x,
      ig: CFG.contact.instagram || ''
    };
  }

  function fill(str, map) {
    if (typeof str !== 'string') { return str; }
    return str.replace(/\{(\w+)\}/g, function (whole, key) {
      return map[key] !== undefined ? map[key] : whole;
    });
  }

  /* ---------- 언어 적용 ---------- */

  function applyLang(next, persist) {
    lang = LANGS.indexOf(next) >= 0 ? next : (CFG.defaultLang || 'ko');

    var d = dict();
    var map = tokens();
    var slotText = fill(d.hero_slot || '', map);

    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);

    if (d.doc_title) { document.title = d.doc_title; }
    var meta = document.querySelector('meta[name="description"]');
    if (meta && d.doc_desc) { meta.setAttribute('content', d.doc_desc); }

    /* 텍스트 */
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (d[k] === undefined) { return; }
      el.textContent = fill(d[k], map);
    });

    /* 마크업 포함 문구 */
    $$('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (d[k] === undefined) { return; }
      var v = fill(d[k], map);
      if (k === 'hero_desc') { v = v.replace('{slot}', slotText); }
      el.innerHTML = v;
    });

    /* 속성 */
    $$('[data-i18n-alt]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-alt');
      if (d[k] !== undefined) { el.setAttribute('alt', d[k]); }
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (d[k] !== undefined) { el.setAttribute('placeholder', d[k]); }
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (d[k] !== undefined) { el.setAttribute('aria-label', d[k]); }
    });
    $$('[data-i18n-title]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-title');
      if (d[k] !== undefined) { el.setAttribute('title', d[k]); }
    });

    /* 언어 버튼 상태 */
    $$('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });

    renderSlotCells();
    renderPrices();
    render();
    buildContact();
    buildSns();
    paint();

    if (persist !== false) {
      try { localStorage.setItem('inagun-lang', lang); } catch (e) {}
    }
  }

  /* ---------- 슬롯 표 ---------- */

  function renderSlotCells() {
    var s = CFG.slots;
    $$('[data-slot-month]').forEach(function (el) {
      var m = Number(el.getAttribute('data-slot-month'));
      var booked = Number(s.booked[m] || 0);
      el.innerHTML = booked + '<span> / ' + s.total + '</span>';
    });
    $$('[data-slot-state]').forEach(function (el) {
      var m = Number(el.getAttribute('data-slot-state'));
      var booked = Number(s.booked[m] || 0);
      var full = booked >= Number(s.total);
      el.textContent = full ? T('slot_full') : T('slot_open');
      if (full) { el.classList.add('is-full'); } else { el.classList.remove('is-full'); }
    });
  }

  /* ---------- 가격 표시 ---------- */

  function renderPrices() {
    $$('[data-show-price]').forEach(function (el) {
      var key = el.getAttribute('data-show-price');
      var maxKey = el.getAttribute('data-price-max-key');
      var sign = el.getAttribute('data-sign') === 'plus' ? '+' : '';
      var min = priceOf(key);
      var max = maxKey ? priceOf(maxKey) : min;
      el.textContent = sign + moneyRange(min, max);
    });
  }

  /* ---------- 견적 계산기 ---------- */

  var models = $$('input[name="model"]');
  var opts = $$('input[name="opt"]');
  var qtyBoxes = $$('[data-qty-key]');

  /* 행 아무 곳이나 눌러도 선택되게 */
  $$('[data-row]').forEach(function (row) {
    row.addEventListener('click', function (e) {
      var hit = e.target;
      if (hit && hit.closest && hit.closest('input, label, button, a')) { return; }
      var input = row.querySelector('input');
      if (input) { input.click(); }
    });
  });

  /* 수량 조절 */
  qtyBoxes.forEach(function (row) {
    var wrap = row.closest('.prow');
    if (wrap) { wrap.style.cursor = 'default'; }

    row.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-step]') : null;
      if (!btn) { return; }
      var next = (Number(row.getAttribute('data-qty')) || 0) + Number(btn.getAttribute('data-step'));
      if (next < 0) { next = 0; }
      row.setAttribute('data-qty', String(next));
      var label = row.querySelector('.n');
      if (label) { label.textContent = String(next); }
      var minus = row.querySelector('button[data-step="-1"]');
      if (minus) {
        if (next === 0) { minus.setAttribute('disabled', 'disabled'); }
        else { minus.removeAttribute('disabled'); }
      }
      render();
    });
  });

  function collect() {
    var out = { model: null, design: [], parts: [], consult: [], total: 0, totalMax: 0 };
    var i;

    for (i = 0; i < models.length; i++) {
      if (models[i].checked) {
        var mk = models[i].getAttribute('data-key');
        out.model = { key: mk, name: T(mk), price: priceOf(mk) };
        break;
      }
    }

    function pushOpt(input) {
      var key = input.getAttribute('data-key');
      var pKey = input.getAttribute('data-price-key');
      var maxKey = input.getAttribute('data-price-max-key');
      var item = {
        name: T(key),
        price: pKey ? priceOf(pKey) : 0,
        priceMax: maxKey ? priceOf(maxKey) : (pKey ? priceOf(pKey) : 0),
        qty: 1,
        unit: ''
      };
      if (input.getAttribute('data-consult') === '1') { out.consult.push(item); }
      else if (input.getAttribute('data-group') === 'design') { out.design.push(item); }
      else { out.parts.push(item); }
    }

    for (i = 0; i < opts.length; i++) {
      if (opts[i].checked) { pushOpt(opts[i]); }
    }

    for (i = 0; i < qtyBoxes.length; i++) {
      var count = Number(qtyBoxes[i].getAttribute('data-qty')) || 0;
      if (count > 0) {
        var qKey = qtyBoxes[i].getAttribute('data-qty-key');
        var qpKey = qtyBoxes[i].getAttribute('data-price-key');
        var unitKey = qtyBoxes[i].getAttribute('data-unit-key');
        out.parts.push({
          name: T(qKey),
          price: priceOf(qpKey),
          priceMax: priceOf(qpKey),
          qty: count,
          unit: unitKey ? T(unitKey) : ''
        });
      }
    }

    out.total = out.model ? out.model.price : 0;
    out.totalMax = out.model ? out.model.price : 0;
    [out.design, out.parts].forEach(function (list) {
      list.forEach(function (it) {
        out.total += it.price * it.qty;
        out.totalMax += (it.priceMax || it.price) * it.qty;
      });
    });
    return out;
  }

  function itemLabel(item) {
    if (item.qty > 1) {
      if (lang === 'en') { return item.name + ' ×' + item.qty; }
      return item.name + ' ' + item.qty + (item.unit || '');
    }
    return item.name;
  }

  function itemLine(item) {
    var min = item.price * item.qty;
    var max = (item.priceMax || item.price) * item.qty;
    return itemLabel(item) + ' (+' + moneyRange(min, max) + ')';
  }

  function bulletLines(list) {
    return list.map(function (it) { return '· ' + itemLine(it); });
  }

  function setCell(el, text, on) {
    if (!el) { return; }
    el.textContent = text;
    if (on) { el.classList.add('on'); } else { el.classList.remove('on'); }
  }

  function render() {
    var p = collect();

    setCell($('#sum-model'), p.model ? '· ' + p.model.name + ' (' + money(p.model.price) + ')' : T('sum_none_model'), !!p.model);

    var dl = bulletLines(p.design);
    setCell($('#sum-design'), dl.length ? dl.join('\n') : T('sum_none'), dl.length > 0);

    var pl = bulletLines(p.parts);
    setCell($('#sum-parts'), pl.length ? pl.join('\n') : T('sum_none'), pl.length > 0);

    var cl = p.consult.map(function (it) { return '· ' + it.name; });
    setCell($('#sum-consult'), cl.length ? cl.join('\n') : T('sum_none_consult'), cl.length > 0);

    var totalText = p.model ? moneyRange(p.total, p.totalMax) : T('sum_total_none');

    var sumTotal = $('#sum-total');
    if (sumTotal) {
      sumTotal.textContent = totalText;
      if (p.model) { sumTotal.classList.remove('off'); } else { sumTotal.classList.add('off'); }
    }

    var grand = $('#grand-total');
    if (grand) {
      grand.textContent = totalText;
      if (p.model) { grand.classList.remove('off'); } else { grand.classList.add('off'); }
    }

    /* 결제 방법 문구: 한국어 계좌이체 / 그 외 PayPal */
    var payMethod = $('#pay-method');
    if (payMethod) { payMethod.textContent = T('pay_method'); }
  }

  models.forEach(function (m) { m.addEventListener('change', render); });
  opts.forEach(function (o) { o.addEventListener('change', render); });

  /* ---------- 문의처 ---------- */

  function buildContact() {
    var el = $('#contact-line');
    if (!el) { return; }
    el.textContent = '';

    var label = document.createElement('span');
    label.textContent = T('contact_label') + ': ';

    var mail = document.createElement('a');
    mail.href = 'mailto:' + CFG.contact.email;
    mail.textContent = CFG.contact.email;

    var sep = document.createTextNode(' · ');

    var x = document.createElement('a');
    x.href = CFG.contact.xUrl;
    x.target = '_blank';
    x.rel = 'noopener';
    x.textContent = 'X ' + CFG.contact.x;

    el.appendChild(label);
    el.appendChild(mail);
    el.appendChild(sep);
    el.appendChild(x);

    if (CFG.contact.instagram && CFG.contact.instagramUrl) {
      el.appendChild(document.createTextNode(' · '));
      var ig = document.createElement('a');
      ig.href = CFG.contact.instagramUrl;
      ig.target = '_blank';
      ig.rel = 'noopener noreferrer';
      ig.textContent = 'Instagram ' + CFG.contact.instagram;
      el.appendChild(ig);
    }
  }

  /* ---------- 신청서 복사 ---------- */

  var copyBtn = $('#copy-btn');
  var statusEl = $('#copy-status');
  var fallback = $('#copy-fallback');
  var timer = null;

  function val(id) {
    var el = document.getElementById(id);
    if (!el) { return ''; }
    return String(el.value || '').replace(/\s+$/, '');
  }

  function monthText() {
    var el = $('#f-month');
    if (!el) { return T('month_undecided'); }
    var opt = el.options[el.selectedIndex];
    return opt ? opt.textContent : el.value;
  }

  function useText() {
    var picked = $('input[name="use"]:checked');
    return picked && picked.value === 'business' ? T('use_business') : T('use_personal');
  }

  function buildText() {
    var p = collect();
    var lines = [];

    lines.push(T('ct_title'));
    lines.push('');
    lines.push(T('ct_info'));
    lines.push(T('ct_name') + (val('f-nick') || T('ct_unfilled')));
    lines.push(T('ct_month') + monthText());
    lines.push(T('ct_use') + useText());
    lines.push(T('ct_concept') + (val('f-concept') || T('ct_unfilled')));
    lines.push(T('ct_etc') + (val('f-etc') || T('ct_unfilled')));
    lines.push('');
    lines.push(T('ct_opts'));
    lines.push(T('ct_model') + (p.model ? p.model.name + ' (' + money(p.model.price) + ')' : T('ct_no_model')));

    if (p.design.length) {
      lines.push(T('ct_design'));
      p.design.forEach(function (it) { lines.push('  · ' + itemLine(it)); });
    } else {
      lines.push(T('ct_design') + ' ' + T('ct_none'));
    }

    if (p.parts.length) {
      lines.push(T('ct_parts'));
      p.parts.forEach(function (it) { lines.push('  · ' + itemLine(it)); });
    } else {
      lines.push(T('ct_parts') + ' ' + T('ct_none'));
    }

    if (p.consult.length) {
      lines.push(T('ct_consult') + p.consult.map(function (it) { return it.name; }).join(', '));
    }

    lines.push('');
    lines.push(T('ct_price'));
    lines.push(T('ct_total') + (p.model ? moneyRange(p.total, p.totalMax) : T('ct_no_model')));
    lines.push('');
    lines.push(T('ct_n1'));
    lines.push(T('ct_n2'));
    lines.push(T('ct_n3'));
    lines.push(T('ct_pay') + T('pay_method'));
    lines.push(T('ct_contact') + CFG.contact.email + ' / X ' + CFG.contact.x + (CFG.contact.instagram ? ' / Instagram ' + CFG.contact.instagram : ''));

    return lines.join('\n');
  }

  function setStatus(msg, isError) {
    if (!statusEl) { return; }
    statusEl.textContent = msg;
    if (isError) { statusEl.classList.add('err'); } else { statusEl.classList.remove('err'); }
  }

  function resetBtn() {
    if (!copyBtn) { return; }
    copyBtn.textContent = T('copy_btn');
    copyBtn.classList.remove('done');
  }

  function onDone() {
    if (!copyBtn) { return; }
    copyBtn.textContent = T('copy_done');
    copyBtn.classList.add('done');
    if (fallback) { fallback.hidden = true; fallback.textContent = ''; }
    setStatus(T('copy_ok'), false);
    if (timer) { clearTimeout(timer); }
    timer = setTimeout(resetBtn, 2600);
  }

  function selectAll(el) {
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      var sel = window.getSelection ? window.getSelection() : null;
      if (sel) { sel.removeAllRanges(); sel.addRange(range); }
    } catch (e) {}
  }

  function legacyCopy(text) {
    var box = document.createElement('textarea');
    box.value = text;
    box.setAttribute('readonly', 'readonly');
    box.style.position = 'fixed';
    box.style.top = '0';
    box.style.left = '-9999px';
    document.body.appendChild(box);
    var ok = false;
    try {
      box.select();
      box.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(box);
    return ok;
  }

  function onFail(text) {
    resetBtn();
    if (fallback) {
      fallback.hidden = false;
      fallback.textContent = text;
      try { fallback.focus(); } catch (e) {}
      selectAll(fallback);
    }
    setStatus(T('copy_fail'), true);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!collect().model) {
        setStatus(T('copy_need_model'), true);
        var est = $('#estimate');
        if (est) { est.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        return;
      }

      var text = buildText();
      setStatus(T('copy_working'), false);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onDone, function () {
          if (legacyCopy(text)) { onDone(); } else { onFail(text); }
        });
      } else if (legacyCopy(text)) {
        onDone();
      } else {
        onFail(text);
      }
    });
  }

  /* 입력을 고치면 복사 완료 표시 되돌리기 */
  $$('#apply input[type="text"], #apply select').forEach(function (el) {
    el.addEventListener('input', function () {
      if (copyBtn && copyBtn.classList.contains('done')) { resetBtn(); setStatus(''); }
    });
    el.addEventListener('change', function () {
      if (copyBtn && copyBtn.classList.contains('done')) { resetBtn(); setStatus(''); }
    });
  });

  /* ---------- 포트폴리오 슬라이더 ---------- */

  var vp = $('#pf-track');
  var track = vp;
  var slides = track ? Array.prototype.slice.call(track.children) : [];
  var pfNow = $('#pf-now');
  var pfTotal = $('#pf-total');
  var prevBtn = $('#pf-prev');
  var nextBtn = $('#pf-next');
  var dotBox = $('#pf-dots');
  var dots = [];
  var idx = 0;
  var lockUntil = 0;

  function gapPx() {
    var g = track ? getComputedStyle(track).columnGap || getComputedStyle(track).gap : '12px';
    return parseFloat(g) || 12;
  }

  function stepSize() {
    if (!slides.length) { return 1; }
    var w = slides[0].getBoundingClientRect().width;
    return w > 0 ? w + gapPx() : 1;
  }

  function paint() {
    if (pfNow) { pfNow.textContent = String(idx + 1); }
    if (pfTotal) { pfTotal.textContent = String(slides.length); }

    if (prevBtn) {
      if (idx <= 0) { prevBtn.setAttribute('disabled', 'disabled'); }
      else { prevBtn.removeAttribute('disabled'); }
    }
    if (nextBtn) {
      if (idx >= slides.length - 1) { nextBtn.setAttribute('disabled', 'disabled'); }
      else { nextBtn.removeAttribute('disabled'); }
    }

    dots.forEach(function (d, i) {
      if (i === idx) { d.setAttribute('aria-current', 'true'); }
      else { d.removeAttribute('aria-current'); }
    });

    slides.forEach(function (s, i) {
      if (i === idx) { s.removeAttribute('aria-hidden'); }
      else { s.setAttribute('aria-hidden', 'true'); }
    });
  }

  function go(n) {
    if (!vp || !slides.length) { return; }
    if (n < 0) { n = 0; }
    if (n > slides.length - 1) { n = slides.length - 1; }
    idx = n;
    lockUntil = Date.now() + 450;
    var left = n * stepSize();
    var maxScroll = Math.max(0, vp.scrollWidth - vp.clientWidth);
    if (left > maxScroll) { left = maxScroll; }
    try { vp.scrollTo({ left: left, behavior: 'smooth' }); }
    catch (e) { vp.scrollLeft = left; }
    paint();
  }

  function sync() {
    if (!vp || !slides.length) { return; }
    if (Date.now() < lockUntil) { return; }
    var i;
    if (vp.scrollLeft + vp.clientWidth >= vp.scrollWidth - 8) {
      i = slides.length - 1;
    } else {
      i = Math.round(vp.scrollLeft / stepSize());
    }
    if (i < 0) { i = 0; }
    if (i > slides.length - 1) { i = slides.length - 1; }
    if (i === idx) { return; }
    idx = i;
    paint();
  }

  function buildDots() {
    if (!dotBox) { return; }
    while (dotBox.firstChild) { dotBox.removeChild(dotBox.firstChild); }
    dots = [];
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', String(i + 1));
      b.setAttribute('role', 'tab');
      var bar = document.createElement('span');
      bar.setAttribute('aria-hidden', 'true');
      b.appendChild(bar);
      b.addEventListener('click', function () { go(i); });
      dotBox.appendChild(b);
      dots.push(b);
    });
  }

  if (slides.length) {
    buildDots();
    paint();
    if (prevBtn) { prevBtn.addEventListener('click', function () { go(idx - 1); }); }
    if (nextBtn) { nextBtn.addEventListener('click', function () { go(idx + 1); }); }
    if (vp) {
      vp.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', function () {
        vp.scrollLeft = idx * stepSize();
      });
      vp.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { go(idx + 1); }
        if (e.key === 'ArrowLeft') { go(idx - 1); }
      });
    }
  }

  /* ---------- 플로팅 목차 토글 (열기 / 접기) ---------- */

  var tocWrap = $('#toc');
  var tocBtn = $('#toc-btn');
  var tocPanel = $('#toc-panel');
  var tocLinks = $$('.toc-list a');

  function setToc(open) {
    if (!tocWrap || !tocBtn || !tocPanel) { return; }
    if (open) {
      tocWrap.classList.add('is-open');
      tocPanel.hidden = false;
      tocBtn.setAttribute('aria-expanded', 'true');
    } else {
      tocWrap.classList.remove('is-open');
      tocPanel.hidden = true;
      tocBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function tocIsOpen() {
    return !!(tocPanel && !tocPanel.hidden);
  }

  if (tocBtn) {
    tocBtn.addEventListener('click', function () {
      setToc(!tocIsOpen());
    });
  }

  /* 항목을 누르면 해당 섹션으로 이동하면서 목차를 저절로 접음 */
  tocLinks.forEach(function (a) {
    a.addEventListener('click', function () { setToc(false); });
  });

  var tocTopLink = $('.toc-top');
  if (tocTopLink) {
    tocTopLink.addEventListener('click', function () { setToc(false); });
  }

  /* 바깥을 누르거나 ESC를 누르면 접힘 */
  document.addEventListener('click', function (e) {
    if (!tocIsOpen() || !tocWrap) { return; }
    if (tocWrap.contains(e.target)) { return; }
    setToc(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && tocIsOpen()) {
      setToc(false);
      try { tocBtn.focus(); } catch (err) {}
    }
  });

  /* 지금 보고 있는 섹션 표시 */
  var tocSecIds = ['pf', 'about', 'guide', 'slot', 'price', 'apply'];
  var tocTicking = false;

  function markCurrent() {
    tocTicking = false;
    if (!tocLinks.length) { return; }
    var y = window.pageYOffset + 100;
    var cur = -1;
    var i;
    for (i = 0; i < tocSecIds.length; i++) {
      var el = document.getElementById(tocSecIds[i]);
      if (!el) { continue; }
      if (el.getBoundingClientRect().top + window.pageYOffset <= y) { cur = i; }
    }
    for (i = 0; i < tocLinks.length; i++) {
      if (i === cur) { tocLinks[i].classList.add('is-current'); }
      else { tocLinks[i].classList.remove('is-current'); }
    }
  }

  window.addEventListener('scroll', function () {
    if (tocTicking) { return; }
    tocTicking = true;
    window.requestAnimationFrame(markCurrent);
  }, { passive: true });

  markCurrent();

  /* ---------- 언어 버튼 ---------- */

  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      applyLang(b.getAttribute('data-lang'), true);
      try { b.blur(); } catch (e) {}
    });
  });

  /* ---------- SNS · 채널 바로가기 ---------- */

  function extLink(el, url) {
    if (!el || !url) { return; }
    el.href = url;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  }

  function buildSns() {
    var c = CFG.contact || {};

    ['#sns-ig', '#home-ig', '#soon-ig', '#ext-ig'].forEach(function (sel) { extLink($(sel), c.instagramUrl); });
    ['#sns-x', '#home-x', '#soon-x', '#ext-x'].forEach(function (sel) { extLink($(sel), c.xUrl); });
    ['#ext-artmug', '#home-artmug', '#soon-artmug'].forEach(function (sel) { extLink($(sel), c.artmugUrl); });

    var mail = $('#soon-mail');
    if (mail && c.email) { mail.href = 'mailto:' + c.email; }

    /* BOOTH: contact.boothUrl 이 채워지면 바로 링크, 비어 있으면 준비 중 안내 */
    var boothUrl = String((c.boothUrl || CFG.boothUrl || '')).trim();
    ['#ext-booth', '#pf-booth', '#soon-booth'].forEach(function (sel) { extLink($(sel), boothUrl); });

    var booth = $('#booth-link');
    if (!booth) { return; }
    var ready = !!boothUrl;
    booth.setAttribute('data-booth-ready', ready ? '1' : '0');
    if (ready) {
      booth.href = boothUrl;
      booth.target = '_blank';
      booth.rel = 'noopener noreferrer';
      booth.removeAttribute('role');
      booth.removeAttribute('aria-haspopup');
    } else {
      booth.href = '#';
      booth.removeAttribute('target');
      booth.removeAttribute('rel');
      booth.setAttribute('role', 'button');
    }
  }

  var toastEl = $('#toast');
  var toastTimer = null;

  function toast(msg) {
    if (!toastEl) { return; }
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2800);
  }

  var boothBtn = $('#booth-link');
  if (boothBtn) {
    boothBtn.addEventListener('click', function (e) {
      if (boothBtn.getAttribute('data-booth-ready') === '1') { return; }
      e.preventDefault();
      toast(T('booth_soon'));
    });
  }

  /* ---------- 카테고리 뷰 전환 (홈 / Live2D / 일러스트) ---------- */

  var VIEW_IDS = { home: 'view-home', live2d: 'view-live2d', illustration: 'view-illustration' };
  var L2D_SECTIONS = ['pf', 'about', 'guide', 'slot', 'price', 'apply', 'estimate'];
  var currentView = 'home';

  function viewFor(hash) {
    var h = String(hash || '').replace(/^#/, '');
    if (h === 'illustration') { return 'illustration'; }
    if (h === 'live2d' || L2D_SECTIONS.indexOf(h) >= 0) { return 'live2d'; }
    return 'home';
  }

  function showView(name) {
    Object.keys(VIEW_IDS).forEach(function (k) {
      var el = document.getElementById(VIEW_IDS[k]);
      if (el) { el.hidden = (k !== name); }
    });
    currentView = name;
    document.body.setAttribute('data-view', name);
    if (name !== 'live2d') { setToc(false); }
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    if (name === 'live2d') { window.requestAnimationFrame(markCurrent); }
  }

  function scrollToId(id) {
    var el = id ? document.getElementById(id) : null;
    if (!el) { window.scrollTo(0, 0); return; }
    try { el.scrollIntoView({ block: 'start' }); }
    catch (e) { window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - 112); }
  }

  function onHashChange() {
    var hash = location.hash;
    var id = String(hash || '').replace(/^#/, '');
    var next = viewFor(hash);
    var changed = (next !== currentView);

    if (changed) {
      showView(next);
      if (!id || id === 'home') { window.scrollTo(0, 0); }
      else { window.requestAnimationFrame(function () { scrollToId(id); }); }
    } else if (!id || id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (id === 'live2d' || id === 'illustration') {
      scrollToId(id);
    }
  }

  window.addEventListener('hashchange', onHashChange);

  /* ---------- 시작 ---------- */

  var saved = null;
  try { saved = localStorage.getItem('inagun-lang'); } catch (e) {}
  applyLang(saved && I18N[saved] ? saved : (CFG.defaultLang || 'ko'), false);

  /* 첫 진입: 해시에 맞는 뷰를 열고 해당 위치로 이동 */
  var startHash = location.hash;
  var startId = String(startHash || '').replace(/^#/, '');
  showView(viewFor(startHash));
  if (startId && startId !== 'home') {
    window.requestAnimationFrame(function () { scrollToId(startId); });
  }
})();
