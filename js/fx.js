/* Shadows premium effects. Desktop-only and motion-safe: phones and reduced-motion get the static page. No WebGL, no audio. */
(function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desk = window.matchMedia('(min-width: 901px) and (pointer: fine)').matches;

  /* stagger delays inside grids and lists (cheap, works on every device) */
  [].forEach.call(document.querySelectorAll('.grid,.steps,.values,.faq__list,.channels'), function (c) {
    [].forEach.call(c.children, function (el, i) { el.style.setProperty('--d', (i * 90) + 'ms'); });
  });

  if (reduce) return;
  root.classList.add('fx');

  /* hero headline: split into letters so they can rise in one by one */
  var h1 = $('.hero__title');
  if (h1) {
    var txt = h1.textContent.trim(), lines = [txt.split(' ').slice(0, 2).join(' '), txt.split(' ').slice(2).join(' ')], n = 0;
    h1.setAttribute('aria-label', txt);
    h1.innerHTML = lines.map(function (l) {
      return '<span class="ln" aria-hidden="true">' + l.split('').map(function (ch) {
        return ch === ' ' ? ' ' : '<span class="lt" style="--i:' + (n++) + '">' + ch + '</span>';
      }).join('') + '</span>';
    }).join('');
  }

  /* start the entrance once the silent intro is gone (or was never shown) */
  var went = false;
  function go() { if (went) return; went = true; root.classList.add('go'); }
  if (root.classList.contains('gate')) document.addEventListener('shadows:intro-done', go, { once: true }); else go();

  if (!desk) return;

  /* scroll depth: layers of the hero drift at different speeds */
  var hero = $('#top'), sy = 0, tick = false;
  function apply() { tick = false; hero.style.setProperty('--sy', Math.min(sy, 1000)); }
  window.addEventListener('scroll', function () { sy = window.scrollY; if (!tick && sy < 1100) { tick = true; requestAnimationFrame(apply); } }, { passive: true });
})();
