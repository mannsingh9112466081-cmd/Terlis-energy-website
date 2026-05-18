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
  // These are "helper functions". Instead of writing `document.querySelector` every time we want to find an element on the page, we create a short alias `$` for it.
  /** Returns the element matching the selector, or null */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  /** Returns all elements matching the selector */
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ── 1. Dynamic Copyright Year ───────────────────────────── */
  // This automatically finds the current year and puts it into the footer (e.g. 2026), so we don't have to update it manually every year.
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── 2. Sticky Header Shadow ─────────────────────────────── */
  // This code watches when you scroll the page down. If you scroll down a little bit (more than 10 pixels), it adds a shadow to the header to make it pop out.
  const header = $('#site-header');

  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      // Add the 'scrolled' class (which has the shadow in CSS)
      header.classList.add('scrolled');
    } else {
      // Remove it when we're at the top of the page
      header.classList.remove('scrolled');
    }
    updateActiveNavLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── 3. Active Nav Link ──────────────────────────────────── */
  // This section highlights the correct link in the top menu depending on what part of the page you are currently viewing.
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
        current = id; // Update 'current' if we scrolled past this section
      }
    });

    // Toggle .active class on the corresponding nav link
    Object.entries(navLinks).forEach(([id, link]) => {
      if (!link) return;
      if (id === current) {
        link.classList.add('active'); // Highlight this link
      } else {
        link.classList.remove('active'); // Remove highlight from others
      }
    });
  }

  /* ── 4. Mobile Hamburger Menu ────────────────────────────── */
  // This handles opening and closing the menu on small screens (like mobile phones) when you click the hamburger icon (the 3 lines).
  const navToggle = $('#nav-toggle');
  const navMenu   = $('#nav-links');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      // .toggle() will add the class 'open' if it's not there, or remove it if it is.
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
  // This adds a cool animation effect where things fade in and slide up when you scroll down to them.
  // All elements with class .reveal fade-in when they enter the viewport.
  function initReveal() {
    // Check if the browser supports this feature. If not, just show everything right away.
    if (!('IntersectionObserver' in window)) {
      // Fallback: make everything visible immediately
      $$('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // When the element is on the screen, add 'visible' class to trigger CSS animation
            entry.target.classList.add('visible');
            // Stop watching this element so it doesn't animate again if we scroll up and down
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

    // Tell our observer to watch all elements that have the "reveal" class
    $$('.reveal').forEach(el => observer.observe(el));
  }

  /* ── Init ────────────────────────────────────────────────── */
  initReveal();
  onScroll(); // set initial state

})();
