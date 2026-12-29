// Project card interactions: pointer-based 3D tilt (desktop, motion-safe
// only), tag filtering, and a "view details" modal.

import { isTouchDevice, prefersReducedMotion, qs, qsa } from './utils.js';

export function initProjects() {
  initTilt();
  initFilters();
  initModal();
}

function initTilt() {
  if (isTouchDevice() || prefersReducedMotion()) return;
  const cards = qsa('.work-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--ry', `${px * 8}deg`);
      card.style.setProperty('--rx', `${-py * 8}deg`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  });
}

function initFilters() {
  const filterRow = qs('.work-filters');
  if (!filterRow) return;
  const chips = qsa('.filter-chip', filterRow);
  const cards = qsa('.work-card');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const tag = chip.dataset.filter;
      cards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(',');
        const show = tag === 'all' || tags.includes(tag);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });
}

function initModal() {
  const backdrop = qs('#projectModal');
  if (!backdrop) return;
  const modal = qs('.modal', backdrop);
  const titleEl = qs('[data-modal-title]', backdrop);
  const metricEl = qs('[data-modal-metric]', backdrop);
  const descEl = qs('[data-modal-desc]', backdrop);
  const tagsEl = qs('[data-modal-tags]', backdrop);
  const closeBtn = qs('.modal-close', backdrop);
  let lastFocused = null;

  function open(card) {
    lastFocused = document.activeElement;
    titleEl.textContent = card.querySelector('h3')?.textContent || '';
    metricEl.innerHTML = card.querySelector('.work-metric')?.innerHTML || '';
    descEl.textContent = card.dataset.detail || card.querySelector('p')?.textContent || '';
    tagsEl.innerHTML = card.querySelector('.work-tags')?.innerHTML || '';
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }
  function close() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus();
  }

  qsa('.work-more').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.closest('.work-card')));
  });
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) close();
  });
}
