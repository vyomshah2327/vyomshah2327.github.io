// Hero terminal typed-line effect.

import { prefersReducedMotion } from './utils.js';

export function initTypewriter() {
  const el = document.getElementById('typeTarget');
  if (!el) return;
  const fullText = el.getAttribute('data-full-text') || el.textContent.trim();

  if (prefersReducedMotion()) {
    el.textContent = fullText;
    return;
  }

  let i = 0;
  function typeChar() {
    if (i <= fullText.length) {
      el.textContent = fullText.slice(0, i);
      i++;
      setTimeout(typeChar, 22);
    }
  }
  el.textContent = '';
  setTimeout(typeChar, 500);
}
