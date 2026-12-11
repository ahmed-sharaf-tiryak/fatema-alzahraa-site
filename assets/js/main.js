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
    name: 'Name: ', phone: 'WhatsApp: ', program: 'Program: ', age: 'Age: ', note: 'Notes: '
  } : {
    day: 'التبديل إلى الوضع النهاري', night: 'التبديل إلى الوضع الليلي',
    errName: 'اكتب الاسم من فضلك', errPhone: 'اكتب رقم واتساب صحيح', errProgram: 'اختر البرنامج',
    intro: 'السلام عليكم، أرغب في حجز جلسة تجريبية مجانية في مركز فاطمة الزهراء التعليمي.',
    name: 'الاسم: ', phone: 'رقم الواتساب: ', program: 'البرنامج: ', age: 'العمر: ', note: 'ملاحظات: '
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

  /* ---------- trial form -> whatsapp ---------- */
  var form = document.getElementById('trialForm');
  if (form) {
    var ok = document.getElementById('formOk');
    var setErr = function (id, msg) {
      var field = document.getElementById(id);
      if (!field) return;
      var wrap = field.closest('.field');
      var slot = wrap ? wrap.querySelector('.field__err') : null;
      if (wrap) wrap.classList.toggle('has-error', !!msg);
      if (slot) slot.textContent = msg || '';
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var program = form.program.value;
      var age = form.age.value.trim();
      var note = form.note.value.trim();
      var digits = phone.replace(/[^\d]/g, '');
      var bad = false;

      if (name.length < 2) { setErr('fName', T.errName); bad = true; } else setErr('fName', '');
      if (digits.length < 8) { setErr('fPhone', T.errPhone); bad = true; } else setErr('fPhone', '');
      if (!program) { setErr('fProgram', T.errProgram); bad = true; } else setErr('fProgram', '');
      if (bad) {
        var first = form.querySelector('.has-error input, .has-error select');
        if (first) first.focus();
        return;
      }

      var lines = [
        T.intro,
        '',
        T.name + name,
        T.phone + phone,
        T.program + program
      ];
      if (age) lines.push(T.age + age);
      if (note) lines.push(T.note + note);

      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      if (ok) ok.hidden = false;
    });

    ['fName', 'fPhone', 'fProgram'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { setErr(id, ''); });
    });
  }

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
