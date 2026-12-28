/* ==========================================================================
   ARBAAZ PORTFOLIO — INTERACTIVE BEHAVIORS & PERFORMANCE MOTION
   Shared across Homepage, Styleguide, and Mini Design System.
   Zero dependencies, GPU-composited scroll transforms, IntersectionObserver video control.
   ========================================================================== */

(() => {
  // 00. Minimal 3-Second Curtain Loader (Slides Up Smoothly)
  const pageLoader = document.getElementById('page-loader');
  if (pageLoader) {
    const startTime = performance.now();
    const minDuration = 3000;
    let dismissed = false;

    const dismissLoader = () => {
      if (dismissed) return;
      dismissed = true;
      pageLoader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      window.setTimeout(() => {
        const vid = pageLoader.querySelector('video');
        if (vid) vid.pause();
        pageLoader.style.display = 'none';
      }, 900);
    };

    const scheduleDismiss = () => {
      const elapsed = performance.now() - startTime;
      const wait = Math.max(0, minDuration - elapsed);
      window.setTimeout(dismissLoader, wait);
    };

    if (document.readyState === 'complete') {
      scheduleDismiss();
    } else {
      window.addEventListener('load', scheduleDismiss, { once: true });
      // Safety fallback in case a slow media asset delays window.load
      window.setTimeout(dismissLoader, 5000);
    }
  }

  const toastEl = document.getElementById('ds-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2000);
  }

  async function copyText(text, triggerEl, labelWhenCopied) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = text;
      tmp.setAttribute('readonly', '');
      tmp.style.position = 'absolute';
      tmp.style.left = '-9999px';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }

    showToast(`Copied: ${text}`);
    if (triggerEl && labelWhenCopied) {
      const status = triggerEl.querySelector('.copy-email-btn__status');
      if (status) {
        const original = status.textContent;
        triggerEl.classList.add('is-copied');
        status.textContent = labelWhenCopied;
        window.setTimeout(() => {
          triggerEl.classList.remove('is-copied');
          status.textContent = original;
        }, 1600);
      }
    }
  }

  // 0. Minimal Light / Dark Mode Switcher (Light Mode Default) + Mobile Hamburger Menu
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMenu();
    }, { passive: true });
  }

  const themeToggles = document.querySelectorAll('[data-theme-toggle]');
  let onThemeChangeCallbacks = [];

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('arbaaz-theme', isDark ? 'dark' : 'light');
    } catch {}

    themeToggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });

    onThemeChangeCallbacks.forEach((cb) => cb(isDark));
  }

  if (themeToggles.length) {
    const initialDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', initialDark ? 'true' : 'false');
      btn.setAttribute('aria-label', initialDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      });
    });
  }

  // 1. Copy Email Header / Footer Buttons
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-copy-email') || 'Designarbaaz@gmail.com';
      copyText(email, btn, 'Copied');
    });
  });

  // 2. Copy Hex Color Swatches (Styleguide)
  document.querySelectorAll('[data-copy-hex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.getAttribute('data-copy-hex');
      if (!hex) return;
      copyText(hex);
      const prev = btn.textContent;
      btn.textContent = 'Copied';
      window.setTimeout(() => {
        btn.textContent = prev;
      }, 1200);
    });
  });

  // 3. Animated "Ghich-Pichh" SVG Scribble Trigger
  function playScribble(svg) {
    if (!svg) return;
    svg.classList.remove('is-animating');
    void svg.getBoundingClientRect();
    svg.classList.add('is-animating');
  }

  document.querySelectorAll('.ghich-pichh').forEach((svg) => {
    playScribble(svg);
    const wrap = svg.closest('[data-scribble-trigger]') || svg;
    wrap.addEventListener('mouseenter', () => playScribble(svg));
    wrap.addEventListener('click', () => playScribble(svg));
  });

  document.querySelectorAll('[data-replay-scribble]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-replay-scribble');
      const svg = document.getElementById(targetId);
      playScribble(svg);
    });
  });

  // 4. Case Study Showcase Gallery / List Switcher
  const viewButtons = document.querySelectorAll('[data-view-mode]');
  const galleryPanel = document.getElementById('showcase-gallery');
  const listPanel = document.getElementById('showcase-list');

  if (viewButtons.length && galleryPanel && listPanel) {
    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-view-mode');
        viewButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        if (mode === 'list') {
          galleryPanel.hidden = true;
          listPanel.hidden = false;
        } else {
          listPanel.hidden = true;
          galleryPanel.hidden = false;
        }
      });
    });
  }

  // 5. List Mode Kinetic Preview Update (Text + Media Stage)
  const caseRows = document.querySelectorAll('[data-case-row]');
  const previewIndex = document.getElementById('preview-index');
  const previewTitle = document.getElementById('preview-title');
  const previewDomain = document.getElementById('preview-domain');
  const previewSummary = document.getElementById('preview-summary');
  const previewMetric = document.getElementById('preview-metric');
  const previewMetricLabel = document.getElementById('preview-metric-label');
  const previewMedia = document.getElementById('preview-media');

  if (caseRows.length && previewTitle) {
    const activateRow = (row) => {
      caseRows.forEach((r) => r.classList.remove('is-active'));
      row.classList.add('is-active');

      if (previewIndex) previewIndex.textContent = row.dataset.index || '';
      previewTitle.textContent = row.dataset.title || '';
      if (previewDomain) previewDomain.textContent = row.dataset.domain || '';
      if (previewSummary) previewSummary.textContent = row.dataset.summary || '';
      if (previewMetric) previewMetric.textContent = row.dataset.metric || '';
      if (previewMetricLabel) previewMetricLabel.textContent = row.dataset.metricLabel || '';

      if (previewMedia && row.dataset.mediaSrc) {
        const currentSrc = previewMedia.getAttribute('data-current-src');
        if (currentSrc !== row.dataset.mediaSrc) {
          previewMedia.setAttribute('data-current-src', row.dataset.mediaSrc);
          previewMedia.innerHTML = '';

          if (row.dataset.mediaType === 'video') {
            const video = document.createElement('video');
            video.src = row.dataset.mediaSrc;
            video.autoplay = true;
            video.loop = true;
            video.muted = true;
            video.playsInline = true;
            video.setAttribute('aria-label', `${row.dataset.title || 'Project'} preview reel`);
            previewMedia.appendChild(video);
          } else {
            const img = document.createElement('img');
            img.src = row.dataset.mediaSrc;
            img.alt = `${row.dataset.title || 'Project'} preview`;
            previewMedia.appendChild(img);
          }
        }
      }
    };

    caseRows.forEach((row) => {
      row.addEventListener('mouseenter', () => activateRow(row));
      row.addEventListener('focus', () => activateRow(row));
      row.addEventListener('click', () => activateRow(row));
    });
  }

  // 6. Pending Case Study Page / Form Feedback
  document.querySelectorAll('[data-case-pending]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const title = link.getAttribute('data-case-pending') || 'Case Study';
      showToast(`${title} case study template comes next`);
    });
  });

  document.querySelectorAll('[data-form-pending]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#contact' || href === '#') {
        event.preventDefault();
        showToast('Paste your Google Form URL to activate this button');
      }
    });
  });

  // 7. Live Type Specimen Playground (Styleguide)
  const typeInput = document.getElementById('type-sandbox-input');
  const typeWordOne = document.getElementById('type-sandbox-one');
  const typeWordTwo = document.getElementById('type-sandbox-two');

  if (typeInput && typeWordOne && typeWordTwo) {
    typeInput.addEventListener('input', () => {
      const raw = typeInput.value.trim();
      if (!raw) {
        typeWordOne.textContent = 'DESIGN,';
        typeWordTwo.textContent = 'SIMPLIFIED';
        return;
      }
      const parts = raw.split(/\s+/);
      typeWordOne.textContent = parts[0] || '';
      typeWordTwo.textContent = parts.slice(1).join(' ') || '';
    });
  }

  // 8. GPU-Composited Hero "ARBAAZ" -> Sticky Header Morph on Scroll
  const heroWord = document.getElementById('hero-arbaaz');
  const headerWord = document.getElementById('header-arbaaz');
  const heroStage = document.getElementById('hero-stage');

  if (heroWord && headerWord && heroStage) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let metrics = null;
    let rafId = null;

    function measureDockMetrics() {
      const prevTransform = heroWord.style.transform;
      heroWord.style.transform = 'none';

      const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const heroRect = heroWord.getBoundingClientRect();
      const headerRect = headerWord.getBoundingClientRect();

      heroWord.style.transform = prevTransform;

      const startCenterX = heroRect.left + heroRect.width / 2;
      const startCenterY = heroRect.top + heroRect.height / 2 + scrollY;
      const targetCenterX = headerRect.left + headerRect.width / 2;
      const targetCenterY = headerRect.top + headerRect.height / 2;
      const targetScale = heroRect.height > 0 ? headerRect.height / heroRect.height : 0.1;
      const dockDistance = Math.max(220, startCenterY - targetCenterY - 40);

      metrics = {
        startCenterX,
        startCenterY,
        targetCenterX,
        targetCenterY,
        targetScale,
        dockDistance
      };
    }

    function applyScrollTransform() {
      rafId = null;
      if (!metrics) measureDockMetrics();

      const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const raw = Math.min(1, Math.max(0, scrollY / metrics.dockDistance));

      if (prefersReducedMotion.matches) {
        const docked = raw >= 0.5;
        heroWord.style.transform = 'none';
        heroWord.classList.toggle('is-docked', docked);
        headerWord.classList.toggle('is-hidden-top', !docked);
        headerWord.setAttribute('aria-hidden', docked ? 'false' : 'true');
        return;
      }

      if (raw >= 0.98) {
        heroWord.classList.add('is-docked');
        headerWord.classList.remove('is-hidden-top');
        headerWord.setAttribute('aria-hidden', 'false');
        return;
      }

      heroWord.classList.remove('is-docked');
      headerWord.classList.add('is-hidden-top');
      headerWord.setAttribute('aria-hidden', 'true');

      if (raw > 0.02) {
        heroWord.classList.add('is-scrolling');
      }

      if (raw <= 0.001) {
        heroWord.style.setProperty('--wordmark-stretch', '1.07');
        heroWord.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
        return;
      }

      // Pure linear glide keeps ARBAAZ as full-size as possible through the scroll
      // while always gliding strictly above WORKED WITH (never overlapping it).
      const t = raw;
      const stretch = 1.07 - 0.07 * t;
      const naturalY = metrics.startCenterY - scrollY;
      const currentY = metrics.startCenterY + (metrics.targetCenterY - metrics.startCenterY) * t;
      const currentX = metrics.startCenterX + (metrics.targetCenterX - metrics.startCenterX) * t;
      const tx = currentX - metrics.startCenterX;
      const ty = currentY - naturalY;
      const scale = 1 + (metrics.targetScale - 1) * t;

      heroWord.style.setProperty('--wordmark-stretch', stretch.toFixed(4));
      heroWord.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    }

    function onScroll() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyScrollTransform);
      }
    }

    function refreshMetrics() {
      measureDockMetrics();
      applyScrollTransform();
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshMetrics);
    } else {
      refreshMetrics();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      window.requestAnimationFrame(refreshMetrics);
    }, { passive: true });
  }

  // 9. Safari-Safe Autoplay & Pause Offscreen Looping Videos
  const autoVideos = document.querySelectorAll('video[autoplay]');
  if (autoVideos.length) {
    const primeVideo = (vid) => {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.setAttribute('muted', '');
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    autoVideos.forEach(primeVideo);

    // Retry once on first gesture in case Safari Low Power Mode deferred initial autoplay
    const unlockVideos = () => {
      autoVideos.forEach((vid) => {
        if (vid.paused) primeVideo(vid);
      });
    };
    window.addEventListener('pointerdown', unlockVideos, { once: true, passive: true });
    window.addEventListener('touchstart', unlockVideos, { once: true, passive: true });

    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              primeVideo(vid);
            } else {
              vid.pause();
            }
          });
        },
        { threshold: 0.1 }
      );
      autoVideos.forEach((v) => videoObserver.observe(v));
    }
  }

  // 10. Pinned Statement -> 3-Card Stacked Parallax Deck Scroll Choreography
  const showcaseEl = document.getElementById('statement-showcase');
  const statementLayer = document.getElementById('statement');
  const deckCards = showcaseEl ? Array.from(showcaseEl.querySelectorAll('[data-deck-card]')) : [];

  if (showcaseEl && statementLayer && deckCards.length) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const totalTransitions = deckCards.length; // 0->1 (stmt->c0), 1->2 (c0->c1), 2->3 (c1->c2)
    const totalPhases = totalTransitions + 0.35; // brief hold on final card before unpinning
    let scRaf = null;

    function clamp01(value) {
      return Math.min(1, Math.max(0, value));
    }

    function updateStatementScroll() {
      scRaf = null;
      if (prefersReducedMotion.matches || window.innerWidth <= 640) {
        statementLayer.style.opacity = '';
        statementLayer.style.transform = '';
        deckCards.forEach((card) => {
          card.style.transform = '';
          card.style.opacity = '';
          card.classList.add('is-active');
        });
        return;
      }

      const rect = showcaseEl.getBoundingClientRect();
      const pin = showcaseEl.querySelector('.statement-pin');
      const headerOffset = 61;
      const pinHeight = pin ? pin.offsetHeight : window.innerHeight - headerOffset;
      const totalScroll = Math.max(1, showcaseEl.offsetHeight - pinHeight);
      const raw = clamp01((headerOffset - rect.top) / totalScroll);
      const phase = raw * totalPhases;

      // Beat 0: Statement gently fades out & scales down to 0.90 as Card 01 rises over it
      const stmtExit = clamp01(phase);
      const stmtOpacity = 1 - clamp01((stmtExit - 0.05) / 0.8);
      const stmtScale = 1 - 0.1 * stmtExit;
      statementLayer.style.opacity = stmtOpacity.toFixed(3);
      statementLayer.style.transform = `scale(${stmtScale.toFixed(4)})`;

      // Beats 1..N: Each card rises smoothly from 100vh to 0vh, then fades & scales to 0.90 as the next rises over it
      deckCards.forEach((card, idx) => {
        const enterP = clamp01(phase - idx);
        const exitP = idx < deckCards.length - 1 ? clamp01(phase - (idx + 1)) : 0;

        const enterEase = 1 - Math.pow(1 - enterP, 1.8);
        const tyVh = (1 - enterEase) * 100;
        const enterScale = 0.96 + 0.04 * enterEase;
        const exitScale = 1 - 0.1 * exitP;
        const opacity = 1 - clamp01((exitP - 0.05) / 0.85);

        card.style.transform = `translate3d(0, ${tyVh.toFixed(2)}vh, 0) scale(${(enterScale * exitScale).toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);

        const isInteractive = enterP > 0.65 && exitP < 0.35;
        card.classList.toggle('is-active', isInteractive);
      });
    }

    function onStatementScroll() {
      if (scRaf === null) {
        scRaf = window.requestAnimationFrame(updateStatementScroll);
      }
    }

    updateStatementScroll();
    window.addEventListener('scroll', onStatementScroll, { passive: true });
    window.addEventListener('resize', onStatementScroll, { passive: true });

    // Jump straight to the active rested position of a deck card (e.g. Card 01 for WORK / Hero CTA)
    document.querySelectorAll('[data-scroll-card]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const cardIndex = parseInt(link.getAttribute('data-scroll-card') || '0', 10);
        if (prefersReducedMotion.matches || window.innerWidth <= 640) return;
        event.preventDefault();

        const pin = showcaseEl.querySelector('.statement-pin');
        const headerOffset = 61;
        const pinHeight = pin ? pin.offsetHeight : window.innerHeight - headerOffset;
        const totalScroll = Math.max(1, showcaseEl.offsetHeight - pinHeight);
        const showcaseTop = showcaseEl.getBoundingClientRect().top + (window.scrollY || 0);
        const targetPhase = Math.min(totalPhases, Math.max(0, cardIndex + 1));
        const targetY = showcaseTop - headerOffset + (targetPhase / totalPhases) * totalScroll;

        window.scrollTo({ top: targetY, behavior: 'smooth' });
      });
    });
  }

  // 11. Pause Kinetic Statement Loop When Offscreen
  const statementEl = document.getElementById('statement-kinetic');
  if (statementEl && 'IntersectionObserver' in window) {
    const statementObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          statementEl.classList.toggle('is-playing', entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );
    statementObserver.observe(statementEl);
  }

  // 12. Pinned About Me Character Wave Scrub
  const aboutTrack = document.getElementById('about');
  const aboutStatement = document.getElementById('about-statement');

  if (aboutTrack && aboutStatement) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rawText = (aboutStatement.textContent || '').trim();
    const words = rawText.split(/\s+/);
    const charEls = [];

    aboutStatement.textContent = '';
    words.forEach((word, wIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'about-word';
      Array.from(word).forEach((ch) => {
        const charSpan = document.createElement('span');
        charSpan.className = 'about-char';
        charSpan.textContent = ch;
        wordSpan.appendChild(charSpan);
        charEls.push(charSpan);
      });
      aboutStatement.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        aboutStatement.appendChild(document.createTextNode(' '));
      }
    });

    const totalChars = charEls.length;
    const waveWidth = Math.max(8, Math.round(totalChars * 0.14));
    let aboutRaf = null;

    function clampRange(val, min, max) {
      return Math.min(max, Math.max(min, val));
    }

    function mixChannel(a, b, t) {
      return Math.round(a + (b - a) * t);
    }

    function updateAboutWave() {
      aboutRaf = null;
      if (prefersReducedMotion.matches) {
        charEls.forEach((el) => {
          el.style.color = '#111111';
          el.style.transform = 'none';
        });
        return;
      }

      const rect = aboutTrack.getBoundingClientRect();
      const pin = aboutTrack.querySelector('.about-pin');
      const headerOffset = 61;
      const pinHeight = pin ? pin.offsetHeight : window.innerHeight - headerOffset;
      const totalScroll = Math.max(1, aboutTrack.offsetHeight - pinHeight);
      const progress = clampRange((headerOffset - rect.top) / totalScroll, 0, 1);

      // Wave head travels slightly before start to slightly past end so all chars finish crisp Ink
      const head = progress * (totalChars + waveWidth * 1.4) - waveWidth * 0.4;

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const baseR = isDark ? 242 : 79;
      const baseG = isDark ? 242 : 0;
      const baseB = isDark ? 239 : 37;
      const baseA = isDark ? 0.2 : 0.16;
      const accR = 255;
      const accG = 91;
      const accB = 77;
      const settledColor = isDark ? '#f2f2ef' : '#4f0025';

      charEls.forEach((el, idx) => {
        const dist = idx - head; // >0 = ahead (dim), ~0 = crest (Coral), <0 = settled (Ink)
        let color;
        let ty;
        let scale;

        if (dist >= waveWidth) {
          // Before wave: muted ink, slightly lowered, completely upright
          color = `rgba(${baseR}, ${baseG}, ${baseB}, ${baseA})`;
          ty = 12;
          scale = 0.96;
        } else if (dist >= 0) {
          // Rising into Coral (#FF5B4D) crest (no tilt)
          const t = 1 - dist / waveWidth;
          const ease = t * t;
          const r = mixChannel(baseR, accR, ease);
          const g = mixChannel(baseG, accG, ease);
          const b = mixChannel(baseB, accB, ease);
          const a = (baseA + (1 - baseA) * ease).toFixed(3);
          color = `rgba(${r}, ${g}, ${b}, ${a})`;
          ty = 12 - 14 * ease;
          scale = 0.96 + 0.08 * ease;
        } else if (dist >= -waveWidth) {
          // Settling from Coral (#FF5B4D) crest into crisp Ink, no tilt
          const t = Math.abs(dist) / waveWidth;
          const ease = 1 - Math.pow(1 - t, 1.8);
          const r = mixChannel(accR, baseR, ease);
          const g = mixChannel(accG, baseG, ease);
          const b = mixChannel(accB, baseB, ease);
          color = `rgb(${r}, ${g}, ${b})`;
          ty = -2 * (1 - ease);
          scale = 1.04 - 0.04 * ease;
        } else {
          // Settled
          color = settledColor;
          ty = 0;
          scale = 1;
        }

        el.style.color = color;
        el.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      });
    }

    onThemeChangeCallbacks.push(() => {
      updateAboutWave();
    });

    function onAboutScroll() {
      if (aboutRaf === null) {
        aboutRaf = window.requestAnimationFrame(updateAboutWave);
      }
    }

    updateAboutWave();
    window.addEventListener('scroll', onAboutScroll, { passive: true });
    window.addEventListener('resize', onAboutScroll, { passive: true });
  }

  // 13. Poster Footer Scroll-Reveal Parallax (Freshman.tv inspired)
  const posterFooter = document.getElementById('contact');
  const posterFooterWrap = posterFooter ? posterFooter.querySelector('.poster-footer__wrap') : null;

  if (posterFooter && posterFooterWrap) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ftRaf = null;

    function updateFooterParallax() {
      ftRaf = null;
      if (prefersReducedMotion.matches) {
        posterFooterWrap.style.transform = 'none';
        return;
      }

      const rect = posterFooter.getBoundingClientRect();
      if (rect.top > 0) {
        const offset = Math.min(rect.top * 0.35, window.innerHeight * 0.45);
        posterFooterWrap.style.transform = `translate3d(0, ${(-offset).toFixed(2)}px, 0)`;
      } else {
        posterFooterWrap.style.transform = 'translate3d(0, 0, 0)';
      }
    }

    function onFooterScroll() {
      if (ftRaf === null) {
        ftRaf = window.requestAnimationFrame(updateFooterParallax);
      }
    }

    updateFooterParallax();
    window.addEventListener('scroll', onFooterScroll, { passive: true });
    window.addEventListener('resize', onFooterScroll, { passive: true });
  }

  // 14. Lightweight Draggable Physics CTA Pills (Gopher Digital pin inspired)
  const pillArena = document.getElementById('pill-arena');
  const pillEls = pillArena ? Array.from(pillArena.querySelectorAll('[data-pill]')) : [];

  if (pillArena && pillEls.length) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const bodies = [];
    let arenaW = 0;
    let arenaH = 0;
    let rafId = null;
    let lastTs = 0;
    let hasDropped = false;
    let inView = false;

    const GRAVITY = 880;
    const AIR_DRAG = 0.992;
    const WALL_BOUNCE = 0.44;
    const PILL_BOUNCE = 0.48;
    const MAX_ANGLE = 0.42; // ~24 deg so labels always stay readable

    function measureArena() {
      const rect = pillArena.getBoundingClientRect();
      arenaW = rect.width;
      arenaH = rect.height;
    }

    function getCircleOffsets(b) {
      const r = b.h / 2;
      const span = Math.max(0, (b.w - b.h) / 2);
      return span > 0 ? [-span, 0, span] : [0];
    }

    function initBodies(dropFromTop) {
      measureArena();
      const count = pillEls.length;
      const totalGap = Math.max(16, (arenaW - 60) / count);

      bodies.length = 0;
      pillEls.forEach((el, i) => {
        const w = el.offsetWidth || 160;
        const h = el.offsetHeight || 64;
        const slotX = Math.min(
          arenaW - w / 2 - 12,
          Math.max(w / 2 + 12, arenaW * 0.5 + (i - (count - 1) / 2) * Math.min(totalGap, w + 36))
        );
        const startY = dropFromTop ? -(h * 0.8 + i * 72) : arenaH - h / 2 - 4 - (i % 2) * 18;
        const startAngle = (i % 2 === 0 ? -1 : 1) * (0.06 + i * 0.04);

        const body = {
          el,
          w,
          h,
          r: h / 2,
          x: slotX,
          y: startY,
          vx: dropFromTop ? (Math.random() - 0.5) * 90 : 0,
          vy: 0,
          angle: startAngle,
          va: dropFromTop ? (Math.random() - 0.5) * 1.4 : 0,
          active: !dropFromTop,
          delay: dropFromTop ? i * 110 : 0,
          dragging: false,
          movedDist: 0,
          lastPtrX: 0,
          lastPtrY: 0,
          lastPtrT: 0,
          grabOffsetX: 0,
          grabOffsetY: 0
        };
        bodies.push(body);
        renderBody(body);
      });
    }

    function renderBody(b) {
      b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px, ${(b.y - b.h / 2).toFixed(1)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
    }

    function clampAngle(b) {
      if (b.angle > MAX_ANGLE) {
        b.angle = MAX_ANGLE;
        b.va *= -0.35;
      } else if (b.angle < -MAX_ANGLE) {
        b.angle = -MAX_ANGLE;
        b.va *= -0.35;
      }
    }

    function stepPhysics(dt) {
      // Pill-vs-floor/walls integration
      for (const b of bodies) {
        if (!b.active || b.dragging) continue;

        b.vy += GRAVITY * dt;
        b.vx *= Math.pow(AIR_DRAG, dt * 60);
        b.vy *= Math.pow(AIR_DRAG, dt * 60);
        b.va *= Math.pow(0.95, dt * 60);

        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.va * dt;

        // Effective rotated half-extents for clean wall bounds
        const cos = Math.abs(Math.cos(b.angle));
        const sin = Math.abs(Math.sin(b.angle));
        const halfW = (b.w * cos + b.h * sin) / 2;
        const halfH = (b.w * sin + b.h * cos) / 2;

        if (b.x - halfW < 0) {
          b.x = halfW;
          b.vx = Math.abs(b.vx) * WALL_BOUNCE;
          b.va += b.vy * 0.002;
        } else if (b.x + halfW > arenaW) {
          b.x = arenaW - halfW;
          b.vx = -Math.abs(b.vx) * WALL_BOUNCE;
          b.va -= b.vy * 0.002;
        }

        if (b.y + halfH > arenaH) {
          b.y = arenaH - halfH;
          if (Math.abs(b.vy) > 40) {
            b.vy = -Math.abs(b.vy) * WALL_BOUNCE;
            b.va += b.vx * 0.0018;
          } else {
            b.vy = 0;
          }
          b.vx *= 0.88;
          b.va *= 0.85;
          // Gently settle tilt slightly toward flat so pile looks crisp
          b.angle *= 0.992;
        } else if (b.y - halfH < -arenaH * 0.6) {
          b.y = -arenaH * 0.6 + halfH;
          b.vy = Math.abs(b.vy) * 0.3;
        }

        clampAngle(b);
      }

      // Multi-circle pill-vs-pill collisions
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          if (!a.active || !b.active) continue;

          const cosA = Math.cos(a.angle);
          const sinA = Math.sin(a.angle);
          const cosB = Math.cos(b.angle);
          const sinB = Math.sin(b.angle);
          const offA = getCircleOffsets(a);
          const offB = getCircleOffsets(b);
          const minDist = a.r + b.r;

          for (const oa of offA) {
            const ax = a.x + oa * cosA;
            const ay = a.y + oa * sinA;
            for (const ob of offB) {
              const bx = b.x + ob * cosB;
              const by = b.y + ob * sinB;
              const dx = bx - ax;
              const dy = by - ay;
              const distSq = dx * dx + dy * dy;

              if (distSq > 0.0001 && distSq < minDist * minDist) {
                const dist = Math.sqrt(distSq);
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;

                if (!a.dragging && !b.dragging) {
                  a.x -= nx * overlap * 0.5;
                  a.y -= ny * overlap * 0.5;
                  b.x += nx * overlap * 0.5;
                  b.y += ny * overlap * 0.5;
                } else if (a.dragging && !b.dragging) {
                  b.x += nx * overlap;
                  b.y += ny * overlap;
                } else if (!a.dragging && b.dragging) {
                  a.x -= nx * overlap;
                  a.y -= ny * overlap;
                }

                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const velAlongNormal = rvx * nx + rvy * ny;
                if (velAlongNormal < 0) {
                  const imp = -(1 + PILL_BOUNCE) * velAlongNormal * 0.5;
                  if (!a.dragging) {
                    a.vx -= imp * nx;
                    a.vy -= imp * ny;
                    a.va -= (oa * ny * imp) * 0.000045;
                  }
                  if (!b.dragging) {
                    b.vx += imp * nx;
                    b.vy += imp * ny;
                    b.va += (ob * ny * imp) * 0.000045;
                  }
                }
              }
            }
          }
        }
      }

      for (const b of bodies) {
        if (b.active) renderBody(b);
      }
    }

    function loop(ts) {
      rafId = null;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.033, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      stepPhysics(dt);

      const keepRunning = bodies.some(
        (b) =>
          b.dragging ||
          !b.active ||
          Math.abs(b.vx) > 2.5 ||
          Math.abs(b.vy) > 2.5 ||
          Math.abs(b.va) > 0.02
      );

      if (inView && keepRunning) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        lastTs = 0;
      }
    }

    function wakeLoop() {
      if (prefersReducedMotion.matches) return;
      if (rafId === null) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function triggerDrop() {
      if (hasDropped || prefersReducedMotion.matches) return;
      hasDropped = true;
      initBodies(true);
      bodies.forEach((b) => {
        window.setTimeout(() => {
          b.active = true;
          wakeLoop();
        }, b.delay);
      });
      wakeLoop();
    }

    // Bind Pointer Drag & Throw + Smart Click Guard
    pillEls.forEach((el) => {
      let currentBody = null;

      // Prevent native browser ghost-dragging on <a> link pills
      el.addEventListener('dragstart', (e) => e.preventDefault());

      el.addEventListener('pointerdown', (e) => {
        if (prefersReducedMotion.matches) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        currentBody = bodies.find((b) => b.el === el);
        if (!currentBody) return;

        currentBody.dragging = true;
        currentBody.active = true;
        currentBody.movedDist = 0;
        currentBody.vx = 0;
        currentBody.vy = 0;
        currentBody.va = 0;

        const rect = pillArena.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        currentBody.grabOffsetX = px - currentBody.x;
        currentBody.grabOffsetY = py - currentBody.y;
        currentBody.lastPtrX = px;
        currentBody.lastPtrY = py;
        currentBody.lastPtrT = performance.now();

        el.classList.add('is-dragging');
        el.setPointerCapture(e.pointerId);
        wakeLoop();
      });

      el.addEventListener('pointermove', (e) => {
        if (!currentBody || !currentBody.dragging) return;
        const rect = pillArena.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const now = performance.now();
        const dt = Math.max(8, now - currentBody.lastPtrT) / 1000;

        const dx = px - currentBody.lastPtrX;
        const dy = py - currentBody.lastPtrY;
        currentBody.movedDist += Math.hypot(dx, dy);

        currentBody.x = Math.min(arenaW - currentBody.r, Math.max(currentBody.r, px - currentBody.grabOffsetX));
        currentBody.y = Math.min(arenaH - currentBody.r, Math.max(currentBody.r, py - currentBody.grabOffsetY));
        currentBody.vx = Math.max(-1400, Math.min(1400, dx / dt));
        currentBody.vy = Math.max(-1400, Math.min(1400, dy / dt));
        currentBody.angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, currentBody.vx * 0.00028));

        currentBody.lastPtrX = px;
        currentBody.lastPtrY = py;
        currentBody.lastPtrT = now;
        renderBody(currentBody);
      });

      function endDrag() {
        if (!currentBody || !currentBody.dragging) return;
        currentBody.dragging = false;
        el.classList.remove('is-dragging');
        wakeLoop();
      }

      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);

      el.addEventListener('click', (e) => {
        const b = bodies.find((item) => item.el === el);
        if (b && b.movedDist >= 6) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      }, true);
    });

    if (!prefersReducedMotion.matches) {
      initBodies(false);
      if ('IntersectionObserver' in window) {
        const arenaObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              inView = entry.isIntersecting;
              if (inView) {
                if (!hasDropped) triggerDrop();
                else wakeLoop();
              }
            });
          },
          { threshold: 0.15 }
        );
        arenaObserver.observe(pillArena);
      } else {
        inView = true;
        triggerDrop();
      }

      window.addEventListener('resize', () => {
        measureArena();
        bodies.forEach((b) => {
          b.w = b.el.offsetWidth || b.w;
          b.h = b.el.offsetHeight || b.h;
          b.r = b.h / 2;
          b.x = Math.min(arenaW - b.r, Math.max(b.r, b.x));
          b.y = Math.min(arenaH - b.r, b.y);
          renderBody(b);
        });
        wakeLoop();
      }, { passive: true });
    }
  }

  // 15. Worked With — Scroll-Driven Parallel Horizontal Logo Rows
  const workedWithEl = document.getElementById('worked-with');
  const parallaxRows = workedWithEl ? Array.from(workedWithEl.querySelectorAll('[data-parallax-row]')) : [];

  if (workedWithEl && parallaxRows.length) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let wwRaf = null;

    function updateWorkedWithRows() {
      wwRaf = null;
      if (prefersReducedMotion.matches) return;

      const rect = workedWithEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const total = vh + rect.height;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / total)); // 0 entering bottom -> 1 leaving top
      const travel = Math.min(180, window.innerWidth * 0.14);
      const shift = (progress - 0.5) * 2 * travel; // -travel -> +travel

      parallaxRows.forEach((row) => {
        const dir = row.getAttribute('data-parallax-row') === 'right' ? 1 : -1;
        row.style.transform = `translate3d(${(shift * dir).toFixed(2)}px, 0, 0)`;
      });
    }

    function onWorkedWithScroll() {
      if (wwRaf === null) {
        wwRaf = window.requestAnimationFrame(updateWorkedWithRows);
      }
    }

    updateWorkedWithRows();
    window.addEventListener('scroll', onWorkedWithScroll, { passive: true });
    window.addEventListener('resize', onWorkedWithScroll, { passive: true });
  }

  // 16. Drag-to-Scroll for Single-Row Lifestyle Gallery Rail
  document.querySelectorAll('[data-drag-scroll]').forEach((rail) => {
    let isDown = false;
    let startX = 0;
    let startScroll = 0;

    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDown = true;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add('is-dragging');
      rail.setPointerCapture(e.pointerId);
    });

    rail.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      rail.scrollLeft = startScroll - (e.clientX - startX);
    });

    const stopDrag = () => {
      if (!isDown) return;
      isDown = false;
      rail.classList.remove('is-dragging');
    };

    rail.addEventListener('pointerup', stopDrag);
    rail.addEventListener('pointercancel', stopDrag);
  });

  // 17. Smooth Kinetic Scroll Reveal for Portfolio Sections
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }
  }
})();
