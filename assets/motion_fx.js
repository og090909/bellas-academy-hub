/**
 * BELLAS ARTES ACADEMIA — MOTION & VISUAL FX ENGINE v1.0
 * Flagship micro-interactions: Spring Sliding Pills, 3D Specular Card Tilt,
 * Cursor Border Spotlights, Beat-Reactive CSS Variables, Floating +XP/🔥 Particle Bursts,
 * Staggered View Reveals, and Tactile Pad Shockwaves.
 * Zero external dependencies · Works in file:// and http:// · Respects prefers-reduced-motion.
 */
(function (global) {
  'use strict';

  const reducedMotion = () =>
    Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finePointer = () =>
    Boolean(global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches);

  // Inject base FX stylesheet once
  function injectBaseStyles() {
    if (document.getElementById('ba-motion-fx-styles')) return;
    const style = document.createElement('style');
    style.id = 'ba-motion-fx-styles';
    style.textContent = `
      :root {
        --beat-energy: 0;
      }

      /* Floating +XP / Fire / Heart Micro-Bursts */
      .fx-float-badge {
        position: fixed;
        pointer-events: none;
        z-index: 9999;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 800;
        font-size: 13px;
        letter-spacing: 0.03em;
        padding: 4px 10px;
        border-radius: 999px;
        color: #FFFFFF;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
        will-change: transform, opacity;
        animation: fxFloatRise 950ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      .fx-spark {
        position: fixed;
        pointer-events: none;
        z-index: 9998;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        will-change: transform, opacity;
        animation: fxSparkFly 680ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      /* Tactile Shockwave Ring for Drum Pads & CTAs */
      .fx-shockwave {
        position: fixed;
        pointer-events: none;
        z-index: 9997;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        border-radius: 999px;
        border: 2px solid var(--accent, #E62E2E);
        will-change: transform, opacity;
        animation: fxShockExpand 480ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      /* Staggered Reveal */
      .fx-stagger-in {
        animation: fxStaggerPop 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
        animation-delay: var(--fx-delay, 0ms);
      }

      /* Shimmer Sweep Utility */
      .fx-shimmer {
        position: relative;
        overflow: hidden;
      }
      .fx-shimmer::after {
        content: '';
        position: absolute;
        inset: -20%;
        width: 45%;
        background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.32) 50%, transparent 80%);
        transform: translateX(-180%) skewX(-18deg);
        pointer-events: none;
        transition: none;
      }
      .fx-shimmer:hover::after {
        animation: fxShimmerSweep 780ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* Cursor Spotlight Overlay */
      .fx-spotlight {
        position: relative;
        isolation: isolate;
      }
      .fx-spotlight::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.28s ease;
        background: radial-gradient(
          360px circle at var(--mx, 50%) var(--my, 50%),
          var(--fx-spot-color, rgba(255, 255, 255, 0.16)),
          transparent 62%
        );
        z-index: 2;
      }
      .fx-spotlight:hover::before {
        opacity: 1;
      }

      /* Spring Sliding Indicator Pill */
      .fx-sliding-pill {
        position: absolute;
        top: 4px;
        bottom: 4px;
        left: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 0;
        will-change: transform, width;
        transition:
          transform 380ms cubic-bezier(0.32, 1.18, 0.36, 1),
          width 340ms cubic-bezier(0.32, 1.18, 0.36, 1),
          opacity 200ms ease;
      }

      @keyframes fxFloatRise {
        0% { opacity: 0; transform: translate(-50%, 6px) scale(0.75); }
        18% { opacity: 1; transform: translate(-50%, -14px) scale(1.06); }
        100% { opacity: 0; transform: translate(-50%, -68px) scale(0.96); }
      }

      @keyframes fxSparkFly {
        0% { opacity: 1; transform: translate(0, 0) scale(1); }
        100% { opacity: 0; transform: translate(var(--dx, 0px), var(--dy, -30px)) scale(0.2); }
      }

      @keyframes fxShockExpand {
        0% { opacity: 0.9; transform: scale(0.8); }
        100% { opacity: 0; transform: scale(4.2); }
      }

      @keyframes fxStaggerPop {
        0% { opacity: 0; transform: translateY(14px) scale(0.985); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }

      @keyframes fxShimmerSweep {
        0% { transform: translateX(-180%) skewX(-18deg); }
        100% { transform: translateX(360%) skewX(-18deg); }
      }

      @media (prefers-reduced-motion: reduce) {
        .fx-stagger-in, .fx-float-badge, .fx-spark, .fx-shockwave { animation: none !important; }
        .fx-sliding-pill { transition: none !important; }
        .fx-shimmer:hover::after { animation: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  // 1. Spring Sliding Indicator Pill for Segmented Controls & Floating Docks
  function attachSlidingPill(navEl, activeSelector, extraClass) {
    if (!navEl) return { sync: () => {} };
    injectBaseStyles();
    navEl.style.position = 'relative';

    let pill = navEl.querySelector('.fx-sliding-pill');
    if (!pill) {
      pill = document.createElement('div');
      pill.className = 'fx-sliding-pill ' + (extraClass || '');
      pill.setAttribute('aria-hidden', 'true');
      navEl.insertBefore(pill, navEl.firstChild);
    }

    // Ensure children sit above the sliding pill
    Array.from(navEl.children).forEach(ch => {
      if (ch !== pill) {
        ch.style.position = 'relative';
        ch.style.zIndex = '1';
      }
    });

    function sync(instant) {
      const active = navEl.querySelector(activeSelector || '.active');
      if (!active) {
        pill.style.opacity = '0';
        return;
      }
      const x = active.offsetLeft;
      const w = active.offsetWidth;
      if (w <= 0) return;

      if (instant) {
        const prev = pill.style.transition;
        pill.style.transition = 'none';
        pill.style.opacity = '1';
        pill.style.width = w + 'px';
        pill.style.transform = `translate3d(${x}px, 0, 0)`;
        pill.getBoundingClientRect();
        pill.style.transition = prev;
      } else {
        pill.style.opacity = '1';
        pill.style.width = w + 'px';
        pill.style.transform = `translate3d(${x}px, 0, 0)`;
      }
    }

    const ro = global.ResizeObserver ? new ResizeObserver(() => sync(true)) : null;
    if (ro) ro.observe(navEl);
    global.addEventListener('resize', () => sync(true), { passive: true });
    requestAnimationFrame(() => sync(true));
    setTimeout(() => sync(true), 220);

    return { sync, pill };
  }

  // 2. Dynamic Cursor Spotlight & Micro 3D Perspective Tilt (Desktop Pointer Only)
  function attachCardFX(selector, opts) {
    injectBaseStyles();
    const cfg = Object.assign({ tilt: 4.5, lift: -4, spotlight: true, scale: 1.008 }, opts || {});
    const canTilt = finePointer() && !reducedMotion();

    function bindNode(el) {
      if (!el || el.dataset.fxBound === '1') return;
      el.dataset.fxBound = '1';
      if (cfg.spotlight) el.classList.add('fx-spotlight');
      if (!canTilt) return;

      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');

        if (cfg.tilt > 0) {
          const rx = (0.5 - py) * cfg.tilt * 2;
          const ry = (px - 0.5) * cfg.tilt * 2;
          el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(${cfg.lift}px) scale(${cfg.scale})`;
        }
      });

      el.addEventListener('pointerleave', () => {
        if (cfg.tilt > 0) {
          el.style.transform = '';
        }
      });
    }

    document.querySelectorAll(selector).forEach(bindNode);
    return {
      refresh() {
        document.querySelectorAll(selector).forEach(bindNode);
      }
    };
  }

  // 3. Smooth Mouse-Driven Parallax + Beat Breathing for Spatial 3D Orbs
  function attachParallaxSpheres(selector) {
    if (reducedMotion()) return { setBeat() {} };
    const nodes = Array.from(document.querySelectorAll(selector));
    if (!nodes.length) return { setBeat() {} };

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let beatEnergy = 0;

    if (finePointer()) {
      global.addEventListener('pointermove', (e) => {
        targetX = (e.clientX / global.innerWidth - 0.5) * 2;
        targetY = (e.clientY / global.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    const depths = [26, -18, 22, -28, 14, -14];

    function loop(now) {
      curX += (targetX - curX) * 0.055;
      curY += (targetY - curY) * 0.055;
      const t = now * 0.00075;

      nodes.forEach((el, idx) => {
        const d = depths[idx % depths.length];
        const floatX = Math.sin(t + idx * 1.7) * 10;
        const floatY = Math.cos(t * 0.85 + idx * 1.3) * 14;
        const px = curX * d + floatX;
        const py = curY * d + floatY;
        const sc = 1 + beatEnergy * (idx % 2 === 0 ? 0.048 : 0.032);
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      });

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    return {
      setBeat(val) {
        beatEnergy = Math.max(0, Math.min(1, Number(val) || 0));
      }
    };
  }

  // 4. Staggered Entrance Cascade on View / Tab Switch
  function staggerReveal(container, childSelector) {
    if (!container || reducedMotion()) return;
    injectBaseStyles();
    const items = container.querySelectorAll(childSelector || '.bento-card, .bento-hero, .bento-dark, .bento-accent, .glass-card, .spatial-module-card');
    items.forEach((el, idx) => {
      if (idx > 16) return;
      el.classList.remove('fx-stagger-in');
      el.style.setProperty('--fx-delay', (idx * 38) + 'ms');
      void el.offsetWidth;
      el.classList.add('fx-stagger-in');
    });
  }

  // 5. Floating +XP / Fire / Heart Micro-Burst Particles
  function burst(anchorEl, label, color) {
    if (reducedMotion()) return;
    injectBaseStyles();
    let cx = global.innerWidth / 2;
    let cy = global.innerHeight / 2;

    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      const r = anchorEl.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    } else if (anchorEl && typeof anchorEl.clientX === 'number') {
      cx = anchorEl.clientX;
      cy = anchorEl.clientY;
    }

    const accent = color || getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#E62E2E';

    if (label) {
      const badge = document.createElement('div');
      badge.className = 'fx-float-badge';
      badge.textContent = label;
      badge.style.left = cx + 'px';
      badge.style.top = cy + 'px';
      badge.style.background = accent;
      document.body.appendChild(badge);
      setTimeout(() => badge.remove(), 980);
    }

    const count = 8;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('div');
      sp.className = 'fx-spark';
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.45 - 0.22);
      const dist = 28 + Math.random() * 34;
      sp.style.left = cx + 'px';
      sp.style.top = cy + 'px';
      sp.style.background = i % 2 === 0 ? accent : '#FACC15';
      sp.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      sp.style.setProperty('--dy', (Math.sin(angle) * dist - 14).toFixed(1) + 'px');
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 700);
    }
  }

  // 6. Tactile Shockwave Ring for Drum Pads & Beat Hits
  function shockwave(el, color) {
    if (!el || reducedMotion()) return;
    injectBaseStyles();
    const r = el.getBoundingClientRect();
    const wave = document.createElement('div');
    wave.className = 'fx-shockwave';
    wave.style.left = (r.left + r.width / 2) + 'px';
    wave.style.top = (r.top + r.height / 2) + 'px';
    if (color) wave.style.borderColor = color;
    document.body.appendChild(wave);
    setTimeout(() => wave.remove(), 500);
  }

  // 7. Smooth Beat Energy CSS Variable Publisher
  function setBeatPulse(energy) {
    const clamped = Math.max(0, Math.min(1, Number(energy) || 0));
    document.documentElement.style.setProperty('--beat-energy', clamped.toFixed(3));
  }

  global.MotionFX = {
    attachSlidingPill,
    attachCardFX,
    attachParallaxSpheres,
    staggerReveal,
    burst,
    shockwave,
    setBeatPulse
  };
})(window);
