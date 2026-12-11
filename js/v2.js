/* Shadows — direction v2 behaviour. No audio, no gate, no intro, no scroll owl.
   Jobs: language, mobile menu, word-by-word headings, case plates that open once,
   work videos that play only while on screen, the contact form.
   No scroll listeners and no per-frame work: everything is a CSS transition. */
(function () {
  'use strict';

  /* ---------- CONTACT FORM ENDPOINT ----------
     Web3Forms:  FORM_ENDPOINT = 'https://api.web3forms.com/submit', FORM_ACCESS_KEY = 'your-key'
     Formspree:  FORM_ENDPOINT = 'https://formspree.io/f/yourFormId', FORM_ACCESS_KEY = ''
     While it says PLACEHOLDER the form shows the "not activated" message and sends nothing. */
  var FORM_ENDPOINT = 'PLACEHOLDER_FORM_ENDPOINT';
  var FORM_ACCESS_KEY = '';
  /* -------------------------------------------- */

  var root = document.documentElement;
  var AR = window.SHADOWS_AR || {}, EN = window.SHADOWS_EN || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = 'en';
  if (reduce) root.classList.add('motion-off');

  /* ---------- word by word ---------- */
  function splitWords(el) {
    el.classList.remove('in');
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('dot')) walk(n);
      });
    })(el);
    $$('.w', el).forEach(function (w, i) { w.style.transitionDelay = (i * 65) + 'ms'; });
  }
  function splitAll() { $$('[data-words]').forEach(splitWords); }

  /* ---------- one reveal system: headings by word, blocks by fade, cases by opening ---------- */
  var words = [], blocks = [], cases = [];
  function collect() {
    words = $$('[data-words]');
    blocks = $$('.reveal');
    cases = $$('.case');
  }
  function show(el) { el.classList.add('in'); }

  function start() {
    if (reduce || !('IntersectionObserver' in window)) {
      words.concat(blocks).concat(cases).forEach(show);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        show(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    words.concat(blocks).concat(cases).forEach(function (n) { io.observe(n); });
  }
  function revealInView() {
    var h = window.innerHeight;
    words.concat(blocks).concat(cases).forEach(function (n) {
      var r = n.getBoundingClientRect();
      if (r.top < h * 0.9 && r.bottom > 0) show(n);
    });
  }

  /* ---------- language ---------- */
  var nodes = $$('[data-i18n]');
  nodes.forEach(function (n) { n._en = n.innerHTML; });
  var metaEn = {
    title: document.title,
    d: $('meta[name="description"]').content,
    og: $('meta[property="og:description"]').content,
    tw: $('meta[name="twitter:description"]').content
  };
  var META = window.SHADOWS_AR_META || {};
  var ogTitle = $('meta[property="og:title"]'), twTitle = $('meta[name="twitter:title"]');

  function setLang(l, remember) {
    lang = l;
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      n.innerHTML = (l === 'ar' && AR[k]) ? AR[k] : n._en;
    });
    $('#langToggle').textContent = l === 'ar' ? 'English' : 'العربية';
    var ar = l === 'ar';
    if (ar && META.title) {
      document.title = META.title;
      $('meta[name="description"]').content = META.description || metaEn.d;
      $('meta[property="og:description"]').content = META.ogDescription || metaEn.og;
      $('meta[name="twitter:description"]').content = META.twDescription || metaEn.tw;
    } else {
      document.title = metaEn.title;
      $('meta[name="description"]').content = metaEn.d;
      $('meta[property="og:description"]').content = metaEn.og;
      $('meta[name="twitter:description"]').content = metaEn.tw;
    }
    ogTitle.content = twTitle.content = document.title;
    var wa = $('.wa'); if (wa) wa.setAttribute('aria-label', ar ? 'تواصل معانا على واتساب' : 'Chat with us on WhatsApp');
    splitAll();
    if (remember) { try { localStorage.setItem('shadows-lang', l); } catch (e) {} }
  }

  var saved = null;
  try { saved = localStorage.getItem('shadows-lang'); } catch (e) {}
  var q = /[?&]lang=(ar|en)/.exec(location.search);
  var pref = q ? q[1] : saved || ((navigator.language || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en');

  collect();
  setLang(pref, false);
  start();
  revealInView();

  $('#langToggle').addEventListener('click', function () {
    setLang(lang === 'ar' ? 'en' : 'ar', true);
    revealInView();
  });

  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- mobile menu ---------- */
  var burger = $('#burger'), nav = $('#navLinks');
  function closeMenu() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- work videos: load and play only while on screen, muted ----------
     Add a file and give the <video> a data-src: <video data-src="assets/work/c1.mp4" poster="assets/work/c1.jpg"> */
  var vids = $$('video[data-src]');
  $$('.case, .hero').forEach(function (c) {
    var v = c.querySelector('video[data-src]');
    if (v) c.classList.add('has-src');
  });
  /* a slow or data-saving phone keeps the dark plate instead of pulling a video */
  var conn = navigator.connection || {};
  var lightNet = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  if (lightNet) vids = [];
  function stopAll(except) { vids.forEach(function (v) { if (v !== except && !v.paused) { try { v.pause(); } catch (e) {} } }); }
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target, src = v.getAttribute('data-src');
        if (!src) return;
        if (en.isIntersecting) {
          if (!v.src) v.src = src;
          stopAll(v);
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) { try { v.pause(); } catch (e) {} }
      });
    }, { threshold: 0.4 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  vids.forEach(function (v) {
    v.addEventListener('click', function () {
      var src = v.getAttribute('data-src'); if (!src) return;
      if (!v.src) v.src = src;
      if (v.paused) { stopAll(v); v.play().catch(function () {}); } else v.pause();
    });
  });

  /* ---------- contact form ---------- */
  var form = $('#form'), status = $('#formStatus'), send = $('#send');
  function say(k) { if (status) status.textContent = (lang === 'ar' ? AR[k] : EN[k]) || (AR[k] || ''); }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      if (d.get('botcheck')) return;
      var name = (d.get('name') || '').toString().trim();
      var contact = (d.get('contact') || '').toString().trim();
      var msg = (d.get('message') || '').toString().trim();
      if (!name || !contact || !msg) { say('f.req'); return; }
      if (FORM_ENDPOINT.indexOf('PLACEHOLDER') === 0) { say('f.inactive'); return; }
      var body = { name: name, contact: contact, message: msg, page: location.href };
      if (FORM_ACCESS_KEY) body.access_key = FORM_ACCESS_KEY;
      send.disabled = true; say('f.sending');
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body)
      }).then(function (r) { if (!r.ok) throw new Error('bad'); form.reset(); say('f.ok'); })
        .catch(function () { say('f.err'); })
        .then(function () { send.disabled = false; });
    });
  }
})();
