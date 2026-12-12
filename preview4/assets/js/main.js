/* مركز فاطمة الزهراء التعليمي — interactions */
(function () {
  'use strict';

  var root = document.documentElement;
  var WA = '201122920352';
  var EN = root.getAttribute('lang') === 'en';
  var T = EN ? {
    day: 'Switch to light mode', night: 'Switch to dark mode',
    errName: 'Please enter your name', errPhone: 'Enter a valid WhatsApp number', errProgram: 'Choose a program',
    intro: 'Hello, I would like to book a free trial session at Fatema Al-Zahraa Educational Center.',
    name: 'Name: ', phone: 'WhatsApp: ', program: 'Program: ', age: 'Age: ', note: 'Notes: ',
    child: 'Child: ', sending: 'Sending…'
  } : {
    day: 'التبديل إلى الوضع النهاري', night: 'التبديل إلى الوضع الليلي',
    errName: 'اكتب الاسم من فضلك', errPhone: 'اكتب رقم واتساب صحيح', errProgram: 'اختر البرنامج',
    intro: 'السلام عليكم، أرغب في حجز جلسة تجريبية مجانية في مركز فاطمة الزهراء التعليمي.',
    name: 'الاسم: ', phone: 'رقم الواتساب: ', program: 'البرنامج: ', age: 'السن: ', note: 'ملاحظات: ',
    child: 'اسم الطفل: ', sending: 'بيتبعت…'
  };

  /* ---------- theme ---------- */
  var toggle = document.getElementById('themeToggle');
  function syncToggle() {
    if (!toggle) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    toggle.setAttribute('aria-label', dark ? T.day : T.night);
  }
  syncToggle();
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('fz-theme', next); } catch (e) {}
      syncToggle();
    });
  }
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      var saved = null;
      try { saved = localStorage.getItem('fz-theme'); } catch (err) {}
      if (saved) return;
      root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
      syncToggle();
    });
  }

  /* ---------- mobile nav ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('primaryNav');
  function closeNav() {
    document.body.classList.remove('nav-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('nav-open')) return;
      if (e.target.closest('#primaryNav') || e.target.closest('#menuBtn')) return;
      closeNav();
    });
  }

  /* ---------- header + to top ---------- */
  var header = document.getElementById('siteHeader');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-on', y > 640);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      items.forEach(function (el) { el.classList.add('in'); });
    }, 1200);
  }

  /* ---------- registration form -> API, WhatsApp as fallback ---------- */
  var form = document.getElementById('trialForm');
  if (form) {
    var API = 'https://fatema-alzahraa.onrender.com/api/registrations';
    var okBox = document.getElementById('formOk');
    var failBox = document.getElementById('formFail');
    var waBtn = document.getElementById('waFallback');
    var submitBtn = document.getElementById('trialSubmit');
    var labelEl = submitBtn ? submitBtn.querySelector('.btn__label') : null;
    var baseLabel = labelEl ? labelEl.textContent : '';

    var setErr = function (id, msg) {
      var field = document.getElementById(id);
      if (!field) return;
      var wrap = field.closest('.field');
      var slot = wrap ? wrap.querySelector('.field__err') : null;
      if (wrap) wrap.classList.toggle('has-error', !!msg);
      if (slot) slot.textContent = msg || '';
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    var val = function (n) {
      var el = form.elements[n];
      return el && typeof el.value === 'string' ? el.value.trim() : '';
    };
    var build = function () {
      var age = val('child_age').replace(/[^\d]/g, '');
      return {
        name: val('name'),
        phone: val('phone'),
        child_name: val('child_name') || null,
        child_age: age ? parseInt(age, 10) : null,
        program: val('program') || null,
        notes: val('notes') || null,
        locale: EN ? 'en' : 'ar'
      };
    };
    var waUrl = function (p) {
      var lines = [T.intro, '', T.name + p.name, T.phone + p.phone];
      if (p.child_name) lines.push(T.child + p.child_name);
      if (p.child_age) lines.push(T.age + p.child_age);
      if (p.program) lines.push(T.program + p.program);
      if (p.notes) lines.push(T.note + p.notes);
      return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    };
    var busy = function (on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-busy', on);
      if (labelEl) labelEl.textContent = on ? T.sending : baseLabel;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = build();
      var digits = p.phone.replace(/[^\d]/g, '');
      var bad = false;
      if (p.name.length < 2) { setErr('fName', T.errName); bad = true; } else setErr('fName', '');
      if (digits.length < 8) { setErr('fPhone', T.errPhone); bad = true; } else setErr('fPhone', '');
      if (bad) {
        var first = form.querySelector('.has-error input, .has-error select');
        if (first) first.focus();
        return;
      }
      if (okBox) okBox.hidden = true;
      if (failBox) failBox.hidden = true;
      busy(true);

      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 10000);
      var finish = function () { clearTimeout(timer); busy(false); };

      fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        finish();
        if (okBox) {
          okBox.hidden = false;
          okBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        form.reset();
      }).catch(function () {
        finish();
        if (waBtn) waBtn.href = waUrl(p);
        if (failBox) {
          failBox.hidden = false;
          failBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      });
    });

    ['fName', 'fPhone'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { setErr(id, ''); });
    });
  }

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- floating WhatsApp button: fade out while scrolling ---------- */
  var fab = document.querySelector('.wa-fab');
  if (fab) {
    var fabTimer = null;
    var heroVisible = false;
    var heroEl = document.querySelector('.hero');
    var smallScreen = window.matchMedia('(max-width: 700px)');
    // on phones keep the button away from the headline: hidden while the hero is on screen
    var syncHero = function () {
      var on = smallScreen.matches && heroVisible;
      fab.classList.toggle('is-hidden', on);
    };
    if (heroEl && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        syncHero();
      }, { threshold: 0.08 }).observe(heroEl);
    }
    if (smallScreen.addEventListener) {
      smallScreen.addEventListener('change', syncHero);
    }
    var hideFab = function () {
      if (smallScreen.matches && heroVisible) { fab.classList.add('is-hidden'); return; }
      fab.classList.add('is-hidden');
      clearTimeout(fabTimer);
      fabTimer = setTimeout(function () {
        if (smallScreen.matches && heroVisible) return;
        fab.classList.remove('is-hidden');
      }, 1000);
    };
    window.addEventListener('scroll', hideFab, { passive: true });
    window.addEventListener('touchmove', hideFab, { passive: true });
  }

  /* ---------- reviews from the API (section hides itself when empty) ---------- */
  var tGrid = document.getElementById('tGrid');
  if (tGrid && window.fetch) {
    var lang = (document.documentElement.lang || 'ar').slice(0, 2);
    var hostSec = tGrid.closest('section');
    var esc = function (v) {
      return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 4000);
    fetch('https://fatema-alzahraa.onrender.com/api/reviews', { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        clearTimeout(timer);
        var list = Array.isArray(data) ? data : (data && (data.reviews || data.items || data.data)) || [];
        list = list.filter(function (x) { return x && (x.body || x.text); });
        if (!list.length) return;
        tGrid.innerHTML = list.map(function (t) {
          var n = Math.max(0, Math.min(5, parseInt(t.rating, 10) || 0));
          var stars = '';
          for (var i = 0; i < n; i++) {
            stars += '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>';
          }
          var meta = [t.country, t.role_label].filter(Boolean).join(' \u00b7 ');
          var name = t.name ? esc(t.name) : '';
          return '<figure class="tcard reveal in">' +
            '<span class="tcard__mark" aria-hidden="true">\u201d</span>' +
            '<blockquote class="tcard__text">' + esc(t.body || t.text) + '</blockquote>' +
            '<figcaption class="tcard__foot">' +
            '<span class="tcard__ini" aria-hidden="true">' + esc((name || '\u2022').slice(0, 1)) + '</span>' +
            '<span class="tcard__by"><span class="tcard__name">' + name + '</span>' +
            (meta ? '<span class="tcard__role">' + esc(meta) + '</span>' : '') +
            (stars ? '<span class="stars" role="img" aria-label="' + n + ' / 5">' + stars + '</span>' : '') +
            '</span></figcaption></figure>';
        }).join('');
        if (hostSec) hostSec.hidden = false;
      })
      .catch(function () { clearTimeout(timer); demo(); });

    var demo = function () {
      if (!/[?&]demo=1/.test(location.search)) return;
      var ar = [
        ['منى عبد الرحمن', 'مصر', 'ولي أمر — حلقة التحفيظ', 'ابني بقى يجي البيت يسألني نسمّع إيه بكرة. ده لوحده كان كفاية بالنسبة لي. التعامل مع الأهل واضح، وبيقولوا الحقيقة في مستوى الطفل من غير تجميل.'],
        ['عبد الله الحربي', 'السعودية', 'ولي أمر — برنامج التأسيس', 'اللي عجبني إنهم بدأوا من الأساس بدل ما يستعجلوا النتيجة. بنتي بقت تقرأ لوحدها بثقة، وده كان أهم من أي حاجة تانية.'],
        ['فاطمة الكعبي', 'الإمارات', 'ولي أمر — حلقة التجويد', 'المعلمة صبورة جدًا وبتشرح لطفلي على قد سنه. المتابعة الأسبوعية معايا شخصيًا خلتني مطمنة إني عارفة هو واصل لفين.'],
        ['يوسف العنزي', 'الكويت', 'ولي أمر — التحفيظ', 'كنت خايف يزهق بسرعة، لكن التنويع بين التسميع والمراجعة خلى الحلقة حاجة بيستناها. الأسلوب محترم ومش قاسي.'],
        ['ريم الخطيب', 'الأردن', 'ولي أمر — الدراسات الإسلامية', 'الأسئلة اللي بتتفتح في البيت بعد الحلقة هي اللي بتفرق. بقى يفهم إن الدين مش درس بيخلص، ده أسلوب حياة.'],
        ['إبراهيم موسى', 'نيجيريا', 'ولي أمر — برنامج الأطفال', 'التواصل سهل والمواعيد منتظمة، وأي استفسار بلاقي رد واضح. الأطفال بيحبوا المعلمين، وده أهم مقياس عندي.']
      ];
      var en = [
        ['Mona Abdel Rahman', 'Egypt', 'Parent — Memorization circle', 'My son now comes home asking what we will revise tomorrow. That alone was enough for me. Communication with parents is clear, and they tell you the truth about your child\'s level.'],
        ['Abdullah Al-Harbi', 'Saudi Arabia', 'Parent — Foundation program', 'What I liked is that they start from the basics instead of rushing results. My daughter reads on her own with confidence now, and that mattered more to me than anything else.'],
        ['Fatima Al-Kaabi', 'UAE', 'Parent — Tajweed circle', 'The teacher is very patient and explains at my child\'s level. The weekly follow-up with me personally means I always know where he stands.'],
        ['Yousef Al-Anzi', 'Kuwait', 'Parent — Memorization', 'I was worried he would get bored quickly, but mixing recitation with review made the circle something he looks forward to. Respectful, not harsh.'],
        ['Reem Al-Khatib', 'Jordan', 'Parent — Islamic studies', 'The questions that come up at home after the circle are what make the difference. He understands that faith is not a lesson that ends.'],
        ['Ibrahim Musa', 'Nigeria', 'Parent — Children program', 'Communication is easy and the times are consistent, and any question gets a clear answer. The children love the teachers, and that is my main measure.']
      ];
      var rows = (lang === 'en') ? en : ar;
      var tag = (lang === 'en') ? 'Sample' : 'نموذج توضيحي';
      var note = (lang === 'en')
        ? 'This is a preview of the section layout. The live site shows real reviews only.'
        : 'دي معاينة لشكل القسم. الموقع الحقيقي بيعرض آراء حقيقية بس.';
      tGrid.innerHTML = '<p class="demo-note">' + note + '</p>' + rows.map(function (r) {
        var stars = '';
        for (var i = 0; i < 5; i++) stars += '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>';
        return '<figure class="tcard tcard--demo">' +
          '<span class="tcard__tag">' + tag + '</span>' +
          '<span class="tcard__mark" aria-hidden="true">\u201d</span>' +
          '<blockquote class="tcard__text">' + r[3] + '</blockquote>' +
          '<figcaption class="tcard__foot"><span class="tcard__ini" aria-hidden="true">' + r[0].slice(0, 1) + '</span>' +
          '<span class="tcard__by"><span class="tcard__name">' + r[0] + '</span>' +
          '<span class="tcard__role">' + r[2] + ' · ' + r[1] + '</span>' +
          '<span class="stars" role="img" aria-label="5 / 5">' + stars + '</span></span></figcaption></figure>';
      }).join('');
      if (hostSec) hostSec.hidden = false;
    };
    demo();
  }
})();

