/* ==========================================================================
   MAVIX SOLUTIONS - NAVIGATION
   Header state, mobile menu, smooth anchors, page transitions, back to top.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  var overlay = document.getElementById('pageTransition');
  var panels = overlay ? overlay.querySelectorAll('.page-transition__panel') : [];
  var backTop = document.getElementById('backTop');
  var hasGsap = typeof gsap !== 'undefined';
  var leaving = false;

  function getLenis() {
    return window.MavixAnim ? window.MavixAnim.lenis : null;
  }

  /* ---------- Header scroll state ---------- */
  function onScroll() {
    var y = window.pageYOffset || html.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 40);
    if (backTop) backTop.style.opacity = y > 600 ? '1' : '0.5';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  function openMenu() {
    if (!menu || !burger) return;
    menu.classList.add('is-open');
    burger.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    menu.setAttribute('aria-hidden', 'false');
    html.classList.add('menu-open');
    var l = getLenis();
    if (l) l.stop();
  }

  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    menu.setAttribute('aria-hidden', 'true');
    html.classList.remove('menu-open');
    var l = getLenis();
    if (l) l.start();
  }

  if (burger) {
    burger.addEventListener('click', function () {
      if (menu.classList.contains('is-open')) closeMenu();
      else openMenu();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) closeMenu();
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1100 && menu && menu.classList.contains('is-open')) closeMenu();
  });

  /* ---------- Page transitions ---------- */
  function cover(done) {
    if (!hasGsap || !panels.length) {
      done();
      return;
    }
    overlay.classList.add('is-active');
    gsap.fromTo(
      panels,
      { scaleY: 0, transformOrigin: '50% 100%' },
      { scaleY: 1, duration: 0.55, ease: 'power3.inOut', stagger: 0.07, onComplete: done }
    );
  }

  function revealPage() {
    if (!overlay) return;
    if (!hasGsap) {
      html.classList.remove('is-transitioning');
      return;
    }
    gsap.set(panels, { scaleY: 1, transformOrigin: '50% 0%' });
    html.classList.remove('is-transitioning');
    overlay.classList.add('is-active');
    gsap.to(panels, {
      scaleY: 0,
      duration: 0.65,
      ease: 'power3.inOut',
      stagger: 0.07,
      delay: 0.1,
      onComplete: function () {
        overlay.classList.remove('is-active');
      }
    });
  }

  function navigate(href) {
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem('mavix-nav', '1'); } catch (e) { /* ignore */ }
    var go = function () { window.location.href = href; };
    cover(go);
    setTimeout(go, 1600);
  }

  var arrived = false;
  try {
    if (sessionStorage.getItem('mavix-nav')) {
      arrived = true;
      sessionStorage.removeItem('mavix-nav');
    }
  } catch (e) { /* ignore */ }
  window.__mavixArrived = arrived;
  if (arrived) revealPage();

  /* Back/forward cache: reset overlay */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      leaving = false;
      html.classList.remove('is-transitioning');
      if (overlay) overlay.classList.remove('is-active');
      if (hasGsap && panels.length) gsap.set(panels, { scaleY: 0 });
    }
  });

  /* ---------- Link handling ---------- */
  function scrollToTarget(target) {
    var l = getLenis();
    if (l) l.scrollTo(target, { offset: -80, duration: 1.4 });
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function scrollToTop() {
    var l = getLenis();
    if (l) l.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;

    var href = a.getAttribute('href');
    if (!href || href === '#' || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url;
    try { url = new URL(a.href, window.location.href); } catch (err) { return; }
    if (url.origin !== window.location.origin) return;

    var samePage = url.pathname === window.location.pathname && url.search === window.location.search;

    if (samePage && url.hash) {
      var target = document.querySelector(url.hash);
      if (target) {
        e.preventDefault();
        closeMenu();
        scrollToTarget(target);
      }
      return;
    }

    if (samePage) {
      e.preventDefault();
      closeMenu();
      scrollToTop();
      return;
    }

    e.preventDefault();
    closeMenu();
    navigate(url.href);
  });

  /* ---------- Back to top ---------- */
  if (backTop) backTop.addEventListener('click', scrollToTop);

  /* ---------- Active nav state for pages inside /pages/ ---------- */
  (function markServicesActive() {
    if (window.location.pathname.indexOf('/pages/') === -1) return;
    var parent = document.querySelector('.nav__item--dropdown > .nav__link');
    if (parent) parent.classList.add('is-active');
  })();
})();