# Vyom Shah — Portfolio

Personal portfolio site, live at **https://vyomshah2327.github.io**

Backend & cloud systems engineer — distributed systems, AWS, and technical leadership. A modular, dependency-free vanilla HTML/CSS/JS site (no build step, no framework) featuring a dark "Control Room" theme with a light-mode toggle, scroll-driven motion design, and a resume-grounded Q&A chatbot.

## Running locally

No build step required — it's plain static files, served as-is by GitHub Pages. To preview locally:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. `js/main.js` is loaded as an ES module (`<script type="module">`), so the site must be served over `http://` rather than opened directly via `file://`.

## File layout

```
index.html              Semantic markup only — no inline styles/scripts (aside from a tiny no-FOUC theme snippet)
css/
  variables.css          Design tokens: dark + light theme custom properties, type scale, spacing, radii, shadows, easing, z-index
  base.css               Reset, base element styles, typography, selection/scrollbar, focus-visible, skip link
  layout.css             Container/grid system, section scaffolding, side-rail shell layout
  components.css         Nav, buttons, cards, timeline, chatbot, modal, tooltips, progress bar, stat cards, skill pills, back-to-top, cursor
  animations.css         Keyframes, scroll-reveal/stagger utilities, prefers-reduced-motion overrides (hard requirement, not optional)
  responsive.css         Mobile/tablet breakpoint overrides
js/
  utils.js               debounce/throttle/clamp/query helpers, prefersReducedMotion(), isTouchDevice()
  theme.js                Light/dark toggle, persists to localStorage, respects prefers-color-scheme
  cursor.js               Custom magnetic cursor (desktop + motion-safe only)
  navigation.js           Side-rail active-section highlight + sliding pill, mobile drawer, scroll-progress bar
  particles.js            Hero canvas network background, pauses on tab-hidden, static frame for reduced motion
  typewriter.js           Hero terminal typed-line effect
  counters.js             Animated stat count-up on scroll into view
  reveal.js               Generic scroll-reveal engine (IntersectionObserver, unobserves after firing)
  timeline.js             Experience accordion (keyboard accessible)
  projects.js             3D tilt-on-hover, tag filtering, project detail modal
  chatbot.js              Resume-grounded Q&A chatbot (client-side keyword matching, no network calls)
  main.js                 Entry point — imports and initializes every module on DOMContentLoaded
```

All JS is written as ES2020+ modules (`import`/`export`) — consistent throughout, no mixed namespace patterns. All interactive modules check `prefers-reduced-motion` and degrade gracefully.
