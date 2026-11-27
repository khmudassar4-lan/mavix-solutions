/* ==========================================================================
   MAVIX MOTION SYSTEM
   View Transitions + scroll reveal + magnetic buttons + spring tilt
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var ENABLE_TILT = true;   // purana tilt JS bhi chal raha ho to isay false kar do
  var MAX_TILT = 4;         // degrees (halka rakha hai)

  var CARDS  = '.service-card,.glass-card,.project-card,.process-step,.feature-card,.why-card,.team-card,.testimonial,.trust-strip,.form';
  var TILT   = '.service-card,.why-card,.project-card,.process-step,.testimonial,.feature-card,.team-card';
  var MAGNET = '.btn,.back-top';
  var REVEAL = [
    '[data-reveal]',
    '.section__head > *', '.section__text', '.about__grid > *', '.split > *',
    '.service-card', '.why-card', '.trust-strip', '.expertise-item', '.project-card',
    '.process-step', '.testimonial', '.feature-card', '.team-card', '.check-list li',
    '.contact-info__item', '.form', '.footer__top > *', '.footer__bottom'
  ];
  var SKIP = '.about__card,.cta__box,.hero-media,.tx';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    /* Preloader hat'ne ka intezar (warna animation uske peeche chhup kar guzar jati hai) */
  function whenReady(fn) {
    var t = 0;
    (function c() {
      var p = document.getElementById('preloader');
      if (!p || p.getAttribute('data-gone') || t++ > 50) return setTimeout(fn, 150);
      setTimeout(c, 100);
    })();
  }

  /* ---------- 1) Page transitions: native View Transitions ---------- */
  var hasVT = 'CSSViewTransitionRule' in window;
  if (hasVT) {
    root.classList.add('mx-vt');
    // purani panel-transition ke click handlers ko rok do, browser khud smooth transition karega
    window.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.stopImmediatePropagation();
    }, true);
  }

  /* ---------- 2) Cards: cursor ki position (glow border ke liye) ---------- */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest(CARDS);
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- 3) Spring engine (tilt + magnetic dono yahi use karte hain) ---------- */
  var K = 0.16, D = 0.74, items = new Map(), raf = 0;

  function kick() { if (!raf) raf = requestAnimationFrame(step); }
  function step() {
    raf = 0;
    var busy = false;
    items.forEach(function (s, el) {
      s.vx = (s.vx + (s.tx - s.x) * K) * D;
      s.vy = (s.vy + (s.ty - s.y) * K) * D;
      s.x += s.vx;
      s.y += s.vy;
      s.draw(el, s);
      var moving = Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.02;
      if (!moving && s.tx === 0 && s.ty === 0) { s.end(el); items.delete(el); }
      else if (moving) busy = true;
    });
    if (busy) kick();
  }
  function aim(el, tx, ty, draw, end) {
    var s = items.get(el);
    if (!s) { s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, draw: draw, end: end }; items.set(el, s); }
    s.tx = tx; s.ty = ty;
    kick();
  }

  /* ---------- 4) Halka spring tilt (cards) ---------- */
  function drawTilt(el, s) {
    el.style.transform = 'perspective(900px) rotateX(' + (-s.y).toFixed(2) + 'deg) rotateY(' + s.x.toFixed(2) + 'deg)';
  }
  function endTilt(el) { el.style.transform = ''; }

  if (fine && !reduce && ENABLE_TILT) {
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest(TILT);
      if (!c) return;
      var r = c.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      aim(c, nx * 2 * MAX_TILT, ny * 2 * MAX_TILT, drawTilt, endTilt);
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var c = e.target.closest && e.target.closest(TILT);
      if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
      if (items.has(c)) aim(c, 0, 0, drawTilt, endTilt);
    });
  }

  /* ---------- 5) Magnetic buttons ---------- */
  function drawMag(el, s) { el.style.translate = s.x.toFixed(2) + 'px ' + s.y.toFixed(2) + 'px'; }
  function endMag(el) { el.style.translate = ''; }

  if (fine && !reduce) {
    document.querySelectorAll(MAGNET).forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        aim(el,
          clamp((e.clientX - (r.left + r.width / 2)) * 0.28, -9, 9),
          clamp((e.clientY - (r.top + r.height / 2)) * 0.4, -7, 7),
          drawMag, endMag);
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        if (items.has(el)) aim(el, 0, 0, drawMag, endMag);
      });
    });
  }
  /* ---------- 6) Scroll reveal (ek hi animation poori site par) ---------- */
  var targets = [];
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('mx');
    var seen = new Set();

    REVEAL.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (seen.has(el)) return;
        if (el.closest('.hero,.page-hero,.header,.mobile-menu,.preloader') || el.matches(SKIP)) return;
        seen.add(el);
        el.classList.add('rv');
        targets.push(el);
      });
    });

    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        var el = e.target;
        var above = e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !above) return;
        io.unobserve(el);

        if (above) { el.classList.remove('rv'); return; } // pehle se guzra hua, seedha dikha do

        el.style.setProperty('--d', (n++ * 0.07).toFixed(2) + 's'); // batch ke andar stagger
        el.classList.add('in');

        var done = function () {
          el.classList.remove('rv', 'in');
          el.style.removeProperty('--d');
        };
        el.addEventListener('animationend', function h(ev) {
          if (ev.target !== el) return;
          el.removeEventListener('animationend', h);
          done();
        });
        setTimeout(done, 1800); // safety
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    whenReady(function () {
      targets.forEach(function (el) { io.observe(el); });
    });

  }

  /* ---------- 7) Purani GSAP reveals ko in elements se hata do (double animation na ho) ---------- */
  function releaseGsap() {
    if (!window.gsap || !targets.length) return;
    try {
      var set = new Set(targets);
      var all = [];
      if (window.ScrollTrigger) {
        ScrollTrigger.getAll().forEach(function (st) {
          var a = st.animation;
          if (!a || !a.targets) return;
          var ts = a.targets();
          if (ts.some(function (t) { return set.has(t); })) {
            all = all.concat(ts);
            st.kill();
            a.kill();
          }
        });
      }
      gsap.killTweensOf(targets);
      if (all.length) gsap.set(all, { clearProps: 'all' });
      gsap.set(targets, { clearProps: 'opacity,visibility' });
    } catch (err) { /* chup chap */ }
  }
  window.addEventListener('load', function () {
    releaseGsap();
    [1200, 3000, 5000].forEach(function (t) { setTimeout(releaseGsap, t); });
    if (window.ScrollTrigger && ScrollTrigger.addEventListener) ScrollTrigger.addEventListener('refresh', releaseGsap);
  });
})();

