/* ==========================================================================
   MAVIX SOLUTIONS: main.js
   Preloader, smooth scroll, header, mobile menu, hero intro, cursor,
   forms, back-to-top, about-card 3D shape.
   (Scroll reveal, tilt, magnetic buttons: motion.js mein hain)
   ========================================================================== */
(function () {
  'use strict';
    try { sessionStorage.removeItem('mavix-nav'); } catch (e) {}
  document.documentElement.classList.remove('is-transitioning');

  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    try {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    } catch (e) { lenis = null; }
  }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var t = id.length > 1 ? $(id) : null;
      if (!t) return;
      e.preventDefault();
      scrollToY(t.getBoundingClientRect().top + window.scrollY - 70);
    });
  });

  /* ---------- Hero intro ---------- */
  var introDone = false;
  function heroIntro() {
    if (introDone) return;
    introDone = true;
    if (reduce || !Element.prototype.animate) return;
    var ease = 'cubic-bezier(0.2, 0.9, 0.25, 1)';
    $$('[data-hero-title] .line__inner').forEach(function (el, i) {
      el.animate([{ transform: 'translateY(108%)' }, { transform: 'none' }],
        { duration: 800, delay: 80 + i * 110, easing: ease, fill: 'backwards' });
    });
    $$('[data-hero-item]').forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
        { duration: 700, delay: 150 + i * 90, easing: ease, fill: 'backwards' });
    });
  }

  /* ---------- Preloader (hamesha hat'ta hai, atakta nahi) ---------- */
  var pre = $('#preloader'), fill = $('#preloaderFill');
  var seen = false;
  try { seen = sessionStorage.getItem('mx-seen') === '1'; } catch (e) {}

  function hidePreloader() {
    if (!pre || pre.getAttribute('data-gone')) { heroIntro(); return; }
    pre.setAttribute('data-gone', '1');
    try { sessionStorage.setItem('mx-seen', '1'); } catch (e) {}
    pre.style.transition = 'opacity 0.5s ease, visibility 0.5s';
    pre.style.opacity = '0';
    pre.style.visibility = 'hidden';
    pre.style.pointerEvents = 'none';
    heroIntro();
    setTimeout(function () { pre.style.display = 'none'; }, 600);
  }

  if (pre) {
    var minTime = seen ? 120 : 900;
    var start = Date.now();
    if (fill) {
      fill.style.transition = 'transform ' + minTime + 'ms cubic-bezier(0.2, 0.9, 0.25, 1)';
      requestAnimationFrame(function () { fill.style.transform = 'scaleX(1)'; });
    }
       var finish = function () { setTimeout(hidePreloader, Math.max(0, minTime - (Date.now() - start))); };
    var fontsReady = (d.fonts && d.fonts.ready)
      ? Promise.race([d.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })])
      : Promise.resolve();
    fontsReady.then(finish);
    setTimeout(hidePreloader, 4000);   // failsafe
  } else {
    heroIntro();
  }
  // Back button se page wapas aaye to preloader dobara na atke
  window.addEventListener('pageshow', function (e) { if (e.persisted) hidePreloader(); });

  /* ---------- Header ---------- */
  var header = $('#header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var burger = $('#burger'), menu = $('#mobileMenu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.classList.toggle('is-open', open);
    menu.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100) setMenu(false); });
  }

  /* ---------- Custom cursor ---------- */
  var cur = $('#cursor');
  if (cur && fine && !reduce) {
    var dot = $('.cursor__dot', cur), ring = $('.cursor__ring', cur);
    var mx = 0, my = 0, rx = 0, ry = 0, shown = false;
    d.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; cur.classList.add('is-visible'); }
      cur.classList.toggle('is-hover', !!(e.target.closest && e.target.closest('a,button,input,select,textarea,[data-tilt]')));
    }, { passive: true });
    d.addEventListener('pointerleave', function () { cur.classList.remove('is-visible'); shown = false; });
    (function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      dot.style.transform = 'translate3d(' + (mx - 3) + 'px,' + (my - 3) + 'px,0)';
      ring.style.transform = 'translate3d(' + (rx - 19) + 'px,' + (ry - 19) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  } else if (cur) {
    cur.style.display = 'none';
  }

  /* ---------- Back to top ---------- */
  var back = $('#backTop');
  if (back) back.addEventListener('click', function () { scrollToY(0); });


/* ---------- Forms ---------- */

// Google Sheets Web App URL
var GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbxV4nv1jFx0zLkr-H7vQnKo7rZ1zlAsrP2gxsMDQZXAcm4n7W7ZzWB6kiQRYJzHqT3JcA/exec';

// Status message function
function setMsg(el, text, type) {
  if (!el) return;

  el.textContent = text;
  el.classList.remove('is-error', 'is-success');

  if (type) {
    el.classList.add('is-' + type);
  }
}

