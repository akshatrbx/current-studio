/* ==========================================================================
   CURRENT. — Core Motion, Interactivity & Multi-Page Controller
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky Header Scroll State & Mobile Drawer
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('is-open');
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('is-open', !expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) closeDrawer();
    });
  }

  /* 2. Smooth Internal Page Exit Transition
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll('a[href]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return;
      }

      anchor.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const targetUrl = new URL(href, window.location.href);
        if (targetUrl.origin !== window.location.origin) return;
        if (targetUrl.pathname === window.location.pathname && targetUrl.hash) return;

        e.preventDefault();
        document.body.classList.add('page-exit');
        window.setTimeout(() => {
          window.location.href = targetUrl.href;
        }, 210);
      });
    });

    window.addEventListener('pageshow', () => {
      document.body.classList.remove('page-exit');
    });
  }

  /* 3. Scroll-Reveal Observer (Staggered Fade-Up)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
      );
      revealItems.forEach((el) => revealObserver.observe(el));
    }
  }

  /* 4. Animated Stat Counters
     ------------------------------------------------------------------------ */
  const counterEls = document.querySelectorAll('[data-count-to]');

  if (counterEls.length) {
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.countTo || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const duration = parseInt(el.dataset.duration || '1500', 10);

      if (prefersReducedMotion) {
        el.innerHTML = `${prefix}${decimals > 0 ? target.toFixed(decimals) : Math.round(target)}<span class="${el.dataset.accentClass || 'accent'}">${suffix}</span>`;
        return;
      }

      const start = performance.now();
      const accentClass = el.dataset.accentClass || 'accent';

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = target * eased;
        const displayNum = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
        el.innerHTML = `${prefix}${displayNum}<span class="${accentClass}">${suffix}</span>`;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          const finalNum = decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString();
          el.innerHTML = `${prefix}${finalNum}<span class="${accentClass}">${suffix}</span>`;
        }
      };

      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counterEls.forEach((el) => counterObserver.observe(el));
    } else {
      counterEls.forEach(animateCounter);
    }
  }

  /* 5. 3D Tilt & Mouse-Tracking Spotlight Hover Cards
     ------------------------------------------------------------------------ */
  const attachSpotlightTilt = (card) => {
    let rafId = null;
    const isTiltDisabled = card.hasAttribute('data-no-tilt') || prefersReducedMotion;

    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        if (!isTiltDisabled && window.matchMedia('(pointer: fine)').matches) {
          const px = x / rect.width - 0.5;
          const py = y / rect.height - 0.5;
          const rotateY = px * 7;
          const rotateX = -py * 6;
          card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px) scale(1.012)`;
        }
      });
    };

    const onLeave = () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transform = '';
    };

    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
  };

  window.CurrentMotion = {
    attachSpotlightTilt,
  };

  document.querySelectorAll('.spotlight-card').forEach(attachSpotlightTilt);

  /* 6. Magnetic CTA Buttons
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      const strength = parseFloat(btn.dataset.magnet || '0.24');

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate3d(${(relX * strength).toFixed(1)}px, ${(relY * strength).toFixed(1)}px, 0)`;
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* 7. Games Filter Bar (Smooth Fade + Reflow)
     ------------------------------------------------------------------------ */
  const gameFilterBtns = document.querySelectorAll('[data-game-filter]');
  const gameCards = document.querySelectorAll('[data-game-tags]');

  if (gameFilterBtns.length && gameCards.length) {
    gameFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.gameFilter || 'all';

        gameFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        gameCards.forEach((card) => {
          const tags = (card.dataset.gameTags || '').split(/\s+/);
          const match = filter === 'all' || tags.includes(filter);

          if (match) {
            card.classList.remove('is-hidden');
            requestAnimationFrame(() => {
              card.classList.remove('is-filtered-out');
            });
          } else {
            card.classList.add('is-filtered-out');
            window.setTimeout(() => {
              if (card.classList.contains('is-filtered-out')) {
                card.classList.add('is-hidden');
              }
            }, prefersReducedMotion ? 0 : 260);
          }
        });
      });
    });
  }

  /* 8. Team Flip Cards (Click & Keyboard Support)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.team-flip-card').forEach((card) => {
    const toggleFlip = () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-expanded', String(flipped));
    };

    card.addEventListener('click', toggleFlip);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });
  });

  /* 9. Vertical Scroll-Activated Awards Timeline
     ------------------------------------------------------------------------ */
  const timeline = document.querySelector('.timeline');
  const timelineProgress = document.querySelector('.timeline-progress');

  if (timeline && timelineProgress) {
    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.68;
      const total = Math.max(rect.height, 1);
      const progress = Math.min(Math.max((viewportMid - rect.top) / total, 0), 1);
      timelineProgress.style.height = `${(progress * 100).toFixed(1)}%`;
    };

    updateTimeline();
    window.addEventListener('scroll', updateTimeline, { passive: true });
    window.addEventListener('resize', updateTimeline);
  }

  /* 10. Dynamic Year in Footer
     ------------------------------------------------------------------------ */
  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
