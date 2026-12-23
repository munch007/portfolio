/* =====================================================================
   SANCHIT RAUNIYAR // PORTFOLIO RUNTIME
   Zero dependencies, GPU-only swipe physics, dual-video Mars sequence
   ===================================================================== */

(() => {
  'use strict';

  /* -------------------------------------------------------------------
     1. CERTIFICATES DATA (Ordered by importance)
     To show a certificate scan photo, add the file path in `img`, e.g.:
     img: './certs/nasa-2026.jpg'
     Leave empty ('') to render the clean editorial card with no broken img.
     ------------------------------------------------------------------- */
  const CERTIFICATES = [
    {
      rank: '01',
      title: 'Galactic Problem Solver',
      issuer: 'NASA Space Apps Challenge',
      date: 'NOV 2026',
      tier: 'GLOBAL HACKATHON',
      summary: 'Recognized for building Orbit Flare on the Harmonization of MODIS and VIIRS Hot Spots challenge.',
      detail: 'Collaborated in the NASA Space Apps 2026 sprint to combine thermal satellite fire datasets (MODIS & VIIRS) into an actionable analysis workflow.',
      img: ''
    },
    {
      rank: '02',
      title: 'Python Fundamentals',
      issuer: 'NASSCOM FutureSkills',
      date: 'NOV 2026',
      tier: 'GOLD TIER',
      summary: 'Gold certification covering core Python programming, control flow, data structures, and practical scripting.',
      detail: 'Earned Gold recognition demonstrating verified command of foundational Python engineering concepts applied across GTFS and ML projects.',
      img: ''
    },
    {
      rank: '03',
      title: 'CodeX',
      issuer: 'CSI MIT-WPU',
      date: 'OCT 2026',
      tier: 'TECHNICAL EVENT',
      summary: 'Competitive problem-solving and coding showcase hosted by the CSI Student Chapter at MIT World Peace University.',
      detail: 'Participated in campus engineering challenges emphasizing algorithmic rigor, verification, and edge-case discipline.',
      img: ''
    },
    {
      rank: '04',
      title: 'Cyber Job Simulation',
      issuer: 'Deloitte',
      date: 'NOV 2025',
      tier: 'INDUSTRY SIM',
      summary: 'Practical simulation covering cybersecurity triage, log inspection, and incident-response thinking.',
      detail: 'Completed Deloitte virtual cybersecurity tasks modeled after real-world analyst workflows and threat identification.',
      img: ''
    },
    {
      rank: '05',
      title: 'Merit Award',
      issuer: 'Globuss',
      date: '2024–25',
      tier: 'MERIT',
      summary: 'Academic merit recognition for consistent performance and disciplined problem-solving.',
      detail: 'Awarded for overall academic standing during the 2024–25 cycle.',
      img: ''
    },
    {
      rank: '06',
      title: 'Elite Quiz 3.0',
      issuer: 'Participation Award',
      date: '2025–26',
      tier: 'QUIZ',
      summary: 'Competitive general and analytical quiz participation across multi-round rapid-fire formats.',
      detail: 'Tested speed, breadth of recall, and logical elimination under time pressure.',
      img: ''
    },
    {
      rank: '07',
      title: 'Bharatiya Gyan Quiz',
      issuer: 'Participation Award',
      date: '2025–26',
      tier: 'QUIZ',
      summary: 'National knowledge quiz exploring heritage, science, and contemporary Indian context.',
      detail: 'Participated in structured quiz evaluation covering multidisciplinary topics.',
      img: ''
    },
    {
      rank: '08',
      title: 'WDRA Awareness Quiz',
      issuer: 'Participation Award',
      date: '2025–26',
      tier: 'QUIZ',
      summary: 'Quiz certification covering warehousing standards, logistics awareness, and regulatory basics.',
      detail: 'Completed awareness assessment focused on operational and regulatory fundamentals.',
      img: ''
    }
  ];

  /* -------------------------------------------------------------------
     2. VERIFIED FALLBACK REPOS (Used if ./repos.json hasn't been synced yet)
     ------------------------------------------------------------------- */
  const FALLBACK_REPOS = [
    {
      name: 'toxiscope',
      owner: 'munch007',
      url: 'https://github.com/munch007/toxiscope',
      description: 'ML-based toxic gas detection prototype translating noisy sensor patterns into clear hazard classification.',
      language: 'Python',
      category: 'data',
      updated: '2026'
    },
    {
      name: 'commutewise',
      owner: 'munch007',
      url: 'https://github.com/munch007/commutewise',
      description: 'GTFS-based Pune public transport journey planner built to model real commuter routes and stops.',
      language: 'Python',
      category: 'data',
      updated: '2026'
    },
    {
      name: 'NASA-SPACE-APPS-2026',
      owner: 'munch007',
      url: 'https://github.com/munch007/NASA-SPACE-APPS-2026',
      description: 'Orbit Flare — NASA Space Apps 2026 submission harmonizing MODIS and VIIRS wildfire hotspot feeds.',
      language: 'Python',
      category: 'data',
      updated: '2026'
    },
    {
      name: 'PuneSahayak',
      owner: 'Sakshi-4tech',
      url: 'https://github.com/Sakshi-4tech/PuneSahayak',
      description: 'Team Streamlit commute dashboard for Pune. Contributed the PMPML bus transport routing module.',
      language: 'Python',
      category: 'web',
      updated: '2026'
    },
    {
      name: 'AICHESS',
      owner: 'munch007',
      url: 'https://github.com/munch007/AICHESS',
      description: 'Chess engine experiment exploring board evaluation logic and move-search strategies.',
      language: 'Python',
      category: 'python',
      updated: '2026'
    },
    {
      name: 'Mini-Project',
      owner: 'munch007',
      url: 'https://github.com/munch007/Mini-Project',
      description: 'Modular coursework build combining Python backend logic with mobile-ready experimentation.',
      language: 'Python',
      category: 'web',
      updated: '2026'
    },
    {
      name: 'kawaai',
      owner: 'munch007',
      url: 'https://github.com/munch007/kawaai',
      description: 'Experimental project repository exploring web UI ideas and interactive layout prototypes.',
      language: 'Web',
      category: 'web',
      updated: '2026'
    },
    {
      name: 'NPCS',
      owner: 'munch007',
      url: 'https://github.com/munch007/NPCS',
      description: 'Structured code prototype and systems exercise under the munch007 GitHub workspace.',
      language: 'Code',
      category: 'archive',
      updated: '2026'
    },
    {
      name: 'All-LCA-Assingnments',
      owner: 'munch007',
      url: 'https://github.com/munch007/All-LCA-Assingnments',
      description: 'Archive of academic engineering assignments and verified lab submissions.',
      language: 'Archive',
      category: 'archive',
      updated: '2026'
    },
    {
      name: 'Hacker-rank-and-Nascom-Certifications',
      owner: 'munch007',
      url: 'https://github.com/munch007/Hacker-rank-and-Nascom-Certifications',
      description: 'Collected HackerRank and NASSCOM certification records and practice artifacts.',
      language: 'Docs',
      category: 'archive',
      updated: '2026'
    }
  ];

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  /* -------------------------------------------------------------------
     3. LIVE PUNE IST CLOCK
     ------------------------------------------------------------------- */
  const clockEl = document.getElementById('ist-clock');
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const tick = () => {
      clockEl.textContent = `IST // ${fmt.format(new Date())}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* -------------------------------------------------------------------
     4. DUAL-VIDEO MARS HERO SEQUENCE (with graceful fallbacks)
     ------------------------------------------------------------------- */
  const hero = document.getElementById('hero');
  const vidOrbit = document.getElementById('vid-orbit');
  const vidZoom = document.getElementById('vid-zoom');
  const heroFlash = document.getElementById('hero-flash');
  const enterBtn = document.getElementById('enter-orbit-btn');
  const replayBtn = document.getElementById('replay-orbit-btn');
  const footerOrbitLink = document.getElementById('footer-orbit-link');
  const navHome = document.getElementById('nav-home');

  let isZooming = false;
  let orbitTriedFallback = false;

  if (vidOrbit) {
    vidOrbit.addEventListener('error', () => {
      if (!orbitTriedFallback) {
        orbitTriedFallback = true;
        vidOrbit.src = './hero.mp4';
        vidOrbit.load();
        vidOrbit.play().catch(() => {});
      } else {
        vidOrbit.classList.remove('is-active');
      }
    });
  }

  const finishZoom = () => {
    const target = document.getElementById('about');
    if (heroFlash) heroFlash.classList.add('is-active');

    setTimeout(() => {
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => {
        if (heroFlash) heroFlash.classList.remove('is-active');
        if (hero) hero.classList.remove('is-zooming');
        if (vidZoom) {
          vidZoom.classList.remove('is-playing');
          vidZoom.pause();
          vidZoom.currentTime = 0;
        }
        if (vidOrbit) {
          vidOrbit.classList.add('is-active');
          vidOrbit.play().catch(() => {});
        }
        isZooming = false;
      }, 520);
    }, 180);
  };

  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      if (isZooming) return;
      isZooming = true;
      if (hero) hero.classList.add('is-zooming');

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !vidZoom) {
        finishZoom();
        return;
      }

      let done = false;
      const safeFinish = () => {
        if (done) return;
        done = true;
        vidZoom.removeEventListener('ended', safeFinish);
        vidZoom.removeEventListener('error', safeFinish);
        clearTimeout(fallbackTimer);
        finishZoom();
      };

      const fallbackTimer = setTimeout(safeFinish, 3600);
      vidZoom.addEventListener('ended', safeFinish, { once: true });
      vidZoom.addEventListener('error', safeFinish, { once: true });

      try {
        vidZoom.currentTime = 0;
        vidZoom.classList.add('is-playing');
        const playPromise = vidZoom.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            clearTimeout(fallbackTimer);
            setTimeout(safeFinish, 520);
          });
        }
      } catch {
        clearTimeout(fallbackTimer);
        setTimeout(safeFinish, 450);
      }
    });
  }

  const returnToOrbit = (e) => {
    if (e) e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (vidOrbit) vidOrbit.play().catch(() => {});
  };
  if (replayBtn) replayBtn.addEventListener('click', returnToOrbit);
  if (footerOrbitLink) footerOrbitLink.addEventListener('click', returnToOrbit);
  if (navHome) navHome.addEventListener('click', returnToOrbit);

  /* -------------------------------------------------------------------
     5. NAV PROGRESS BAR, ACTIVE LINKS & ORBIT FAB (rAF throttled)
     ------------------------------------------------------------------- */
  const progressBar = document.getElementById('nav-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[data-nav]'));
  const observedSections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  let tickingScroll = false;
  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, scrollTop / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${pct})`;
    }
    if (replayBtn) {
      replayBtn.classList.toggle('is-visible', scrollTop > window.innerHeight * 0.72);
    }
    tickingScroll = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!tickingScroll) {
        tickingScroll = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => {
              a.classList.toggle('is-active', a.dataset.nav === id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    observedSections.forEach((sec) => sectionObserver.observe(sec));

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  /* -------------------------------------------------------------------
     6. PROJECT ACCORDION ROWS
     ------------------------------------------------------------------- */
  const projectRows = Array.from(document.querySelectorAll('.project-row'));
  projectRows.forEach((row) => {
    const btn = row.querySelector('.project-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !row.classList.contains('is-open');
      projectRows.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.project-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        row.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* -------------------------------------------------------------------
     7. SWIPEABLE CERTIFICATE VAULT (Pointer Events + Touch-Safe Lock)
     ------------------------------------------------------------------- */
  const certStage = document.getElementById('cert-stage');
  const deckCounter = document.getElementById('deck-counter');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnDetails = document.getElementById('btn-details');

  let currentIndex = 0;

  const updateCounter = () => {
    if (!deckCounter) return;
    const shown = Math.min(currentIndex + 1, CERTIFICATES.length);
    const total = String(CERTIFICATES.length).padStart(2, '0');
    deckCounter.textContent =
      currentIndex >= CERTIFICATES.length
        ? `DONE // ${total}`
        : `${String(shown).padStart(2, '0')} / ${total}`;
  };

  const renderDeck = () => {
    if (!certStage) return;
    updateCounter();
    certStage.innerHTML = '';

    if (currentIndex >= CERTIFICATES.length) {
      const empty = document.createElement('div');
      empty.className = 'deck-empty liquid-glass';
      empty.innerHTML = `
        <span class="mono-tag accent-text">VAULT CLEARED</span>
        <p class="bento-copy">You’ve reviewed all ${CERTIFICATES.length} credentials.</p>
        <button type="button" class="cta-btn liquid-glass-red" id="reset-deck-btn">
          RESET DECK <span>↺</span>
        </button>
      `;
      certStage.appendChild(empty);
      const resetBtn = empty.querySelector('#reset-deck-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentIndex = 0;
          renderDeck();
        });
      }
      return;
    }

    const visibleSlice = CERTIFICATES.slice(currentIndex, currentIndex + 3);
    // Render bottom-to-top so index 0 is on top
    for (let i = visibleSlice.length - 1; i >= 0; i--) {
      const cert = visibleSlice[i];
      const card = document.createElement('article');
      card.className = 'cert-card';
      card.dataset.stackPos = String(i);

      const scale = 1 - i * 0.048;
      const offsetY = i * 14;
      const tilt = i === 0 ? 0 : i % 2 === 1 ? -1.8 : 1.8;
      card.style.transform = `translate3d(0, ${offsetY}px, 0) scale(${scale}) rotate(${tilt}deg)`;
      card.style.opacity = i === 0 ? '1' : String(1 - i * 0.24);
      card.style.zIndex = String(10 - i);

      const imgHtml = cert.img
        ? `<img class="cert-card-img" src="${escapeHtml(cert.img)}" alt="" loading="lazy" />`
        : '';

      card.innerHTML = `
        ${imgHtml}
        <span class="swipe-stamp swipe-stamp-keep">KEEP</span>
        <span class="swipe-stamp swipe-stamp-skip">NEXT</span>
        <div class="cert-card-top">
          <span class="tier-badge">${escapeHtml(cert.tier)}</span>
          <span class="mono-tag muted">#${escapeHtml(cert.rank)}</span>
        </div>
        <div class="cert-card-mid">
          <p class="cert-issuer mono-tag">${escapeHtml(cert.issuer)}</p>
          <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
          <p class="cert-summary">${escapeHtml(cert.summary)}</p>
        </div>
        <div class="cert-card-bottom">
          <span class="mono-tag muted">${escapeHtml(cert.date)}</span>
          <span class="mono-tag accent-text">TAP TO INSPECT ↗</span>
        </div>
      `;

      if (i === 0) {
        attachSwipeHandlers(card, cert);
      }
      certStage.appendChild(card);
    }
  };

  const flyOutCard = (card, direction) => {
    if (!card) return;
    const width = certStage ? certStage.clientWidth : 340;
    const targetX = direction * (width + 180);
    card.classList.remove('is-dragging');
    card.style.transition = 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease';
    card.style.transform = `translate3d(${targetX}px, 24px, 0) rotate(${direction * 18}deg)`;
    card.style.opacity = '0';

    setTimeout(() => {
      currentIndex += 1;
      renderDeck();
    }, 240);
  };

  const attachSwipeHandlers = (card, cert) => {
    const keepStamp = card.querySelector('.swipe-stamp-keep');
    const skipStamp = card.querySelector('.swipe-stamp-skip');
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let dragging = false;
    let lockedAxis = null; // 'x' or 'y'
    let moved = false;

    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      startX = e.clientX;
      startY = e.clientY;
      lastX = startX;
      lastTime = performance.now();
      dragging = true;
      lockedAxis = null;
      moved = false;
      card.setPointerCapture(e.pointerId);
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      }
      if (lockedAxis === 'y') return;

      if (Math.abs(dx) > 6) moved = true;
      card.classList.add('is-dragging');

      const rot = dx * 0.055;
      card.style.transform = `translate3d(${dx}px, ${dy * 0.22}px, 0) rotate(${rot}deg)`;

      const ratio = Math.min(1, Math.abs(dx) / 95);
      if (keepStamp) keepStamp.style.opacity = dx > 0 ? String(ratio) : '0';
      if (skipStamp) skipStamp.style.opacity = dx < 0 ? String(ratio) : '0';

      // Subtle lift on card behind
      const nextCard = certStage.querySelector('.cert-card[data-stack-pos="1"]');
      if (nextCard) {
        const s = 0.952 + ratio * 0.038;
        const y = 14 - ratio * 10;
        nextCard.style.transition = 'none';
        nextCard.style.transform = `translate3d(0, ${y}px, 0) scale(${s}) rotate(${(1 - ratio) * -1.8}deg)`;
        nextCard.style.opacity = String(0.76 + ratio * 0.24);
      }

      lastX = e.clientX;
      lastTime = performance.now();
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      const dt = Math.max(16, performance.now() - lastTime);
      const vx = (e.clientX - lastX) / dt;

      if (lockedAxis === 'x') {
        const threshold = Math.min(100, (certStage?.clientWidth || 340) * 0.28);
        if (Math.abs(dx) > threshold || Math.abs(vx) > 0.55) {
          flyOutCard(card, dx >= 0 ? 1 : -1);
          return;
        }
      }

      // Snap back smoothly
      card.classList.remove('is-dragging');
      card.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
      if (keepStamp) keepStamp.style.opacity = '0';
      if (skipStamp) skipStamp.style.opacity = '0';
      const nextCard = certStage.querySelector('.cert-card[data-stack-pos="1"]');
      if (nextCard) {
        nextCard.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        nextCard.style.transform = 'translate3d(0, 14px, 0) scale(0.952) rotate(-1.8deg)';
        nextCard.style.opacity = '0.76';
      }

      if (!moved && Math.abs(dx) < 8) {
        openCertModal(cert);
      }
    };

    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
  };

  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex -= 1;
        renderDeck();
      }
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      const topCard = certStage?.querySelector('.cert-card[data-stack-pos="0"]');
      if (topCard) {
        flyOutCard(topCard, 1);
      } else {
        currentIndex = 0;
        renderDeck();
      }
    });
  }

  if (btnDetails) {
    btnDetails.addEventListener('click', () => {
      const cert = CERTIFICATES[currentIndex] || CERTIFICATES[0];
      if (cert) openCertModal(cert);
    });
  }

  renderDeck();

  /* -------------------------------------------------------------------
     8. CERTIFICATE MODAL
     ------------------------------------------------------------------- */
  const modal = document.getElementById('cert-modal');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  const openCertModal = (cert) => {
    if (!modal || !modalBody) return;
    const scanHtml = cert.img
      ? `<img class="modal-img" src="${escapeHtml(cert.img)}" alt="${escapeHtml(cert.title)} certificate scan" />`
      : '';
    modalBody.innerHTML = `
      <span class="tier-badge" style="align-self:flex-start">${escapeHtml(cert.tier)}</span>
      <p class="mono-tag accent-text">${escapeHtml(cert.issuer)} · ${escapeHtml(cert.date)}</p>
      <h3 class="modal-title" id="modal-title">${escapeHtml(cert.title)}</h3>
      ${scanHtml}
      <p class="bento-copy">${escapeHtml(cert.detail)}</p>
      <p class="mono-tag muted" style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.1)">
        INDEX #${escapeHtml(cert.rank)} // SANCHIT RAUNIYAR
      </p>
    `;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  };

  const closeCertModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  if (modalClose) modalClose.addEventListener('click', closeCertModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCertModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCertModal();
  });

  /* -------------------------------------------------------------------
     9. GITHUB REPO ARCHIVE (Auto-loads ./repos.json, falls back cleanly)
     ------------------------------------------------------------------- */
  const repoGrid = document.getElementById('repo-grid');
  const repoSyncLabel = document.getElementById('repo-sync-label');
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  let allRepos = FALLBACK_REPOS;
  let activeFilter = 'all';

  const renderRepos = () => {
    if (!repoGrid) return;
    const filtered =
      activeFilter === 'all'
        ? allRepos
        : allRepos.filter((r) => (r.category || '').toLowerCase() === activeFilter);

    if (!filtered.length) {
      repoGrid.innerHTML = `<p class="mono-tag muted">NO REPOS IN THIS FILTER.</p>`;
      return;
    }

    repoGrid.innerHTML = filtered
      .map(
        (repo) => `
      <a class="repo-card" href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">
        <div class="repo-card-head">
          <span class="repo-name">${escapeHtml(repo.name)}</span>
          <span class="repo-arrow" aria-hidden="true">↗</span>
        </div>
        <p class="repo-desc">${escapeHtml(repo.description || 'Repository on GitHub under ' + (repo.owner || 'munch007') + '.')}</p>
        <div class="repo-foot">
          <span class="lang-tag"><span class="lang-dot"></span>${escapeHtml(repo.language || 'Code')}</span>
          <span>${escapeHtml(repo.updated || '2026')}</span>
        </div>
      </a>`
      )
      .join('');
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderRepos();
    });
  });

  const loadSyncedRepos = async () => {
    renderRepos();
    try {
      const res = await fetch('./repos.json', { cache: 'no-store' });
      if (!res.ok) return;
      const payload = await res.json();
      if (Array.isArray(payload.repos) && payload.repos.length > 0) {
        allRepos = payload.repos;
        if (repoSyncLabel && payload.updatedAt) {
          const d = new Date(payload.updatedAt);
          if (!Number.isNaN(d.getTime())) {
            repoSyncLabel.textContent = `SYNCED ${d.toISOString().slice(0, 10)} · GITHUB API`;
          }
        }
        renderRepos();
      }
    } catch {
      // Quietly keep FALLBACK_REPOS when repos.json is absent or offline
    }
  };

  loadSyncedRepos();
})();
