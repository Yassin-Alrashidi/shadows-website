/* Shadows owl flow. A black gate shows only the owl. A tap, click or Enter opens the site from the top,
   the owl flies into the hero spot, then follows the scroll and stops at each section with a short
   caption (the section's own label). Silent. No cursor or mouse effects. Layered 2D owl rig drawn with three.js.
   First visit only (localStorage "shadows-gate"). Add ?gate=1 to the address to see the gate again.
   No WebGL, save-data or a failure: the page falls back to the static hero owl and no gate. */
(function () {
  'use strict';
  var html = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cvs = $('#flow'), capEl = $('#cap'), gateBtn = $('#gateBtn');
  var lenis = function () { return window.shadowsLenis || null; };

  function fallback() {
    html.classList.remove('has-flow', 'gate', 'lock', 'entering');
    html.classList.add('no-flow');
    document.dispatchEvent(new Event('shadows:intro-done'));
  }
  if (!cvs || !window.THREE || !html.classList.contains('has-flow')) { if (html.classList.contains('gate')) fallback(); return; }

  var R;
  try { R = new THREE.WebGLRenderer({ canvas: cvs, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { fallback(); return; }
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 10, 6000);
  var IW = 1672, IH = 941, CX = 836, CY = 470;
  var TL = new THREE.TextureLoader();
  function tex(u) { var t = TL.load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  var root = new THREE.Group(), owl = new THREE.Group(); root.add(owl); sc.add(root);

  var gc = document.createElement('canvas'); gc.width = gc.height = 128;
  var gx = gc.getContext('2d'), gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,70,45,.85)'); gr.addColorStop(.3, 'rgba(220,25,25,.3)'); gr.addColorStop(1, 'rgba(120,0,0,0)');
  gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
  var gt = new THREE.CanvasTexture(gc);
  function spr(o, s, x, y, z) { var e = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o })); e.scale.set(s, s, 1); e.position.set(x, y, z); return e; }
  var halo = spr(.5, 1700, 0, -30, -60); halo.renderOrder = -5; owl.add(halo);

  function wingMesh(url, ox, side) {
    var w = 906, h = IH, gs = 34, gy = 12;
    var g = new THREE.PlaneGeometry(w, h, gs, gy);
    var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex(url), transparent: true, depthWrite: false }));
    m.position.z = -30; m.renderOrder = 1;
    var P = g.attributes.position, base = new Float32Array(P.array.length);
    for (var i = 0; i < P.count; i++) {
      var px = ox + (P.getX(i) + w / 2), py = (h / 2 - P.getY(i));
      base[i * 3] = px - CX; base[i * 3 + 1] = -(py - CY); base[i * 3 + 2] = 0; P.setXYZ(i, base[i * 3], base[i * 3 + 1], 0);
    }
    m.frustumCulled = false; owl.add(m);
    return { m: m, P: P, base: base, side: side, px: side < 0 ? -(CX - 720) : (952 - CX), py: -(390 - CY) };
  }
  var WL = wingMesh('assets/o26-wl.webp', 0, -1), WR = wingMesh('assets/o26-wr.webp', CX - 70, 1);
  var bw = 520, bh = 791;
  var bp = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: tex('assets/o26-body.webp'), transparent: true, depthWrite: false }));
  var bodyG = new THREE.Group(); bp.position.set((CX - 260) + bw / 2 - CX, -(150 + bh / 2 - CY), 20); bodyG.add(bp); bp.renderOrder = 3; owl.add(bodyG);
  var eyeG = [spr(.9, 150, 782 - CX, -(419 - CY), 40), spr(.9, 150, 889 - CX, -(419 - CY), 40)];
  eyeG.forEach(function (e) { bodyG.add(e); });

  function sm(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  var VW = 1, VH = 1, wide = true;
  function size() { VW = innerWidth; VH = innerHeight; R.setSize(VW, VH, false); cam.aspect = VW / VH; cam.position.z = (VH / 2) / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); wide = VW >= 820; }
  size(); addEventListener('resize', size);

  /* ---------- the stops: hero, then one per section ---------- */
  var SEL = ['#top', '#services', '#work', '#process', '#manifesto', '#studio', '#faq', '#contact'];
  var secs = SEL.map(function (s) { return $(s); });
  var anchors = [], lastMeasure = -99, frameNo = 0;
  function measure() {
    anchors = secs.map(function (el, i) { if (!el) return 0; return i === 0 ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY - (wide ? 24 : 100)); });
    for (var i = 1; i < anchors.length; i++) if (anchors[i] <= anchors[i - 1]) anchors[i] = anchors[i - 1] + 1;
  }
  measure(); addEventListener('load', measure); addEventListener('resize', measure);
  var wrap = $('#owlWrap');
  function heroStop() {
    var r = wrap ? wrap.getBoundingClientRect() : { left: VW * .15, width: VW * .7, top: VH * .1, height: VH * .4 };
    return { x: r.left + r.width / 2 - VW / 2, y: VH / 2 - (r.top + r.height / 2), w: Math.min(VW * .96, r.width * 1.0) };
  }
  function stop(i) {
    if (i === 0) return heroStop();
    var w = wide ? Math.max(300, Math.min(VW * .24, 440)) : VW * .5;
    var rtl = html.dir === 'rtl' ? -1 : 1, vis = w * (wide ? .44 : .52), topPx = (wide ? 74 : 72) + w * .563 * .5;
    var x = rtl * (VW / 2 - vis - (wide ? 22 : 6)), y = VH / 2 - topPx;
    if (i === 4 && wide) { w *= 1.25; vis = w * .44; x = rtl * (VW / 2 - vis - 22); y = VH / 2 - (74 + w * .563 * .5); }
    return { x: x, y: y, w: w };
  }
  function pathAt(s) {
    var i = Math.min(7, Math.max(0, Math.floor(s))), t = sm(.34, .66, s - i);
    var a = stop(i), b = stop(Math.min(7, i + 1));
    if (i === 7) t = 0;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * 26, w: a.w + (b.w - a.w) * t };
  }
  function sFromScroll() {
    var y = scrollY, n = anchors.length - 1;
    if (y <= anchors[0]) return 0;
    if (y >= anchors[n]) return n;
    for (var i = 0; i < n; i++) if (y < anchors[i + 1]) return i + (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
    return n;
  }

  /* ---------- captions: the section's own label, in the page's language ---------- */
  function capText(i) {
    var el = secs[i]; if (!el || i === 0) return '';
    var lab = el.querySelector('.eyebrow'), txt = '', num = '';
    if (i === 4) { var r = el.querySelector('.mf-line--red'); txt = r ? r.textContent.trim() : ''; }
    else if (lab) {
      txt = lab.textContent.trim();
      var all = [].slice.call(document.querySelectorAll('.sec')), k = all.indexOf(el);
      if (k >= 0) num = (k + 1 < 10 ? '0' : '') + (k + 1);
    }
    return num ? '<b>' + num + '</b>' + txt : txt;
  }
  var capKey = '';

  /* ---------- gate ---------- */
  var gate = html.classList.contains('gate'), entering = false, gT = gate ? 0 : 1;
  var lz = lenis(); if (gate && lz && lz.stop) lz.stop();
  function enter() {
    if (!gate || entering) return;
    entering = true;
    try { localStorage.setItem('shadows-gate', '1'); } catch (e) {}
    html.classList.add('entering'); html.classList.remove('lock');
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    window.scrollTo(0, 0);
    var l = lenis(); if (l) { if (l.scrollTo) l.scrollTo(0, { immediate: true }); if (l.start) l.start(); }
    document.dispatchEvent(new Event('shadows:intro-done'));
    if (reduce) gT = 1;
    setTimeout(function () { html.classList.remove('gate', 'entering'); }, 1150);
  }
  if (gate) { gateBtn.addEventListener('click', enter); setTimeout(function () { try { gateBtn.focus({ preventScroll: true }); } catch (e) {} }, 60); }


  /* ---------- grab the owl itself: drag to move it, drag it off the edge to park it as an icon ---------- */
  var hit = $('#owlHit'), icon = $('#owlIcon');
  var st = { min: false, pin: null };
  try { var sv = JSON.parse(localStorage.getItem('shadows-owl') || 'null'); if (sv) { st.min = !!sv.min; st.pin = sv.pin && isFinite(sv.pin.fx) && isFinite(sv.pin.fy) ? sv.pin : null; } } catch (e) {}
  function save() { try { localStorage.setItem('shadows-owl', JSON.stringify(st)); } catch (e) {} }
  var xf = { from: null, t: 1 }, lastP = null, drag = null;
  function mode() { xf.from = lastP ? { x: lastP.x, y: lastP.y, w: lastP.w } : null; xf.t = xf.from ? 0 : 1; if (reduce) xf.t = 1; }
  function lbl() {
    var ar = html.lang === 'ar';
    hit.setAttribute('aria-label', ar ? 'البومة. الأسهم للتحريك، وM لتصغيرها، وHome لإرجاعها' : 'The owl. Arrow keys move it, M parks it as an icon, Home puts it back');
    icon.setAttribute('aria-label', ar ? 'اظهر البومة' : 'Show the owl'); icon.title = icon.getAttribute('aria-label');
  }
  function apply() { html.classList.toggle('owl-min', st.min); icon.hidden = !st.min; lbl(); }
  apply();
  function park() { mode(); st.min = true; st.pin = null; save(); apply(); }
  function restore() { mode(); st.min = false; save(); apply(); }
  icon.addEventListener('click', restore);
  function setPin(cx, cy) { st.pin = { fx: cx / VW, fy: cy / VH }; xf.t = 1; }
  function offEdge() { return st.pin && (st.pin.fx < .035 || st.pin.fx > .965 || st.pin.fy < .06 || st.pin.fy > .96); }
  var coarse = false;
  hit.addEventListener('pointerdown', function (e) {
    if (!lastP || st.min || gate) return;
    var touch = e.pointerType === 'touch';
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, active: false, touch: touch, dx: e.clientX - (VW / 2 + lastP.x), dy: e.clientY - (VH / 2 - lastP.y), timer: null };
    if (touch) drag.timer = setTimeout(function () { if (drag) { drag.active = true; html.classList.add('owl-drag', 'owl-grab'); try { hit.setPointerCapture(drag.id); } catch (x) {} if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) {} } }, 150);
    else { try { hit.setPointerCapture(e.pointerId); } catch (x) {} }
  });
  hit.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var moved = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0);
    if (!drag.active) {
      if (drag.touch) { if (moved > 10) { clearTimeout(drag.timer); drag = null; } return; }   // a swipe on touch is a scroll
      if (moved < 4) return; drag.active = true; html.classList.add('owl-drag', 'owl-grab');
    }
    setPin(e.clientX - drag.dx, e.clientY - drag.dy);
  });
  // once a long-press has grabbed the owl, stop the page from scrolling under the finger
  hit.addEventListener('touchmove', function (e) { if (drag && drag.active && e.cancelable) e.preventDefault(); }, { passive: false });
  function end() {
    if (!drag) return; clearTimeout(drag.timer);
    var was = drag.active; drag = null; html.classList.remove('owl-drag', 'owl-grab');
    if (was) { if (offEdge()) park(); else save(); }
  }
  hit.addEventListener('pointerup', end); hit.addEventListener('pointercancel', end);
  hit.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  hit.addEventListener('keydown', function (e) {
    var k = e.key, step = e.shiftKey ? 96 : 24, dx = 0, dy = 0;
    if (k === 'ArrowLeft') dx = -step; else if (k === 'ArrowRight') dx = step; else if (k === 'ArrowUp') dy = -step; else if (k === 'ArrowDown') dy = step;
    else if (k === 'm' || k === 'M') { e.preventDefault(); park(); return; }
    else if (k === 'Home' || k === 'Escape') { e.preventDefault(); mode(); st.pin = null; save(); return; }
    else return;
    e.preventDefault(); if (!lastP) return;
    setPin(Math.min(VW * .97, Math.max(VW * .03, VW / 2 + lastP.x + dx)), Math.min(VH * .94, Math.max(VH * .07, VH / 2 - lastP.y + dy))); save();
  });
  new MutationObserver(lbl).observe(html, { attributes: true, attributeFilter: ['lang'] });
  function iconStop() {
    var rtl = html.dir === 'rtl' ? 1 : -1; // icon sits on the side opposite the WhatsApp button
    var sx = rtl > 0 ? VW - 18 - 28 : 18 + 28, sy = VH - 18 - 28;
    return { x: sx - VW / 2, y: VH / 2 - sy, w: 110 };
  }
  function pinStop() { var b = stop(1); return { x: st.pin.fx * VW - VW / 2, y: VH / 2 - st.pin.fy * VH, w: b.w }; }

  var phase = 0, vel = 0, fold = 0, pS = null, tm = 0, pitch = 0, roll = 0, rx = 0;
  function bend(W, ang, fold, ph) {
    var P = W.P, b = W.base, side = W.side, span = 760;
    for (var i = 0; i < P.count; i++) {
      var dx = b[i * 3] - W.px, dy = b[i * 3 + 1] - W.py;
      var out = side < 0 ? -dx : dx, t = Math.min(1, Math.max(0, out / span));
      var wgt = Math.pow(t, 1.15), a = (ang * Math.sin(ph - 1.15 * t) + .1 + fold * .75) * wgt, th = a * side;
      var k = 1 - .38 * fold * t, ddx = out > 0 ? dx * k : dx, c = Math.cos(th), s = Math.sin(th);
      P.setXYZ(i, W.px + ddx * c - dy * s, W.py + ddx * s + dy * c, t * -15 * fold);
    }
    P.needsUpdate = true;
  }

  function render(dt) {
    tm += dt; frameNo++;
    if (frameNo % 40 === 1) measure();
    var s = sFromScroll();
    if (pS === null) pS = s;
    var v = Math.abs(s - pS) / Math.max(dt, .001); pS = s;
    vel += (Math.min(v, 6) - vel) * Math.min(1, dt * 6);
    var boost = (entering && gT < 1) ? 2.4 * Math.sin(Math.PI * gT) : 0, ve = vel + boost;
    var tf = reduce ? 0 : sm(.7, 2.2, ve); fold += (tf - fold) * Math.min(1, dt * 5);
    var freq = .9 + ve * 1.5; phase += dt * Math.min(freq, 6) * Math.PI * 2 * .5;
    var amp = reduce ? .05 : .2 + .12 * Math.min(1, ve);
    bend(WL, amp, fold, phase); bend(WR, amp, fold, phase);
    if (entering && gT < 1) gT = Math.min(1, gT + dt / 2.2);
    if (gT >= 1 && gate) gate = false;

    var p = pathAt(gate && !entering ? 0 : s);
    if (!gate) {
      var tgt = st.min ? iconStop() : (st.pin ? pinStop() : p);
      if (xf.t < 1 && xf.from) { xf.t = Math.min(1, xf.t + dt / .7); var e = sm(0, 1, xf.t); tgt = { x: xf.from.x + (tgt.x - xf.from.x) * e, y: xf.from.y + (tgt.y - xf.from.y) * e, w: xf.from.w + (tgt.w - xf.from.w) * e }; }
      p = tgt;
    }
    if (gate) {
      var eg = sm(0, 1, gT), g0 = { x: 0, y: 0, w: wide ? Math.min(VW * .8, 1150) : VW * 1.02 };
      p = { x: g0.x + (p.x - g0.x) * eg, y: g0.y + (p.y - g0.y) * eg, w: g0.w + (p.w - g0.w) * eg };
    }
    lastP = p;
    var sc_ = p.w / IW, dx = p.x - root.position.x;
    root.position.x = p.x; root.position.y = p.y + (reduce ? 0 : Math.sin(tm * 1.6) * 5 + Math.sin(phase) * -6 * (1 - fold));
    root.scale.setScalar(sc_);
    roll += (Math.max(-.35, Math.min(.35, -dx * .004)) - roll) * Math.min(1, dt * 6);
    pitch += (fold * .55 - pitch) * Math.min(1, dt * 5);
    owl.rotation.x = pitch; owl.rotation.z = roll; owl.rotation.y = reduce ? 0 : Math.sin(tm * .45) * .05;
    bodyG.scale.setScalar(1 + (reduce ? 0 : .012 * Math.sin(tm * 1.9)));
    var gl = .7 + .3 * Math.sin(tm * 2.3); eyeG.forEach(function (e) { e.material.opacity = .55 * gl; });
    halo.material.opacity = .22 + .06 * Math.sin(tm * 1.3) + fold * .1;
    var parked = st.min && xf.t >= 1;
    html.classList.toggle('owl-parked', parked);
    if (!parked) R.render(sc, cam);

    // caption
    var idx = Math.min(7, Math.max(0, Math.round(s))), dist = Math.abs(s - idx);
    var show = gate ? 0 : Math.max(0, Math.min(1, (.34 - dist) / .1)) * (1 - sm(.5, 1.4, vel));
    if (idx === 0 || st.min || st.pin) show = 0;
    var key = idx + '|' + html.lang + '|' + (secs[idx] ? (secs[idx].querySelector('.eyebrow') || secs[idx]).textContent.length : 0);
    if (key !== capKey) { capKey = key; capEl.innerHTML = capText(idx); }
    var scrx = VW / 2 + root.position.x, scry = VH / 2 - root.position.y;
    capEl.style.opacity = show.toFixed(3);
    var showHit = !gate && !st.min && !(entering && gT < 1);
    hit.hidden = !showHit;
    if (showHit) { var hw = p.w * .64, hh = p.w * .563 * .78; hit.style.width = Math.round(hw) + 'px'; hit.style.height = Math.round(hh) + 'px'; hit.style.transform = 'translate(' + Math.round(scrx - hw / 2) + 'px,' + Math.round(scry - hh / 2 - p.w * .01) + 'px)'; }
    var cw = capEl.offsetWidth || 240;
    capEl.style.transform = 'translate(' + Math.round(scrx - cw / 2) + 'px,' + Math.round(scry + p.w * .15 + 6) + 'px)';
  }
  window.__flowStep = function (dt) { render(dt || 1 / 24); };
  var det = /[?&]det=1/.test(location.search);
  if (!det) { var lt = performance.now(); (function loop(t) { var dt = Math.min(.05, (t - lt) / 1000); lt = t; render(dt); requestAnimationFrame(loop); })(lt); }
  window.__flowEnter = enter;
})();
