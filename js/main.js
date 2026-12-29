// Entry point: imports and initializes all modules in the right order.

import { prefersReducedMotion, qs, qsa, throttle } from './utils.js';
import { initTheme } from './theme.js';
import { initCursor } from './cursor.js';
import { initNavigation } from './navigation.js';
import { initParticles } from './particles.js';
import { initTypewriter } from './typewriter.js';
import { initCounters } from './counters.js';
import { initReveal } from './reveal.js';
import { initTimeline } from './timeline.js';
import { initProjects } from './projects.js';
import { initChatbot } from './chatbot.js';

function initGlobalMotionFlag() {
  if (prefersReducedMotion()) {
    document.documentElement.classList.add('reduced-motion');
  }
}

function initFooterYear() {
  const yr = qs('#yr');
  if (yr) yr.textContent = new Date().getFullYear();
}

function initCopyEmail() {
  const copyBtn = qs('#copyEmailBtn');
  const copyToast = qs('#copyToast');
  if (!copyBtn || !copyToast) return;
  copyBtn.addEventListener('click', () => {
    const email = 'vyomshah2327@gmail.com';
    const showToast = () => {
      copyToast.classList.add('show');
      setTimeout(() => copyToast.classList.remove('show'), 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(showToast).catch(showToast);
    } else {
      showToast();
    }
  });
}

function initBackToTop() {
  const toTop = qs('#toTop');
  if (!toTop) return;
  const reduced = prefersReducedMotion();
  window.addEventListener(
    'scroll',
    throttle(() => toTop.classList.toggle('show', window.scrollY > 700), 100),
    { passive: true }
  );
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
}

function initHeroParallax() {
  if (prefersReducedMotion()) return;
  const layer = qs('.hero-parallax');
  if (!layer) return;
  window.addEventListener(
    'scroll',
    throttle(() => {
      const y = window.scrollY;
      layer.style.transform = `translateY(${y * 0.15}px)`;
    }, 16),
    { passive: true }
  );
}

document.addEventListener('DOMContentLoaded', () => {
  initGlobalMotionFlag();
  initFooterYear();
  initTheme();
  initNavigation();
  initReveal();
  initCounters();
  initTypewriter();
  initParticles();
  initHeroParallax();
  initTimeline();
  initProjects();
  initCopyEmail();
  initBackToTop();
  initCursor();
  initChatbot();
});