/* ---------- live numbers + packages, read from the API ---------- */
(function () {
  var API = 'https://fatema-alzahraa.onrender.com';
  var isEN = ((document.documentElement.lang || 'ar').slice(0, 2) === 'en');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) {
    var v = Number(n);
    if (!isFinite(v)) return String(n == null ? '' : n);
    try { return v.toLocaleString(isEN ? 'en-US' : 'ar-EG'); } catch (e) { return String(v); }
  }
  function getJSON(path, ms, done) {
    if (!window.fetch) { done(null); return; }
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, ms || 6000);
    fetch(API + path, { signal: ctrl ? ctrl.signal : undefined, headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { clearTimeout(timer); done(d); })
      .catch(function () { clearTimeout(timer); done(null); });
  }
  function pickArray(d, keys) {
    if (Array.isArray(d)) return d;
    if (d && typeof d === 'object') {
      for (var i = 0; i < keys.length; i++) { if (Array.isArray(d[keys[i]])) return d[keys[i]]; }
    }
    return [];
  }
  function countUp(el, target) {
    if (reduce || !window.requestAnimationFrame) { el.textContent = num(target); return; }
    var t0 = null, dur = 1200;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = num(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step); else el.textContent = num(target);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- stats ---------------- */
  var STAT_KEYS = [
    ['students', isEN ? 'Students' : 'طالب'],
    ['teachers', isEN ? 'Teachers' : 'معلم'],
    ['classes_completed', isEN ? 'Sessions completed' : 'حصة مكتملة'],
    ['countries', isEN ? 'Countries' : 'دولة'],
    ['guardians', isEN ? 'Parents' : 'ولي أمر'],
    ['reviews', isEN ? 'Reviews' : 'تقييم']
  ];
  function renderStats(box, data, extra, limit) {
    if (!box || !data || typeof data !== 'object') return false;
    var rows = [];
    for (var i = 0; i < STAT_KEYS.length; i++) {
      var v = Number(data[STAT_KEYS[i][0]]);
      if (isFinite(v) && v > 0) rows.push([v, STAT_KEYS[i][1]]);
    }
    if (!rows.length) return false;
    if (limit) rows = rows.slice(0, limit);
    box.innerHTML = rows.map(function (r) {
      return '<div class="numcard ' + (extra || '') + '">' +
        '<span class="numcard__num" data-to="' + r[0] + '">' + num(reduce ? r[0] : 0) + '</span>' +
        '<span class="numcard__lab">' + esc(r[1]) + '</span></div>';
    }).join('');
    var nodes = box.querySelectorAll('.numcard__num');
    for (var j = 0; j < nodes.length; j++) countUp(nodes[j], Number(nodes[j].getAttribute('data-to')));
    return true;
  }
  var sGrid = document.getElementById('statsGrid');
  var sNote = document.getElementById('statsNote');
  if (sGrid) {
    getJSON('/api/stats', 6000, function (d) {
      if (!renderStats(sGrid, d, '', 6)) { sGrid.hidden = true; if (sNote) sNote.hidden = false; }
    });
  }
  var tNums = document.getElementById('statsTeaserNums');
  if (tNums) {
    var tSec = document.getElementById('statsTeaser');
    getJSON('/api/stats', 6000, function (d) {
      if (renderStats(tNums, d, 'numcard--teaser', 3)) { if (tSec) tSec.hidden = false; }
    });
  }

  /* ---------------- visitor country (cached per session) ---------------- */
  var GEO_KEY = 'fz_country';
  function cachedCountry() {
    try { return sessionStorage.getItem(GEO_KEY); } catch (e) { return null; }
  }
  function storeCountry(c) {
    try { sessionStorage.setItem(GEO_KEY, c); } catch (e) {}
  }
  function lookupCountry(done) {
    var c = cachedCountry();
    if (c) { done(c); return; }
    var sources = [
      ['https://ipwho.is/', function (d) { return d && d.success !== false && d.country_code; }],
      ['https://ipapi.co/json/', function (d) { return d && d.country_code; }]
    ];
    var i = 0;
    function next() {
      if (i >= sources.length) { done('EG'); return; }
      var src = sources[i++];
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 2500);
      fetch(src[0], { signal: ctrl ? ctrl.signal : undefined, headers: { 'Accept': 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
          clearTimeout(timer);
          var code = src[1](d);
          if (code && /^[A-Za-z]{2}$/.test(String(code))) {
            var up = String(code).toUpperCase();
            storeCountry(up);
            done(up);
          } else { next(); }
        })
        .catch(function () { clearTimeout(timer); next(); });
    }
    next();
  }
  function loadPackages(done) {
    lookupCountry(function (cc) {
      getJSON('/api/packages?country=' + encodeURIComponent(cc), 6000, done);
    });
  }

  /* ---------------- packages ---------------- */
  var CUR = {
    EGP: ['ج.م', 'EGP'], USD: ['دولار', 'USD'], SAR: ['ر.س', 'SAR'], AED: ['د.إ', 'AED'],
    KWD: ['د.ك', 'KWD'], QAR: ['ر.ق', 'QAR'], JOD: ['د.أ', 'JOD'], NGN: ['نايرا', 'NGN'],
    GBP: ['جنيه إسترليني', 'GBP'], EUR: ['يورو', 'EUR']
  };
  var PERIOD = {
    month: ['شهر', 'month'], monthly: ['شهر', 'month'], '30_days': ['شهر', 'month'],
    quarter: ['فصل', 'term'], quarterly: ['فصل', 'term'], term: ['فصل', 'term'], '3_months': ['فصل', 'term'],
    year: ['سنة', 'year'], yearly: ['سنة', 'year'], annual: ['سنة', 'year'],
    week: ['أسبوع', 'week'], weekly: ['أسبوع', 'week'],
    session: ['حصة', 'session'], hour: ['ساعة', 'hour']
  };
  function money(p) {
    var v = Number(p.price);
    var cur = CUR[String(p.currency || 'EGP').toUpperCase()] || [String(p.currency || ''), String(p.currency || '')];
    var amount = isFinite(v) && p.price !== null && p.price !== '' ? num(v) : String(p.price == null ? '' : p.price);
    if (!amount) return '';
    var per = PERIOD[String(p.period || '').toLowerCase().trim()] || null;
    return isEN ? (amount + ' ' + cur[1] + (per ? ' / ' + per[1] : '')) : (amount + ' ' + cur[0] + (per ? ' / ' + per[0] : ''));
  }
  function asList(v) {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string' && v.trim()) {
      try { var j = JSON.parse(v); if (Array.isArray(j)) return j; } catch (e) {}
      return v.split(/\r?\n|؛|;/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return [];
  }
  function pkgCard(p, teaser) {
    var name = isEN ? (p.name_en || p.name_ar) : (p.name_ar || p.name_en);
    var desc = isEN ? (p.description_en || p.description_ar) : (p.description_ar || p.description_en);
    var feats = asList(isEN ? (p.features_en || p.features_ar) : (p.features_ar || p.features_en));
    if (teaser) feats = feats.slice(0, 2);
    var chips = [];
    if (p.sessions) chips.push(num(p.sessions) + ' ' + (isEN ? 'sessions' : 'حصة'));
    var dur = isEN ? (p.duration_label_en || p.duration_label_ar) : (p.duration_label_ar || p.duration_label_en);
    if (dur) {
      var digits = function (v) { return String(v).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).replace(/[^0-9]/g, ''); };
      if (!chips.length || digits(dur) !== digits(chips[0])) chips.push(dur);
    }
    var price = money(p);
    var tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
    var html = '<article class="pkg reveal in' + (p.is_featured ? ' pkg--feat' : '') + '">';
    if (p.is_featured) html += '<span class="pkg__badge">' + (isEN ? 'Featured' : 'الباقة المميزة') + '</span>';
    html += '<h3 class="pkg__name">' + esc(name) + '</h3>';
    if (desc) html += '<p class="pkg__desc">' + esc(desc) + '</p>';
    if (price) html += '<div class="pkg__price"><span class="pkg__amount">' + esc(price.split(' / ')[0]) + '</span>' +
      (price.indexOf(' / ') > -1 ? '<span class="pkg__per">/ ' + esc(price.split(' / ')[1]) + '</span>' : '') + '</div>';
    if (chips.length) html += '<div class="pkg__chips">' + chips.map(function (c) { return '<span class="pkg__chip">' + esc(c) + '</span>'; }).join('') + '</div>';
    if (feats.length) html += '<ul class="pkg__feats">' + feats.map(function (f) { return '<li>' + tick + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul>';
    if (!teaser) html += '<div class="pkg__cta"><a class="btn btn--gold" href="register.html">' + (isEN ? 'Register for this plan' : 'سجّل في الباقة دي') + '</a></div>';
    return html + '</article>';
  }
  function renderPkgs(grid, empty, data, teaser) {
    if (!grid) return;
    var items = pickArray(data, ['packages', 'items', 'data']).filter(function (p) {
      return p && (p.name_ar || p.name_en);
    });
    items.sort(function (a, b) { return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0); });
    if (teaser) items = items.slice(0, 3);
    if (!items.length) { if (grid.getAttribute('data-baked') === '1' && grid.children.length) { grid.hidden = false; if (empty) empty.hidden = true; return; } grid.hidden = true; if (empty) empty.hidden = false; return; }
    grid.innerHTML = items.map(function (p) { return pkgCard(p, teaser); }).join('');
    grid.hidden = false;
    if (empty) empty.hidden = true;
  }
  var pGrid = document.getElementById('pkgGrid');
  if (pGrid) {
    loadPackages(function (d) { renderPkgs(pGrid, document.getElementById('pkgEmpty'), d, false); });
  }
  var ptGrid = document.getElementById('pkgTeaserGrid');
  if (ptGrid) {
    loadPackages(function (d) { renderPkgs(ptGrid, document.getElementById('pkgTeaserEmpty'), d, true); });
  }
})();

/* ---------- method: the mushaf page follows the step in view ---------- */
(function () {
  var page = document.getElementById('mpage');
  var tag = document.getElementById('mpageTag');
  var steps = document.querySelectorAll('.mstep');
  if (!page || !steps.length) return;
  var en = (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
  var L = en
    ? { '1': 'Recites — new passage', '2': 'Corrected — one place', '3': 'Revision confirmed — near and far' }
    : { '1': 'يُسمِّع — الجديد', '2': 'يُصحَّح — موضع واحد', '3': 'تُثبَّت المراجعة — القريب والبعيد' };
  function set(n) {
    page.setAttribute('data-state', n);
    if (tag) tag.textContent = L[n] || '';
    steps.forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-step') === n); });
  }
  if (!('IntersectionObserver' in window)) { set('1'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) set(e.target.getAttribute('data-step')); });
  }, { threshold: 0, rootMargin: '-50% 0px -50% 0px' });
  steps.forEach(function (s) { io.observe(s); });
})();

