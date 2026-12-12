/* ==========================================================================
   fx.js — حركة الصفحة الرئيسية على نمط Framer
   Appear / Text Effect / Scroll Transform / Sticky / Ticker / Micro-interactions
   بدون أي مكتبة خارجية. لو المتصفح بيحترم prefers-reduced-motion مفيش أي حركة.
   ========================================================================== */
(function () {
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  if (!('IntersectionObserver' in window)) return;

  root.classList.add('fx-on');

  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------------- 1) Text Effect: تقسيم العناوين لكلمات ---------------- */
  function splitWords(el) {
    if (!el || el.getAttribute('data-fx-split')) return el;
    el.setAttribute('data-fx-split', '1');
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    var texts = [], n;
    while ((n = walker.nextNode())) { if (n.nodeValue && n.nodeValue.trim()) texts.push(n); }
    texts.forEach(function (t) {
      var frag = doc.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(part)); return; }
        var w = doc.createElement('span'); w.className = 'fxw';
        var i = doc.createElement('span'); i.className = 'fxw__i'; i.textContent = part;
        w.appendChild(i); frag.appendChild(w);
      });
      if (t.parentNode) t.parentNode.replaceChild(frag, t);
    });
    el.classList.add('fx-words');
    qsa('.fxw__i', el).forEach(function (w, i) { w.style.setProperty('--fx-d', i * 55); });
    return el;
  }

  var heads = qsa('main h1, .section__head h2, .band h2');
  heads.forEach(splitWords);

  /* ---------------- 2) Appear: مجموعات بتتابع ---------------- */
  var groups = [
    ['.banner__text', '*', 90],
    ['.section__head', '*', 80],
    ['.grid3', '*', 90],
    ['.grid4', '*', 90],
    ['.trust-row', '*', 70],
    ['.points', 'li', 90],
    ['.statsbar', '.statsbar__cell', 85],
    ['.steps', '.step', 110],
    ['.faq', 'details', 60],
    ['.band__inner', '*', 80],
    ['.revcar', '.revcard', 90],
    ['.record__text', '.eyebrow, .lead, .link-gold', 80]
  ];

  var targets = [];
  groups.forEach(function (g) {
    qsa(g[0]).forEach(function (box) {
      qsa(g[1], box).forEach(function (el, i) {
        if (el.classList.contains('fx-words')) return;       /* العناوين عندها حركة كلمات */
        if (el.closest && el.closest('.fx-ticker')) return;
        el.classList.add('fx-appear');
        el.style.setProperty('--fx-d', Math.min(i, 6) * g[2]);
        targets.push(el);
      });
    });
  });

  qsa('.tutor__fig, .mihrab, .record__frame, .crest--section, .section__text, .fx-ticker').forEach(function (el) {
    el.classList.add('fx-appear');
    el.style.setProperty('--fx-d', 0);
    targets.push(el);
  });

  /* ---------------- 3) المراقبة ---------------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach(function (el) { io.observe(el); });
  qsa('.fx-words').forEach(function (el) { io.observe(el); });

  /* شبكة أمان: أي حاجة ما اتفتحتش في ٢.٥ ثانية تفتح */
  setTimeout(function () {
    targets.concat(qsa('.fx-words')).forEach(function (el) { el.classList.add('is-in'); });
  }, 2500);

  /* البانر فوق الطية: يفتح فورًا مع تتابع */
  var hero = qsa('.banner .fx-appear, .banner .fx-words');
  requestAnimationFrame(function () {
    hero.forEach(function (el, i) {
      setTimeout(function () { el.classList.add('is-in'); }, 60 + i * 70);
    });
    var mh = doc.querySelector('.banner .mihrab__inner');
    if (mh) setTimeout(function () { mh.classList.add('is-in'); }, 120);
  });

  /* ---------------- 4) شريط التقدم + Parallax + خط الخطوات ---------------- */
  var bar = doc.createElement('div');
  bar.className = 'fx-progress';
  bar.setAttribute('aria-hidden', 'true');
  var fill = doc.createElement('div');
  fill.className = 'fx-progress__bar';
  bar.appendChild(fill);
  doc.body.appendChild(bar);

  var par = [];
  function addPar(el, speed, scale) {
    if (!el) return;
    par.push({ el: el, speed: speed, scale: scale || 1, cur: 0 });
  }
  addPar(doc.querySelector('.mihrab__inner img'), 0.055, 1.12);
  addPar(doc.querySelector('.tutor__fig img'), 0.045, 1.08);

  var steps = doc.querySelector('.steps');
  var stepCells = steps ? qsa('.step', steps) : [];
  if (steps) steps.classList.add('fx-steps');

  var orns = qsa('.orn svg');
  var ticking = false;

  function frame() {
    ticking = false;
    var vh = window.innerHeight || 800;
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    var max = Math.max(1, (doc.documentElement.scrollHeight || 0) - vh);

    fill.style.transform = 'scaleX(' + clamp(y / max, 0, 1).toFixed(4) + ')';

    par.forEach(function (p) {
      var r = p.el.getBoundingClientRect();
      if (r.bottom < -240 || r.top > vh + 240) return;
      var c = (r.top + r.height / 2) - vh / 2;
      var ty = (-c * p.speed);
      if (Math.abs(ty - p.cur) < 0.2) return;
      p.cur = ty;
      p.el.style.transform = 'translate3d(0,' + ty.toFixed(2) + 'px,0) scale(' + p.scale + ')';
    });

    if (steps && stepCells.length) {
      var sr = steps.getBoundingClientRect();
      var p = clamp((vh * 0.82 - sr.top) / (sr.height + vh * 0.18), 0, 1);
      steps.style.setProperty('--fx-p', p.toFixed(3));
      stepCells.forEach(function (c, i) {
        c.classList.toggle('is-lit', p >= (i + 0.55) / stepCells.length);
      });
    }

    orns.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = (r.top - vh / 2) / vh;
      s.style.transform = 'translate3d(0,' + (k * -10).toFixed(2) + 'px,0)';
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  frame();
})();