// Email validation
var emailOk = function (v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
};

// Newsletter form (existing functionality)
var nf = $('#newsletterForm');

if (nf) {
  nf.addEventListener('submit', function (e) {
    e.preventDefault();

    var input = $('#newsletterEmail');
    var msg = $('#newsletterMsg');

    if (!emailOk(input.value.trim())) {
      return setMsg(msg, 'Please enter a valid email address.', 'error');
    }

    setMsg(msg, 'Thanks! You are subscribed.', 'success');
    nf.reset();
  });
}

// Contact form - Google Sheets integration
var cf = $('#contactForm');

if (cf) {
  cf.addEventListener('submit', function (e) {
    e.preventDefault();

    var status = $('#contactStatus');

    var name = $('#cName').value.trim();
    var email = $('#cEmail').value.trim();
    var message = $('#cMessage').value.trim();

    // Spam trap: the field is readonly, so browsers cannot autofill it.
    // Only a bot would put a value in it.
    var trap = $('input[name="botcheck"]', cf);
    if (trap && trap.value) {
      setMsg(status, 'Thank you! Your message has been sent.', 'success');
      return;
    }

    if (!name || !emailOk(email) || !message) {
      return setMsg(
        status,
        'Please fill in your name, a valid email and a message.',
        'error'
      );
    }

    var btn = $('button[type="submit"]', cf);

    if (btn) btn.disabled = true;

    setMsg(status, 'Sending...', '');

    var payload = new URLSearchParams();

    new FormData(cf).forEach(function (value, key) {
      payload.append(key, value);
    });

    fetch(GOOGLE_SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: payload
    })
      .then(function () {
        if (btn) btn.disabled = false;

        setMsg(
          status,
          'Thank you! Your message has been sent. We will get back to you soon.',
          'success'
        );

        cf.reset();
      })
      .catch(function (error) {
        if (btn) btn.disabled = false;

        console.error('Google Sheets error:', error);

        setMsg(
          status,
          'Something went wrong. Please try again.',
          'error'
        );
      });
  });
}


  /* ---------- About card: halka 3D shape (agar three.js load hui) ---------- */
  var cv = $('#aboutCanvas');
  if (cv && window.THREE && !reduce) {
    try {
      var T = THREE;
      var renderer = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      var scene = new T.Scene();
      var cam = new T.PerspectiveCamera(45, 1, 0.1, 50);
      cam.position.z = 4.2;
      var geo = new T.IcosahedronGeometry(1.25, 1);
      var solid = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x00bcfd, flatShading: true, metalness: 0.2, roughness: 0.35 }));
      var wire = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 }));
      wire.scale.setScalar(1.02);
      var g = new T.Group(); g.add(solid, wire); scene.add(g);
      scene.add(new T.AmbientLight(0xffffff, 0.75));
      var l1 = new T.DirectionalLight(0xffffff, 1); l1.position.set(3, 3, 4); scene.add(l1);

      var size = function () {
        var w = cv.clientWidth, h = cv.clientHeight;
        renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      };
      size(); window.addEventListener('resize', size);

      var visible = true;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
      var px = 0, py = 0;
      d.addEventListener('pointermove', function (e) {
        px = (e.clientX / window.innerWidth - 0.5) * 0.6; py = (e.clientY / window.innerHeight - 0.5) * 0.6;
      }, { passive: true });
      (function tick() {
        requestAnimationFrame(tick);
        if (!visible) return;
        g.rotation.y += 0.004; g.rotation.x += 0.0016;
        g.position.x += (px - g.position.x) * 0.05; g.position.y += (-py - g.position.y) * 0.05;
        renderer.render(scene, cam);
      })();
    } catch (err) { root.classList.add('no-webgl'); }
  }

    /* ---------- Hero image: cursor ke sath halka parallax ---------- */
  var heroImg = $('.hero-bg__img'), heroEl = $('.hero');
  if (heroImg && heroEl && fine && !reduce) {
    var hx = 0, hy = 0, hcx = 0, hcy = 0, running = false;
    var hloop = function () {
      hcx += (hx - hcx) * 0.07; hcy += (hy - hcy) * 0.07;
      heroImg.style.translate = hcx.toFixed(1) + 'px ' + hcy.toFixed(1) + 'px';
      if (Math.abs(hx - hcx) + Math.abs(hy - hcy) > 0.1) requestAnimationFrame(hloop);
      else running = false;
    };
    heroEl.addEventListener('pointermove', function (e) {
      hx = (e.clientX / window.innerWidth - 0.5) * -34;
      hy = (e.clientY / window.innerHeight - 0.5) * -22;
      if (!running) { running = true; requestAnimationFrame(hloop); }
    }, { passive: true });
    heroEl.addEventListener('pointerleave', function () {
      hx = 0; hy = 0;
      if (!running) { running = true; requestAnimationFrame(hloop); }
    });
  }
})();