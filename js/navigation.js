// Side-rail active-section highlighting, sliding nav pill, mobile drawer,
// and the top scroll-progress indicator bar.

import { qs, qsa, throttle } from './utils.js';

export function initNavigation() {
  initActiveSection();
  initMobileDrawer();
  initScrollProgress();
  initSmoothAnchors();
}

function initActiveSection() {
  const sections = qsa('main section[id]');
  const navLinks = qsa('#desknav a, .mobiledrawer a');
  const pill = qs('.nav-pill');
  const railNav = qs('#desknav');

  function movePill(link) {
    if (!pill || !railNav || !link) return;
    const railRect = railNav.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    pill.style.transform = `translateY(${rect.top - railRect.top}px)`;
    pill.style.height = `${rect.height}px`;
    pill.classList.add('ready');
  }

  function setActive(id) {
    navLinks.forEach((l) => l.classList.toggle('active', l.dataset.sec === id));
    const activeRailLink = qs(`#desknav a[data-sec="${id}"]`);
    if (activeRailLink) movePill(activeRailLink);
  }

  if (sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
  }

  // keep the pill aligned on resize
  window.addEventListener(
    'resize',
    throttle(() => {
      const current = qs('#desknav a.active');
      if (current) movePill(current);
    }, 150)
  );

  // initial placement once fonts/layout settle
  window.addEventListener('load', () => {
    const current = qs('#desknav a.active') || qs('#desknav a');
    if (current) movePill(current);
  });
}

function initMobileDrawer() {
  const menuBtn = qs('#menuBtn');
  const drawer = qs('#mobileDrawer');
  const backdrop = qs('#drawerBackdrop');
  if (!menuBtn || !drawer) return;

  function openDrawer() {
    drawer.classList.add('open');
    backdrop?.classList.add('open');
    menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    backdrop?.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', () => {
    drawer.classList.contains('open') ? closeDrawer() : openDrawer();
  });
  backdrop?.addEventListener('click', closeDrawer);
  qsa('.mobiledrawer a').forEach((a) => a.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
  });
}

function initScrollProgress() {
  const bar = qs('.scroll-progress .bar');
  if (!bar) return;
  function update() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', throttle(update, 30), { passive: true });
  update();
}

function initSmoothAnchors() {
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.pushState(null, '', `#${id}`);
    });
  });
}
