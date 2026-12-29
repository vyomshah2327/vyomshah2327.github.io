// Experience accordion expand/collapse. Keyboard accessible (native
// <button> handles Enter/Space); grid-template-rows trick in CSS gives a
// true smooth height animation without measuring pixel heights.

import { qsa } from './utils.js';

export function initTimeline() {
  const items = qsa('.tlitem');
  if (!items.length) return;

  items.forEach((item) => {
    const head = item.querySelector('.tl-head');
    if (!head) return;
    head.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      item.classList.toggle('open');
      head.setAttribute('aria-expanded', (!wasOpen).toString());
    });
  });

  // open the first (current) role by default
  const first = items[0];
  if (first) {
    first.classList.add('open');
    first.querySelector('.tl-head')?.setAttribute('aria-expanded', 'true');
  }
}
