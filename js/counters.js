// Animated number count-up for stat cards, triggered on scroll into view.
// Also drives the accent-underline / progress-bar reveal on the parent card.

import { prefersReducedMotion, qsa } from './utils.js';

function animateCount(el, reduced) {
  const target = parseFloat(el.getAttribute('data-count'));
  const prefix = el.getAttribute('data-prefix') || '';
  const suffix = el.getAttribute('data-suffix') || '';

  if (reduced) {
    el.textContent = prefix + target + suffix;
    return;
  }

  const dur = 1400;
  let start = null;
  function step(ts) {
    if (!start) start = ts;
    const p = Math.min((ts - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased);
    el.textContent = prefix + val + suffix;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = prefix + target + suffix;
  }
  requestAnimationFrame(step);
}

export function initCounters() {
  const reduced = prefersReducedMotion();
  const counters = qsa('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target, reduced);
          const card = entry.target.closest('.metric-card, .hstat');
          if (card) card.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => observer.observe(c));
}
