/* Shadows — direction v2 behaviour. No audio, no gate, no intro, no scroll-follow owl.
   Only four jobs: language, mobile menu, one reveal, the contact form. */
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
    if (remember) { try { localStorage.setItem('shadows-lang', l); } catch (e) {} }
  }

  var saved = null;
  try { saved = localStorage.getItem('shadows-lang'); } catch (e) {}
  var q = /[?&]lang=(ar|en)/.exec(location.search);
  var pref = q ? q[1] : saved || ((navigator.language || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en');
  setLang(pref, false);
  $('#langToggle').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar', true); });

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

  /* ---------- the only motion: one fade as sections arrive ---------- */
  var rev = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    root.classList.add('reveal-off');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(function (n) { io.observe(n); });
  }

  /* ---------- work videos: load and play only when on screen, muted, no audio track ----------
     Drop a file and give the <video> a data-src: <video data-src="assets/work/c1.mp4" poster="assets/work/c1.jpg"> */
  var vids = $$('.case__media video');
  function stopAll(except) {
    vids.forEach(function (v) { if (v !== except && !v.paused) { try { v.pause(); } catch (e) {} } });
  }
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
    }, { threshold: 0.45 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  vids.forEach(function (v) {
    v.addEventListener('click', function () {
      if (!v.getAttribute('data-src')) return;
      if (!v.src) v.src = v.getAttribute('data-src');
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
      }).then(function (r) {
        if (!r.ok) throw new Error('bad');
        form.reset(); say('f.ok');
      }).catch(function () { say('f.err'); })
        .then(function () { send.disabled = false; });
    });
  }
})();
