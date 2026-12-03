/* Shadows site. Plain JS, no build step. Silent by design: no audio anywhere. */
(function () {
  'use strict';

  /* ---------- CONTACT FORM ENDPOINT ----------
     The form posts here. To activate it (free, no server needed):
       Web3Forms:  get an access key at https://web3forms.com, then set
                   FORM_ENDPOINT = 'https://api.web3forms.com/submit' and FORM_ACCESS_KEY = 'your-key'
       Formspree:  create a form at https://formspree.io, then set
                   FORM_ENDPOINT = 'https://formspree.io/f/yourFormId' and leave FORM_ACCESS_KEY empty
     While it still says PLACEHOLDER, the form shows a "not activated" message and sends nothing. */
  var FORM_ENDPOINT = 'PLACEHOLDER_FORM_ENDPOINT';
  var FORM_ACCESS_KEY = '';
  /* -------------------------------------------- */

  var root = document.documentElement;
  var AR = window.SHADOWS_AR, EN = window.SHADOWS_EN, META = window.SHADOWS_AR_META;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia('(max-width: 700px)').matches || window.matchMedia('(pointer: coarse)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var nodes = [].slice.call(document.querySelectorAll('[data-i18n]'));
  nodes.forEach(function (n) { n._en = n.innerHTML; });
  var metaEn = {
    title: document.title,
    d: $('meta[name="description"]').content,
    og: $('meta[property="og:description"]').content,
    tw: $('meta[name="twitter:description"]').content
  };
  var ogTitle = $('meta[property="og:title"]'), twTitle = $('meta[name="twitter:title"]');
  var lang = 'en';

  function t(key) { return (lang === 'ar' ? AR[key] : EN[key]) || ''; }

  function setLang(l, remember) {
    lang = l;
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      n.innerHTML = (l === 'ar' && AR[k]) ? AR[k] : n._en;
    });
    $('#langToggle').textContent = l === 'ar' ? 'English' : 'العربية';
    var ar = l === 'ar';
    document.title = ar ? META.title : metaEn.title;
    $('meta[name="description"]').content = ar ? META.description : metaEn.d;
    $('meta[property="og:description"]').content = ar ? META.ogDescription : metaEn.og;
    $('meta[name="twitter:description"]').content = ar ? META.twDescription : metaEn.tw;
    ogTitle.content = twTitle.content = document.title;
    $('.wa').setAttribute('aria-label', ar ? 'تواصل معانا على واتساب' : 'Chat with us on WhatsApp');
    $('#heroOwl').alt = ar ? 'رمز البومة الخاص بـ Shadows' : 'Shadows owl symbol';
    if (remember) { try { localStorage.setItem('shadows-lang', l); } catch (e) {} }
  }

  var saved = null;
  try { saved = localStorage.getItem('shadows-lang'); } catch (e) {}
  var q = /[?&]lang=(ar|en)/.exec(location.search);
  var pref = q ? q[1] : saved || ((navigator.language || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en');
  setLang(pref, false);
  $('#langToggle').addEventListener('click', function () {
    setLang(lang === 'ar' ? 'en' : 'ar', true);
    if (introActive) typeLine(true);
  });
  $('#year').textContent = new Date().getFullYear();

  /* ---------- mobile menu ---------- */
  var burger = $('#burger'), links = $('#navLinks');
  function closeMenu() { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = links.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  links.addEventListener('click', closeMenu);

  /* ---------- nav shadow on scroll ---------- */
  var nav = $('#nav');
  function onScroll() { nav.classList.toggle('nav--solid', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- nav scrollspy ---------- */
  if ('IntersectionObserver' in window) {
    var spy = [].slice.call(links.querySelectorAll('a'));
    var secs = spy.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        spy.forEach(function (a) { a.classList.toggle('on', document.querySelector(a.getAttribute('href')) === e.target); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (el) { if (el) so.observe(el); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = [].slice.call(document.querySelectorAll('.card,.tile,.steps li,.values li,.channel,.form,.sec h2,.faq__i,.sec .eyebrow,.sec .lead'));
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('reveal-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* The old owl intro is gone: the gate-to-scroll owl flow (js/flow.js) replaced it. */
  var introActive = false;

  /* ---------- embers (lazy, no WebGL, skipped on phones and reduced motion) ---------- */
  var canvas = $('#embers');
  if (!reduce && !small && canvas.getContext) {
    var ctx = canvas.getContext('2d'), parts = [], sparks = [], W = 0, H = 0, raf = 0, visible = true;
    var resize = function () {
      var r = canvas.parentNode.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    var spawn = function (init, ash) {
      if (ash) return { ash: 1, x: Math.random() * W, y: init ? Math.random() * H : -10, r: Math.random() * 1.2 + .5,
        vy: -(Math.random() * .35 + .12), vx: (Math.random() - .5) * .2, a: Math.random() * .25 + .08, ph: Math.random() * 6.28 };
      return { x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: Math.random() * 1.8 + .4,
        vy: Math.random() * .5 + .2, vx: (Math.random() - .5) * .25, a: Math.random() * .7 + .2, ph: Math.random() * 6.28 };
    };
    var frame = function (ts) {
      raf = 0; if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p, i) {
        p.y -= p.vy; p.x += p.vx + Math.sin(ts / 900 + p.ph) * .15;
        if (p.ix || p.iy) { p.x += p.ix; p.y += p.iy; p.ix *= .92; p.iy *= .92; }
        if (p.ash) { if (p.y > H + 10) parts[i] = spawn(false, true); ctx.globalAlpha = p.a; ctx.fillStyle = '#AFAAAF'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); return; }
        if (p.y < -10) parts[i] = spawn(false);
        var f = Math.max(0, Math.min(1, p.y / H));
        ctx.globalAlpha = p.a * f * (.6 + .4 * Math.sin(ts / 400 + p.ph));
        ctx.fillStyle = p.r > 1.4 ? '#ff4a3d' : '#E11827';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        if (p.r > 1.3) { ctx.globalAlpha *= .18; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.4, 0, 6.283); ctx.fill(); }
      });
      for (var s = sparks.length - 1; s >= 0; s--) {
        var k = sparks[s]; k.x += k.vx; k.y += k.vy; k.vy += .06; k.vx *= .985; k.life -= .018;
        if (k.life <= 0) { sparks.splice(s, 1); continue; }
        ctx.globalAlpha = k.life; ctx.fillStyle = k.life > .6 ? '#ffd2c8' : '#ff4a3d';
        ctx.beginPath(); ctx.arc(k.x, k.y, 1.2 + k.life * 1.4, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    var start = function () {
      resize(); parts = []; for (var i = 0; i < 120; i++) parts.push(spawn(true)); for (var j = 0; j < 34; j++) parts.push(spawn(true, true));
      var hero = $('#top');
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame);
      }).observe(hero);
      window.addEventListener('resize', resize);
      raf = requestAnimationFrame(frame);
    };
    // lazy: only after the page is idle
    (window.requestIdleCallback || function (f) { setTimeout(f, 800); })(start);
  }

  /* ---------- contact form ---------- */
  var form = $('#form'), status = $('#formStatus'), send = $('#send');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    if (d.get('botcheck')) return;
    if (!d.get('name').trim() || !d.get('contact').trim() || !d.get('message').trim()) {
      status.textContent = t('f.req'); status.className = 'form__status err'; return;
    }
    if (FORM_ENDPOINT.indexOf('PLACEHOLDER') !== -1) {
      status.textContent = t('f.inactive'); status.className = 'form__status err'; return;
    }
    if (FORM_ACCESS_KEY) { d.append('access_key', FORM_ACCESS_KEY); d.append('subject', 'New message from the Shadows website'); }
    send.disabled = true; status.textContent = t('f.sending'); status.className = 'form__status';
    fetch(FORM_ENDPOINT, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json().catch(function () { return {}; }); })
      .then(function () { status.textContent = t('f.ok'); status.className = 'form__status ok'; form.reset(); })
      .catch(function () { status.textContent = t('f.err'); status.className = 'form__status err'; })
      .then(function () { send.disabled = false; });
  });
})();
