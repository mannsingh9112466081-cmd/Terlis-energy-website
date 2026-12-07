/**
 * TERLIS ENERGY — Main Script (Dark Minimalist Portfolio)
 * Features:
 *  1. Dynamic copyright year
 *  2. Sticky header: background & shadow on scroll
 *  3. Active nav link highlighting based on visible section
 *  4. Mobile hamburger menu toggle
 *  5. Scroll-reveal fade-in animation (IntersectionObserver)
 *  6. Smooth scroll fallback for anchor links
 *  7. Contact form submission handler (client-side feedback)
 *  8. Staggered reveal delays for card grids
 */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ── 1. Dynamic Year ─────────────────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── 2. Sticky Header ────────────────────────────────────── */
  const header = $('#site-header');

  function handleScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveNav();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ── 3. Active Nav Link ──────────────────────────────────── */
  const sections  = ['home', 'solutions', 'contact'];
  const navLinksMap = {
    home:      $('#nav-home'),
    solutions: $('#nav-solutions'),
    contact:   $('#nav-contact'),
  };

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    let current = sections[0];

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollY) current = id;
    });

    Object.entries(navLinksMap).forEach(([id, link]) => {
      if (!link) return;
      link.classList.toggle('active', id === current);
    });
  }

  // Set initial state. Must run after `sections` / `navLinksMap` exist,
  // otherwise it throws and stops the rest of this script (menu, form…).
  handleScroll();

  /* ── 4. Mobile Hamburger ─────────────────────────────────── */
  const navToggle = $('#nav-toggle');
  const navMenu   = $('#nav-links');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close on link click
    $$('.nav-link', navMenu).forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (!header.contains(e.target)) {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ── 5. Smooth Scroll Fallback ───────────────────────────── */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id  = this.getAttribute('href').slice(1);
      const el  = document.getElementById(id);
      if (!el) return;
      if ('scrollBehavior' in document.documentElement.style) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ── 6. Scroll-Reveal (IntersectionObserver) ─────────────── */
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    // Add staggered delays to sibling cards within grids
    $$('.solutions-grid').forEach(grid => {
      $$('.sol-card', grid).forEach((card, i) => {
        card.style.transitionDelay = `${i * 0.12}s`;
      });
    });

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.08,
      }
    );

    $$('.reveal').forEach(el => observer.observe(el));
  }

  /* ── 7. Contact Form Handler ─────────────────────────────── */
  const contactForm = $('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const btn     = $('#btn-send', this);
      const nameEl  = $('#cf-name', this);
      const emailEl = $('#cf-email', this);
      const msgEl   = $('#cf-message', this);

      // Basic validation: focus the first empty / invalid field
      const invalid = [nameEl, emailEl, msgEl].find(el => !el.value.trim() || !el.checkValidity());
      if (invalid) {
        invalid.focus();
        return;
      }

      // There is no server, so open the visitor's email app with the
      // message pre-filled, addressed to the address in the form's action.
      const to      = this.getAttribute('action').replace(/^mailto:/, '');
      const subject = `Website enquiry from ${nameEl.value.trim()}`;
      const body    = `${msgEl.value.trim()}\n\n— ${nameEl.value.trim()}\n${emailEl.value.trim()}`;
      window.location.href =
        `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (btn) {
        btn.textContent = 'OPENING YOUR EMAIL APP…';
        btn.style.background = 'var(--accent)';
        btn.style.color = 'var(--text)';
        btn.disabled = true;

        // Form is NOT cleared, so nothing is lost if the visitor
        // closes their email app without sending.
        setTimeout(() => {
          btn.textContent = 'SEND MESSAGE';
          btn.style.background = '';
          btn.style.color = '';
          btn.disabled = false;

          // Re-add the arrow SVG
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('fill', 'none');
          svg.setAttribute('stroke', 'currentColor');
          svg.setAttribute('stroke-width', '2');
          svg.setAttribute('stroke-linecap', 'round');
          svg.setAttribute('stroke-linejoin', 'round');
          svg.setAttribute('aria-hidden', 'true');
          svg.innerHTML = '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>';
          btn.appendChild(svg);
        }, 3000);
      }
    });
  }

  /* ── Init ────────────────────────────────────────────────── */
  initReveal();

})();
