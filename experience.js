/* Lightweight, optional enhancements. The page and invitation work without them. */
(() => {
  'use strict';

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));
  let revealObserver;

  const showAll = () => {
    revealElements.forEach(element => {
      element.classList.add('is-visible');
      element.removeAttribute('data-reveal-ready');
    });
    if (revealObserver) revealObserver.disconnect();
  };

  if (!motion.matches && 'IntersectionObserver' in window) {
    try {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -25px 0px', threshold: 0.06 });
      revealElements.forEach(element => {
        // Above-the-fold content is never concealed during initialization.
        if (element.getBoundingClientRect().top < window.innerHeight) {
          element.classList.add('is-visible');
          return;
        }
        element.setAttribute('data-reveal-ready', '');
        revealObserver.observe(element);
      });
    } catch (_) {
      showAll();
    }
  }
  if (typeof motion.addEventListener === 'function') {
    motion.addEventListener('change', event => { if (event.matches) showAll(); });
  }
  window.addEventListener('beforeprint', showAll);

  const navigation = Array.from(document.querySelectorAll('.floating-nav a[href^="#"]'));
  const destinations = navigation.map(link => ({
    link,
    section: document.getElementById(link.getAttribute('href').slice(1))
  })).filter(item => item.section);
  let navFrame = 0;

  const updateNavigation = () => {
    navFrame = 0;
    if (!destinations.length) return;
    const threshold = Math.min(window.innerHeight * 0.38, 300);
    let current = null;
    destinations.forEach(item => {
      if (item.section.getBoundingClientRect().top <= threshold) current = item;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 20) {
      current = destinations[destinations.length - 1];
    }
    destinations.forEach(item => {
      const active = item === current;
      item.link.classList.toggle('is-active', active);
      if (active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  };
  const requestNavUpdate = () => {
    if (!navFrame) navFrame = window.requestAnimationFrame(updateNavigation);
  };
  window.addEventListener('scroll', requestNavUpdate, { passive: true });
  window.addEventListener('resize', requestNavUpdate, { passive: true });
  window.addEventListener('load', requestNavUpdate, { once: true });
  updateNavigation();

  // The announced gathering ends at 8 PM America/Chicago (UTC−06:00).
  // After that moment, the invitation stays useful without inventing a new date.
  const gathering = document.getElementById('gathering');
  const gatheringEnd = Date.parse('2026-12-17T02:00:00Z');
  let gatheringTimer;
  let expired = false;

  const refreshGathering = () => {
    if (!gathering || expired) return;
    if (gatheringTimer) window.clearTimeout(gatheringTimer);
    const remaining = gatheringEnd - Date.now();
    if (remaining > 0) {
      gatheringTimer = window.setTimeout(refreshGathering, Math.min(remaining + 50, 2147480000));
      return;
    }
    expired = true;
    gathering.setAttribute('data-event-state', 'past');
    const title = gathering.querySelector('[data-event-title]');
    const date = gathering.querySelector('[data-event-date]');
    const time = gathering.querySelector('[data-event-time]');
    const copy = gathering.querySelector('[data-event-copy]');
    const cta = gathering.querySelector('[data-event-cta]');
    if (title) title.textContent = 'Start with a conversation.';
    if (date) {
      // Replace <time> so the displayed future invitation has no stale timestamp.
      const invitation = document.createElement('p');
      invitation.setAttribute('data-event-date', '');
      invitation.textContent = 'Ask about our next gathering.';
      date.replaceWith(invitation);
    }
    if (time) time.hidden = true;
    if (copy) copy.textContent = 'Leave your details and we’ll follow up with the next opportunity to meet.';
    if (cta) {
      const label = cta.querySelector('[data-event-cta-label]');
      if (label) label.textContent = 'Ask about a gathering';
      else cta.textContent = 'Ask about a gathering ↗';
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshGathering();
  });
  refreshGathering();
})();
