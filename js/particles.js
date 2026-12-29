// Hero canvas particle/network background. Pauses when the tab is hidden,
// renders a single static frame for reduced-motion users.

import { prefersReducedMotion } from './utils.js';

export function initParticles() {
  const canvas = document.getElementById('netCanvas');
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext('2d');
  const reduced = prefersReducedMotion();
  const NODE_COUNT = 34;
  const MAX_DIST = 150;
  let W, H, nodes = [];
  let rafId = null;
  let running = false;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width = rect.width;
    H = canvas.height = rect.height;
  }

  function initNodes() {
    nodes = [];
    for (let n = 0; n < NODE_COUNT; n++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 1.1,
      });
    }
  }

  const amber = 'rgba(240,169,62,';
  const teal = 'rgba(70,217,192,';

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (running) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
      }
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const op = (1 - dist / MAX_DIST) * 0.35;
          ctx.strokeStyle = teal + op + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (let k = 0; k < nodes.length; k++) {
      const p = nodes[k];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = k % 5 === 0 ? amber + '0.9)' : teal + '0.55)';
      ctx.fill();
    }
    if (running) rafId = requestAnimationFrame(frame);
  }

  resize();
  initNodes();
  window.addEventListener('resize', () => {
    resize();
    if (!running) frame();
  });

  if (reduced) {
    running = false;
    frame(); // static single frame
  } else {
    running = true;
    rafId = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else {
        running = true;
        rafId = requestAnimationFrame(frame);
      }
    });
  }
}
