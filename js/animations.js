/* ==========================================================================
   MAVIX: TEXT REVEAL (headings: word slide-up, paragraphs: scroll-linked fill)
   ========================================================================== */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var d = document;
  var HEAD = '.section__title, .cta__title, .expertise-item__title';
  var PARA = '.section__text, .about__line, .cta__text';
  var OUTSIDE = '.hero, .page-hero, .header, .mobile-menu, .preloader';

  /* Text nodes ko words mein todo, tags (<a>, <br>, <span>) salamat rakho */
  function wrap(node, make) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = d.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) frag.appendChild(d.createTextNode(' '));
          else frag.appendChild(make(p));
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && !n.matches('br, svg, img, canvas')) {
        wrap(n, make);
      }
    });
  }

  function prep(sel, make) {
    var out = [];
    d.querySelectorAll(sel).forEach(function (el) {
      if (el.closest(OUTSIDE) || el.querySelector('.text-gradient')) return; // gradient text ko na chhero
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      var words = [];
      wrap(el, function (w) { var s = make(w, words.length); words.push(s.inner || s); return s.outer || s; });
      words.forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
      el.classList.add('tx');
      out.push({ el: el, words: words });
    });
    return out;
  }

  /* ---------- Headings: word-by-word slide up ---------- */
  var heads = prep(HEAD, function (w, i) {
    var outer = d.createElement('span'); outer.className = 'tw';
    var inner = d.createElement('span'); inner.className = 'tw__i';
    inner.textContent = w;
    inner.style.transitionDelay = Math.min(i * 45, 600) + 'ms';
    outer.appendChild(inner);
    return { outer: outer, inner: inner };
  });

  /* ---------- Paragraphs: scroll ke sath word-by-word fill ---------- */
  var paras = prep(PARA, function (w) {
    var s = d.createElement('span'); s.className = 'tp'; s.textContent = w; return s;
  });

  if (!heads.length && !paras.length) return;

  /* Preloader hat'ne ke baad shuru ho, warna animation chhup ke guzar jayegi */
  function whenReady(fn) {
    var tries = 0;
    (function check() {
      var p = d.getElementById('preloader');
      if (!p || p.getAttribute('data-gone') || tries++ > 50) return fn();
      setTimeout(check, 100);
    })();
  }

  whenReady(function () {
    /* headings */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('tx-in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
      heads.forEach(function (h) { io.observe(h.el); });
    } else heads.forEach(function (h) { h.el.classList.add('tx-in'); });

    /* paragraphs: sirf screen par maujood wale update hote hain */
    var live = new Set();
    var pio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var p = e.target._p;
        e.isIntersecting ? live.add(p) : live.delete(p);
      });
      tick();
    }, { rootMargin: '10% 0px 10% 0px' });
    paras.forEach(function (p) { p.el._p = p; p.last = -1; pio.observe(p.el); });

    var queued = false;
    function tick() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        var vh = window.innerHeight;
        live.forEach(function (p) {
          var r = p.el.getBoundingClientRect();
          // paragraph screen ke 88% se 40% tak aaye to 0 se 1 hota hai
          var prog = (vh * 0.88 - r.top) / (vh * 0.48 + r.height * 0.4);
          prog = Math.max(0, Math.min(1, prog));
          var n = p.words.length, lit = prog * (n + 3);
          for (var i = 0; i < n; i++) {
            var o = Math.max(0, Math.min(1, (lit - i) / 3));
            var v = (0.2 + o * 0.8).toFixed(2);
            if (p.words[i]._v !== v) { p.words[i]._v = v; p.words[i].style.opacity = v; }
          }
        });
      });
    }
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    tick();
  });
})();