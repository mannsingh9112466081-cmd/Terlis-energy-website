/**
 * TERLIS POWER SYSTEM PVT LTD — Main Script
 * Features:
 *  1. Sticky header shadow on scroll
 *  2. Active nav link highlighting based on scroll position
 *  3. Mobile hamburger menu toggle
 *  4. Scroll-reveal animation (IntersectionObserver)
 *  5. Dynamic copyright year
 *  6. Smooth scroll for anchor links (fallback for older browsers)
 */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */

  /** Returns the element matching the selector, or null */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  /** Returns all elements matching the selector */
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ── 1. Dynamic Copyright Year ───────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── 2. Sticky Header Shadow ─────────────────────────────── */
  const header = $('#site-header');

  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    updateActiveNavLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── 3. Active Nav Link ──────────────────────────────────── */
  // Sections to track (in page order)
  const sections = ['home', 'solutions', 'contact'];
  const navLinks = {
    home:      $('#nav-home'),
    solutions: $('#nav-solutions'),
    contact:   $('#nav-contact'),
  };

  function updateActiveNavLink() {
    const scrollY = window.scrollY + 100; // offset for header height

    // Find which section we are currently within
    let current = sections[0];
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollY) {
        current = id;
      }
    });

    // Toggle .active class on the corresponding nav link
    Object.entries(navLinks).forEach(([id, link]) => {
      if (!link) return;
      if (id === current) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /* ── 4. Mobile Hamburger Menu ────────────────────────────── */
  const navToggle = $('#nav-toggle');
  const navMenu   = $('#nav-links');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when a nav link is clicked (for same-page navigation)
    $$('.nav-link', navMenu).forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target)) {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ── 5. Smooth Scroll Fallback ───────────────────────────── */
  // Most modern browsers support `scroll-behavior: smooth` in CSS,
  // but this JS fallback handles anchor clicks for older browsers.
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      // Let the browser handle it natively if supported
      if ('scrollBehavior' in document.documentElement.style) return;

      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ── 6. Scroll-Reveal (IntersectionObserver) ─────────────── */
  // All elements with class .reveal fade-in when they enter the viewport.
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      // Fallback: make everything visible immediately
      $$('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Unobserve after animation plays once
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -60px 0px', // trigger slightly before element is fully visible
        threshold: 0.1,
      }
    );

    $$('.reveal').forEach(el => observer.observe(el));
  }

  /* ── Init ────────────────────────────────────────────────── */
  initReveal();
  onScroll(); // set initial state

})();
