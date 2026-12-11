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

  /* ---------- testimonials (data-driven) ---------- */
  var tGrid = document.getElementById('tGrid');
  if (tGrid && window.TESTIMONIALS) {
    var lang = (document.documentElement.lang || 'ar').slice(0, 2);
    var items = (window.TESTIMONIALS[lang] || window.TESTIMONIALS.ar || []);
    if (items.length) {
      tGrid.innerHTML = items.map(function (t) {
        return '<figure class="tcard reveal in">' +
          '<span class="tcard__mark" aria-hidden="true">\u201d</span>' +
          '<blockquote class="tcard__text">' + t.text + '</blockquote>' +
          '<figcaption class="tcard__foot"><span class="tcard__ini" aria-hidden="true">' + t.initial + '</span>' +
          '<span class="tcard__role">' + t.role + '</span></figcaption></figure>';
      }).join('');
    } else {
      tGrid.innerHTML = '<p class="tempty">' + (lang === 'en' ? 'Real parent reviews will be published here.' : 'آراء أولياء الأمور الحقيقية هتتنشر هنا.') + '</p>';
    }
  }
})();
