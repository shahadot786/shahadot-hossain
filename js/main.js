/* Shahadot Hossain - site behaviour: nav menu, FAQ accordion, reveals, odometer, contact form. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EASE = 'power3.out';

  /* ---------- Navbar menu (native popover; animate open/close) ---------- */
  function initMenu() {
    var pop = $('.nav_list');
    if (!pop) return;
    var panel = $('.menu_panel', pop), links = $$('.menu_link', pop), hl = $('.menu_highlight', pop);
    var btn = $('.nav_menu');
    pop.addEventListener('toggle', function (e) {
      var open = e.newState === 'open';
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && window.gsap && !reduce) {
        gsap.fromTo(panel, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: EASE, clearProps: 'transform,opacity' });
        gsap.fromTo(links, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: EASE, stagger: 0.035, delay: 0.08, clearProps: 'transform,opacity' });
      }
    });
    links.forEach(function (a) {
      a.addEventListener('click', function () { try { pop.hidePopover(); } catch (e) {} });
    });
    if (hl && links.length) {
      hl.style.height = (100 / links.length) + '%';
      var step = function (i) { hl.style.opacity = '1'; hl.style.transform = 'translateY(' + (i * 100) + '%)'; };
      links.forEach(function (a, i) {
        a.addEventListener('mouseenter', function () { step(i); });
        a.addEventListener('focus', function () { step(i); });
      });
      hl.parentNode.addEventListener('mouseleave', function () { hl.style.opacity = '0'; });
    }
    var map = {};
    links.forEach(function (a) { var id = (a.getAttribute('href') || '').replace('#', ''); if (id) map[id] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.remove('w--current'); a.removeAttribute('aria-current'); });
          var a = map[en.target.id];
          if (a) { a.classList.add('w--current'); a.setAttribute('aria-current', 'page'); }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- FAQ accordion (plain JS, one open at a time) ---------- */
  function setFaq(item, open) {
    var toggle = $('.faq_toggle', item), list = $('.faq_list', item);
    toggle.classList.toggle('w--open', open);
    list.classList.toggle('w--open', open);
    item.classList.toggle('w--open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function initFaq() {
    $$('.faq_item').forEach(function (item) {
      var toggle = $('.faq_toggle', item), list = $('.faq_list', item);
      if (!toggle || !list) return;
      toggle.setAttribute('role', 'button');
      toggle.setAttribute('tabindex', '0');
      toggle.setAttribute('aria-expanded', 'false');
      var flip = function () {
        var open = !toggle.classList.contains('w--open');
        if (open) $$('.faq_item.w--open').forEach(function (other) { if (other !== item) setFaq(other, false); });
        setFaq(item, open);
      };
      toggle.addEventListener('click', flip);
      toggle.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
      });
    });
  }

  /* ---------- Contact form (demo: opens mail client, shows success state) ---------- */
  function initForm() {
    var form = $('.contact_form');
    if (!form) return;
    var wrap = form.closest('.w-form'), done = $('.w-form-done', wrap);
    $$('.contact_choice input[type=checkbox]').forEach(function (cb) {
      var mark = cb.parentNode.querySelector('.contact_mark');
      cb.addEventListener('change', function () { mark.classList.toggle('w--redirected-checked', cb.checked); });
      cb.addEventListener('focus', function () { mark.classList.add('w--redirected-focus'); });
      cb.addEventListener('blur', function () { mark.classList.remove('w--redirected-focus'); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var d = new FormData(form);
      var body = 'Name: ' + d.get('first-name') + ' ' + d.get('last-name') + '\nCompany: ' + (d.get('company') || '-') +
        '\nSize: ' + d.get('project-size') + '\n\n' + d.get('message');
      // demo only: replace with a real endpoint
      window.location.href = 'mailto:hello@example.com?subject=' + encodeURIComponent('Project enquiry from ' + d.get('first-name')) +
        '&body=' + encodeURIComponent(body);
      form.style.display = 'none';
      if (done) done.style.display = 'block';
    });
  }

  /* ---------- Motion (GSAP / ScrollTrigger) ---------- */
  function initMotion() {
    if (!window.gsap) return;
    var ST = window.ScrollTrigger;
    if (ST) gsap.registerPlugin(ST);

    var heroEls = ['.hero_status', '.hero_title', '.hero_actions'].map(function (s) { return $(s); }).filter(Boolean);
    if (heroEls.length && !reduce) {
      gsap.from(heroEls, { y: 28, opacity: 0, duration: 1, ease: EASE, stagger: 0.12, delay: 0.1, clearProps: 'transform,opacity' });
    }
    if (reduce || !ST) return;

    $$('[data-reveal]').forEach(function (el) {
      gsap.from(el, { y: 24, opacity: 0, duration: 0.9, ease: EASE, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('[data-reveal-group]').forEach(function (g) {
      var items = $$('[data-reveal-item]', g);
      gsap.from(items, { y: 36, opacity: 0, duration: 0.9, ease: EASE, stagger: 0.09, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
    });
    $$('[data-sweep]').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 18, duration: 1.1, ease: EASE, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
    $$('[data-heading-mask], .faq_heading').forEach(function (h) {
      var lines = $$('.packages_line, .faq_line', h);
      if (!lines.length) lines = [h];
      gsap.from(lines, { y: 30, opacity: 0, duration: 1, ease: EASE, stagger: 0.12, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    $$('.plan').forEach(function (plan) {
      var ticks = $$('.plan_tick', plan);
      if (ticks.length) {
        gsap.from(ticks, { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.07, clearProps: 'transform',
          scrollTrigger: { trigger: plan, start: 'top 75%', once: true } });
      }
      var reels = $$('.odo_reel', plan);
      if (reels.length) {
        reels.forEach(function (r) { r.classList.add('is-rolling'); });
        ST.create({ trigger: plan, start: 'top 80%', once: true, onEnter: function () {
          reels.forEach(function (r, i) { setTimeout(function () { r.classList.remove('is-rolling'); }, 120 + i * 90); });
        } });
      }
    });
  }

  function boot() { initMenu(); initFaq(); initForm(); initMotion(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