/* ---------- pathways rail ---------- */
(function () {
  var rail = document.querySelector('.path__rail');
  if (!rail) return;
  var stops = Array.prototype.slice.call(rail.querySelectorAll('.path__stop'));
  var line = document.getElementById('pathLine');
  var panel = document.querySelector('.path__panel');
  var ghost = null;
  if (panel) { ghost = document.createElement('span'); ghost.className = 'path__ghost'; ghost.setAttribute('aria-hidden', 'true'); panel.appendChild(ghost); }
  var K = document.getElementById('pathK'), H = document.getElementById('pathH'),
      D = document.getElementById('pathD'), L = document.getElementById('pathLevel');
  var en = (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
  var ORD = en ? ['one', 'two', 'three', 'four', 'five', 'six'] : ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
  function select(i) {
    var b = stops[i];
    if (!b) return;
    stops.forEach(function (s, j) {
      s.classList.toggle('is-active', j === i);
      s.setAttribute('aria-selected', j === i ? 'true' : 'false');
    });
    if (line) {
      line.style.width = (100 / stops.length) + '%';
      line.style.marginInlineStart = (i * 100 / stops.length) + '%';
    }
    if (K) K.textContent = (en ? 'Path ' + ORD[i] : 'المسار ' + ORD[i]);
    if (H) H.textContent = b.getAttribute('data-h') || '';
    if (D) D.textContent = b.getAttribute('data-d') || '';
    if (L) L.textContent = b.getAttribute('data-k') || '';
    if (ghost) ghost.textContent = b.getAttribute('data-n') || '';
  }
  stops.forEach(function (b, i) {
    b.addEventListener('click', function () { select(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        var next = (e.key === 'ArrowLeft' ? i + 1 : i - 1 + stops.length) % stops.length;
        stops[next].focus(); select(next);
      }
    });
  });
  select(0);
})();

/* reveal (new system) */
(function(){
  var els=[].slice.call(document.querySelectorAll('.reveal'));
  if(!els.length) return;
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches){
    els.forEach(function(e){e.classList.add('in')}); return;
  }
  var io=new IntersectionObserver(function(en){
    en.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target);} });
  },{threshold:0.15,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(e){io.observe(e)});
  setTimeout(function(){els.forEach(function(e){e.classList.add('in')})},2500);
})();
