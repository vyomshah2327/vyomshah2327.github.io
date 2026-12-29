// Generic scroll-reveal engine. Adds .in with stagger delay (via data-reveal
// group classes already present in markup, e.g. "reveal d1"). Unobserves
// after firing once.

import { prefersReducedMotion, qsa } from './utils.js';

export function initReveal() {
  const revealEls = qsa('.reveal');
  if (!revealEls.length) return;

  if (prefersReducedMotion()) {
    revealEls.forEach((el) => el.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));

  // chip-row stagger reveal (skills section)
  const chipRows = qsa('.chip-row');
  if (chipRows.length) {
    const chipObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            chipObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    chipRows.forEach((row) => chipObserver.observe(row));
  }
}
