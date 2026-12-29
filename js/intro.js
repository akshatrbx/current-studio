/* ==========================================================================
   CURRENT. — Luxury Cinema Brand Intro Film (Pure Black & Champagne Gold)
   ========================================================================== */

(() => {
  'use strict';

  const overlay = document.getElementById('current-intro');
  if (!overlay) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = navEntry ? navEntry.type === 'reload' : false;
  const params = new URLSearchParams(window.location.search);
  const forceReplay = params.get('intro') === '1';

  const hasSeenInSession = (() => {
    try {
      return sessionStorage.getItem('current_intro_seen') === '1';
    } catch {
      return false;
    }
  })();

  const sameOriginReferrer = (() => {
    if (!document.referrer) return false;
    try {
      return new URL(document.referrer).origin === window.location.origin;
    } catch {
      return false;
    }
  })();

  /* Play on: first open, page reload, external arrival, or ?intro=1.
     Skip only when clicking back to Home from an internal page in this session. */
  const shouldPlay = forceReplay || isReload || !hasSeenInSession || !sameOriginReferrer;

  const markSeen = () => {
    try {
      sessionStorage.setItem('current_intro_seen', '1');
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  const skipBtn = overlay.querySelector('[data-intro-skip]');
  const progressBar = overlay.querySelector('[data-intro-progress]');
  const canvas = overlay.querySelector('#intro-canvas');
  const beatEls = {
    logo: overlay.querySelector('[data-beat="logo"]'),
    line1: overlay.querySelector('[data-beat="line1"]'),
    line2: overlay.querySelector('[data-beat="line2"]'),
    divider: overlay.querySelector('[data-beat="divider"]'),
    welcome: overlay.querySelector('[data-beat="welcome"]'),
  };

  let timers = [];
  let rafId = null;
  let particleRafId = null;
  let isClosing = false;

  const clearTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const stopParticles = () => {
    if (particleRafId) {
      cancelAnimationFrame(particleRafId);
      particleRafId = null;
    }
  };

  /* Ambient Champagne-Gold Dust Motes & Subtle Anamorphic Flare */
  const startParticles = () => {
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = width < 640 ? 34 : 58;
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.45,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -(Math.random() * 0.36 + 0.08),
      alpha: Math.random() * 0.55 + 0.14,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.25,
    }));

    let t = 0;
    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Subtle breathing warm-gold center glow
      const glowRadius = Math.max(width, height) * (0.38 + Math.sin(t * 0.7) * 0.025);
      const grad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, glowRadius);
      grad.addColorStop(0, 'rgba(212, 175, 55, 0.11)');
      grad.addColorStop(0.45, 'rgba(158, 126, 56, 0.04)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Horizontal anamorphic hairline flare behind logo
      const flareAlpha = 0.08 + Math.sin(t * 1.1) * 0.035;
      const flareGrad = ctx.createLinearGradient(width * 0.12, 0, width * 0.88, 0);
      flareGrad.addColorStop(0, 'rgba(212, 175, 55, 0)');
      flareGrad.addColorStop(0.5, `rgba(229, 199, 107, ${flareAlpha.toFixed(3)})`);
      flareGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = flareGrad;
      ctx.fillRect(width * 0.12, height * 0.42, width * 0.76, 1.5);

      // Floating gold & ivory dust particles
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        const twinkle = m.alpha * (0.65 + 0.35 * Math.sin(t * 2.2 + m.phase));
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(229, 199, 107, ${twinkle.toFixed(3)})`
          : `rgba(246, 244, 239, ${(twinkle * 0.8).toFixed(3)})`;
        ctx.fill();
      }

      particleRafId = requestAnimationFrame(render);
    };

    particleRafId = requestAnimationFrame(render);
    return () => window.removeEventListener('resize', resize);
  };

  let cleanupResize = null;

  const finishIntro = (instant = false) => {
    if (isClosing) return;
    isClosing = true;
    clearTimers();
    markSeen();

    if (progressBar) progressBar.style.transform = 'scaleX(1)';

    if (instant) {
      stopParticles();
      if (cleanupResize) cleanupResize();
      overlay.classList.remove('is-playing', 'is-exiting');
      overlay.setAttribute('aria-hidden', 'true');
      document.documentElement.removeAttribute('data-intro');
      return;
    }

    overlay.classList.add('is-exiting');
    timers.push(
      window.setTimeout(() => {
        stopParticles();
        if (cleanupResize) cleanupResize();
        overlay.classList.remove('is-playing', 'is-exiting');
        overlay.setAttribute('aria-hidden', 'true');
        document.documentElement.removeAttribute('data-intro');
      }, 920)
    );
  };

  const playIntro = () => {
    isClosing = false;
    clearTimers();

    // Reset all beats cleanly for initial play or replay
    Object.values(beatEls).forEach((el) => {
      if (el) el.classList.remove('is-in');
    });
    if (progressBar) progressBar.style.transform = 'scaleX(0)';

    document.documentElement.setAttribute('data-intro', 'playing');
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.remove('is-exiting');
    overlay.classList.add('is-playing');

    const totalMs = prefersReduced ? 2200 : 7200;
    const startTs = performance.now();

    const tickProgress = (now) => {
      const pct = Math.min((now - startTs) / totalMs, 1);
      if (progressBar) progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
      if (pct < 1 && !isClosing) {
        rafId = requestAnimationFrame(tickProgress);
      }
    };
    rafId = requestAnimationFrame(tickProgress);

    if (prefersReduced) {
      Object.values(beatEls).forEach((el) => el && el.classList.add('is-in'));
      timers.push(window.setTimeout(() => finishIntro(false), totalMs));
      return;
    }

    cleanupResize = startParticles() || null;

    // Cinematic staggered timeline
    timers.push(window.setTimeout(() => beatEls.logo && beatEls.logo.classList.add('is-in'), 180));
    timers.push(window.setTimeout(() => beatEls.line1 && beatEls.line1.classList.add('is-in'), 1350));
    timers.push(window.setTimeout(() => beatEls.line2 && beatEls.line2.classList.add('is-in'), 2650));
    timers.push(window.setTimeout(() => beatEls.divider && beatEls.divider.classList.add('is-in'), 4150));
    timers.push(window.setTimeout(() => beatEls.welcome && beatEls.welcome.classList.add('is-in'), 4550));
    timers.push(window.setTimeout(() => finishIntro(false), totalMs));
  };

  /* Event bindings */
  if (skipBtn) {
    skipBtn.addEventListener('click', () => finishIntro(false));
  }

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('is-playing') || isClosing) return;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      finishIntro(false);
    }
  });

  // Footer "Replay Intro" trigger
  document.querySelectorAll('[data-replay-intro]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'auto' });
      playIntro();
    });
  });

  if (shouldPlay) {
    playIntro();
  } else {
    finishIntro(true);
  }
})();
