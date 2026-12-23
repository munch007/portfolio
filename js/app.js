/* Sanchit Rauniyar — Portfolio App
 * Features:
 *  - Dual-video Mars Orbit Loop -> click-to-zoom descent transition (mobile & desktop safe)
 *  - Procedural crimson Mars horizon + counter-rotating starfield canvas fallback
 *  - Auto-loaded content.json + GitHub-Action-synced repos.json with language filters
 *  - Certificate & Growth Analytics image lightbox + step-by-step contact flow
 *  - Magnetic dock + Ctrl/Cmd+K command palette + time-of-day/Mars theme phases
 */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const getJSON = u => fetch(u, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
const exists = u => fetch(u, { method: "HEAD" }).then(r => r.ok).catch(() => false);

const LC = {
  Python: "#3b82f6",
  HTML: "#e8643a",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  CSS: "#a855f7",
  Java: "#b07219",
  Other: "#8b8fb0"
};

function ago(iso) {
  const d = (Date.now() - new Date(iso)) / 864e5;
  if (d < 1) return "today";
  if (d < 2) return "yesterday";
  if (d < 30) return Math.floor(d) + "d ago";
  if (d < 365) return Math.floor(d / 30) + "mo ago";
  return Math.floor(d / 365) + "y ago";
}

let C, R;
let forcePhase = null;
let allRepos = [];
let activeLang = "All";

/* Hero media controller state */
const mediaState = {
  hasOrbitVideo: false,
  hasZoomVideo: false,
  diving: false,
  pausedByUser: false,
  diveProgress: 0, // used by procedural Mars zoom fallback
  diveRaf: 0
};

async function boot() {
  try {
    [C, R] = await Promise.all([
      getJSON("data/content.json"),
      getJSON("data/repos.json").catch(() => ({ repos: [] }))
    ]);
  } catch (e) {
    document.body.insertAdjacentHTML("afterbegin", '<p style="padding:30px;color:#fff">Could not load portfolio data. Serve this folder over HTTP or deploy to Vercel/GitHub Pages.</p>');
    return;
  }

  render();
  dock();
  palette();
  startMarsCanvas();
  await setupHeroMedia();
  setupPowerSaving();
  setupScrollUI();
  spotlight();
  reveal();
}

function render() {
  const p = C.person, L = C.links, name = p.name.split(" ");
  $("#nm1").textContent = name[0];
  $("#nm2").textContent = name.slice(1).join(" ") + ".";
  $("#status").textContent = p.status;
  $("#intro").textContent = p.intro;
  $("#loc").textContent = p.location;
  $("#headline").textContent = p.headline;
  $("#aboutBio").textContent = p.aboutBio;
  $("#liFol").textContent = `${p.linkedinFollowers} LinkedIn followers`;
  $("#aboutGh").href = L.github;
  $("#aboutLi").href = L.linkedin;
  $("#aboutLc").href = L.leetcode;
  if (p.photo) $("#avatar").src = p.photo;

  $("#mail").href = "mailto:" + p.email;
  $("#ghl").href = L.github;
  $("#lil").href = L.linkedin;
  $("#mailtxt").textContent = p.email;

  // Stats
  $("#stats").innerHTML = C.stats.map(s =>
    `<div class="stat"><b>${esc(s.big)}</b><span>${esc(s.small)}</span></div>`
  ).join("");

  // Repos
  allRepos = (R.repos || []).filter(r => !r.fork);
  const findRepo = pr => {
    let r = allRepos.find(x => x.name.toLowerCase() === (pr.repo || "").toLowerCase());
    if (!r && pr.repoMatch) r = allRepos.find(x => new RegExp(pr.repoMatch, "i").test(x.name));
    if (!r && pr.repoFallback) r = allRepos.find(x => x.name === pr.repoFallback);
    return r;
  };
  const used = new Set();

  // Featured Projects
  $("#plist").innerHTML = C.projects.map(pr => {
    const r = findRepo(pr);
    if (r) used.add(r.name);
    const gh = r ? r.html_url : `${L.github}/${pr.repoFallback || pr.repo}`;
    const demoUrl = pr.demo || (r && r.homepage ? r.homepage : "");
    return `
      <article class="card proj rv">
        <div class="proj-top">
          <div>
            <small>${esc(pr.kicker)}</small>
            <h3>${esc(pr.name)}</h3>
          </div>
          ${pr.status ? `<span class="status-pill">${esc(pr.status)}</span>` : ""}
        </div>
        <p class="prob">${esc(pr.problem)}</p>
        <ul>${pr.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
        <div class="tg">${pr.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="prow">
          ${demoUrl ? `<a class="btn w" target="_blank" rel="noopener" href="${esc(demoUrl)}">Live demo ↗</a>` : ""}
          <a class="btn" target="_blank" rel="noopener" href="${esc(gh)}">GitHub ↗</a>
          <span class="meta">${esc(pr.role)}${r ? ` · ★ ${r.stars} · updated ${ago(r.pushed_at)}` : ""}</span>
        </div>
      </article>`;
  }).join("");

  // Organic Growth & Marketing Impact
  if (C.growth) {
    const g = C.growth;
    $("#gMeta").textContent = `${g.agency} · ${g.role} · ${g.date}`;
    $("#gHeadline").textContent = g.headline;
    $("#gSummary").textContent = g.summary;
    $("#gCases").innerHTML = g.cases.map((cs, i) => `
      <article class="card g-card rv" data-growth="${i}" tabindex="0" role="button" aria-label="View analytics screenshot for ${esc(cs.channel)}">
        <div class="g-top">
          <span class="g-num">${esc(cs.metric)}</span>
          <span class="g-chan">${esc(cs.channel)}</span>
        </div>
        <div class="g-lbl">${esc(cs.label)}</div>
        <div class="g-title">${esc(cs.title)}</div>
        <div class="g-meta">${esc(cs.breakdown)}</div>
        <span class="g-cta">View analytics screenshot ↗</span>
      </article>`).join("");

    $$("[data-growth]").forEach(el => {
      const open = () => {
        const cs = g.cases[Number(el.dataset.growth)];
        openLightbox(cs.image, `${cs.channel} — ${cs.metric} views`, `${cs.label} · ${cs.breakdown}`);
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  // Hackathons & clubs
  $("#hk").innerHTML = C.hackathons.map(h =>
    `<div class="card hk rv"><small>${esc(h.date)}</small><h4>${esc(h.title)}</h4><p>${esc(h.sub)}</p></div>`
  ).join("");

  // Coding profiles + language bar (dedicated #legend container prevents duplication)
  const stars = allRepos.reduce((a, r) => a + (r.stars || 0), 0);
  $("#cp").innerHTML =
    `<div class="card cp rv"><a target="_blank" rel="noopener" href="${esc(L.github)}"><small>GitHub</small><b>${esc(p.githubUser)}</b><p>${allRepos.length} public repos · ${stars} stars ↗</p></a></div>` +
    `<div class="card cp rv"><a target="_blank" rel="noopener" href="${esc(L.leetcode)}"><small>LeetCode</small><b>${esc(p.githubUser)}</b><p>DSA &amp; problem-solving profile ↗</p></a></div>`;

  const cnt = {};
  allRepos.forEach(r => { const l = r.language || "Other"; cnt[l] = (cnt[l] || 0) + 1; });
  const ent = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
  const total = Math.max(1, allRepos.length);
  $("#langs").innerHTML = ent.map(([l, n]) =>
    `<i title="${esc(l)}: ${n}" style="width:${(n / total) * 100}%;background:${LC[l] || LC.Other}"></i>`
  ).join("");
  $("#legend").innerHTML = ent.map(([l, n]) =>
    `<span><s style="background:${LC[l] || LC.Other}"></s>${esc(l)} ${n}</span>`
  ).join("");

  // More on GitHub + language filter chips
  const moreRepos = allRepos
    .filter(r => !used.has(r.name))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

  const filterLangs = ["All", ...new Set(moreRepos.map(r => r.language || "Other"))];
  const paintRepos = () => {
    $("#rfilters").innerHTML = filterLangs.map(l =>
      `<button class="fchip${activeLang === l ? " on" : ""}" data-l="${esc(l)}" type="button">${esc(l)}</button>`
    ).join("");
    const shown = activeLang === "All"
      ? moreRepos
      : moreRepos.filter(r => (r.language || "Other") === activeLang);
    $("#rl").innerHTML = shown.map(r => `
      <div class="card rp rv in">
        <a target="_blank" rel="noopener" href="${esc(r.html_url)}">
          <h4>${esc(r.name)}</h4>
          <p>${esc(r.description || "Repository on GitHub")}</p>
          ${r.homepage ? `<span class="rp-demo">Live link attached ↗</span>` : ""}
          <div class="m"><span>${esc(r.language || "—")}</span><span>★ ${r.stars} · ${ago(r.pushed_at)}</span></div>
        </a>
      </div>`).join("");
    $$("#rfilters .fchip").forEach(btn => {
      btn.onclick = () => { activeLang = btn.dataset.l; paintRepos(); spotlight(); };
    });
  };
  paintRepos();

  $("#sync").textContent = R.generated_at
    ? "synced " + new Date(R.generated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";

  // Experience & Education
  const rowHTML = (t, idx, isEdu) => `
    <div class="card row rv">
      <h4>${esc(t.title)}</h4>
      <em>${esc(t.date)}</em>
      <div class="o">${esc(t.org)}</div>
      ${t.text ? `<p>${esc(t.text)}</p>` : ""}
      ${isEdu && t.image ? `<button class="inline-link" type="button" data-edu-img="${idx}">${esc(t.imageLabel || "View report ↗")}</button>` : ""}
    </div>`;
  $("#exp").innerHTML = C.experience.map((t, i) => rowHTML(t, i, false)).join("");
  $("#edu").innerHTML = C.education.map((t, i) => rowHTML(t, i, true)).join("");
  $$("[data-edu-img]").forEach(btn => {
    btn.onclick = () => {
      const t = C.education[Number(btn.dataset.eduImg)];
      openLightbox(t.image, t.title, t.text);
    };
  });

  // Certificates Gallery with Lightbox
  $("#cert").innerHTML = C.certs.map((c, i) => `
    <div class="card cert rv${c.hi ? " hi" : ""}${c.image ? " has-img" : ""}" ${c.image ? `data-cert="${i}" tabindex="0" role="button" aria-label="View certificate: ${esc(c.name)}"` : ""}>
      ${c.image ? `<div class="cert-thumb"><img src="${esc(c.image)}" alt="${esc(c.name)} certificate" loading="lazy" decoding="async"></div>` : ""}
      <small>${esc(c.date)}</small>
      <h4>${esc(c.name)}</h4>
      <p>${esc(c.org)}</p>
      ${c.image ? `<span class="cert-view">Preview certificate ↗</span>` : ""}
    </div>`).join("");

  $$("[data-cert]").forEach(el => {
    const open = () => {
      const c = C.certs[Number(el.dataset.cert)];
      openLightbox(c.image, c.name, `${c.org} · ${c.date}`);
    };
    el.addEventListener("click", open);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });

  // Skills
  $("#sk").innerHTML = Object.entries(C.skills).map(([k, v]) =>
    `<div><label>${esc(k)}</label><div class="tg">${v.map(x => `<span>${esc(x)}</span>`).join("")}</div></div>`
  ).join("");

  // Primary Actions
  $("#startc").onclick = contact;
  $("#enterBtn").onclick = startDescent;
  $("#replayBtn").onclick = resetOrbit;
  $("#skipDive").onclick = finishDescent;
}

/* ================= DUAL-VIDEO MARS HERO CONTROLLER ================= */
async function setupHeroMedia() {
  const rb = $("#resumeBtn");
  if (await exists(C.links.resume)) { rb.href = C.links.resume; rb.hidden = false; }

  const orbitEl = $("#orbitVideo");
  const zoomEl = $("#zoomVideo");
  const V = C.videos || { orbit: "media/mars-orbit-loop.mp4", zoom: "media/mars-zoom-in.mp4", fallbackHero: "media/hero.mp4" };

  // Detect videos cleanly (also respects legacy media/hero.mp4)
  const [hasOrbit, hasZoom, hasLegacy] = await Promise.all([
    exists(V.orbit),
    exists(V.zoom),
    exists(V.fallbackHero)
  ]);

  const orbitSrc = hasOrbit ? V.orbit : (hasLegacy ? V.fallbackHero : null);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const muteBtn = $("#muteBtn");

  if (orbitSrc) {
    mediaState.hasOrbitVideo = true;
    orbitEl.src = orbitSrc;
    orbitEl.load();
    orbitEl.addEventListener("canplay", () => {
      orbitEl.classList.add("on");
      $("#marsCanvas").style.opacity = "0";
      $("#modeTxt").textContent = hasZoom ? "Mars Orbit · Ready" : "Mars Orbit Video";
    }, { once: true });

    muteBtn.hidden = false;
    if (!reduce) {
      orbitEl.play().catch(() => {});
    } else {
      mediaState.pausedByUser = true;
      muteBtn.textContent = "▶ Play";
    }

    muteBtn.onclick = () => {
      if (orbitEl.paused) {
        mediaState.pausedByUser = false;
        orbitEl.play().catch(() => {});
        muteBtn.textContent = "⏸ Pause";
      } else {
        mediaState.pausedByUser = true;
        orbitEl.pause();
        muteBtn.textContent = "▶ Play";
      }
    };
  } else {
    $("#modeTxt").textContent = "Mars Orbit · Live";
  }

  if (hasZoom) {
    mediaState.hasZoomVideo = true;
    zoomEl.src = V.zoom;
    zoomEl.load();
    zoomEl.addEventListener("ended", finishDescent);
    zoomEl.addEventListener("error", () => {
      mediaState.hasZoomVideo = false;
      if (mediaState.diving) finishDescent();
    });
  }
}

function startDescent() {
  if (mediaState.diving) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    go("about");
    return;
  }

  mediaState.diving = true;
  const hero = $("#home");
  const orbitEl = $("#orbitVideo");
  const zoomEl = $("#zoomVideo");
  const skipBtn = $("#skipDive");
  const replayBtn = $("#replayBtn");

  hero.classList.add("diving");
  skipBtn.hidden = false;
  $("#modeTxt").textContent = "Descending…";

  if (mediaState.hasZoomVideo) {
    // 1. Instant crossfade into preloaded Mars zoom-in video
    zoomEl.currentTime = 0;
    zoomEl.classList.add("on");
    zoomEl.play().catch(() => runCanvasDiveFallback());

    // 2. Pause looping orbit video once crossfade completes to save mobile battery/GPU
    setTimeout(() => {
      if (mediaState.hasOrbitVideo && mediaState.diving) orbitEl.pause();
    }, 450);

    // Safety timeout in case a video fails to fire 'ended' on older mobile browsers
    clearTimeout(mediaState.safetyTimer);
    mediaState.safetyTimer = setTimeout(() => {
      if (mediaState.diving) finishDescent();
    }, 11000);
  } else {
    // Procedural Mars atmospheric descent fallback
    runCanvasDiveFallback();
  }
  replayBtn.hidden = false;
}

function runCanvasDiveFallback() {
  const flash = $("#diveFlash");
  const start = performance.now();
  const dur = 1150;
  function step(now) {
    if (!mediaState.diving) return;
    const t = Math.min(1, (now - start) / dur);
    mediaState.diveProgress = t * t * (3 - 2 * t); // smoothstep
    if (t > 0.62) flash.classList.add("on");
    if (t < 1) {
      mediaState.diveRaf = requestAnimationFrame(step);
    } else {
      finishDescent();
    }
  }
  mediaState.diveRaf = requestAnimationFrame(step);
}

function finishDescent() {
  clearTimeout(mediaState.safetyTimer);
  cancelAnimationFrame(mediaState.diveRaf);
  const flash = $("#diveFlash");
  const skipBtn = $("#skipDive");
  skipBtn.hidden = true;
  flash.classList.add("on");

  setTimeout(() => {
    go("about");
    setTimeout(() => {
      flash.classList.remove("on");
      mediaState.diving = false;
      mediaState.diveProgress = 0;
      $("#home").classList.remove("diving");
      $("#zoomVideo").classList.remove("on");
      $("#modeTxt").textContent = "Surface View";
      // Keep orbit ready if user scrolls back up
      const orbitEl = $("#orbitVideo");
      if (mediaState.hasOrbitVideo && !mediaState.pausedByUser) {
        orbitEl.play().catch(() => {});
      }
    }, 520);
  }, 180);
}

function resetOrbit() {
  clearTimeout(mediaState.safetyTimer);
  cancelAnimationFrame(mediaState.diveRaf);
  mediaState.diving = false;
  mediaState.diveProgress = 0;

  const zoomEl = $("#zoomVideo");
  const orbitEl = $("#orbitVideo");
  zoomEl.pause();
  zoomEl.currentTime = 0;
  zoomEl.classList.remove("on");

  $("#diveFlash").classList.remove("on");
  $("#skipDive").hidden = true;
  $("#home").classList.remove("diving");
  $("#modeTxt").textContent = mediaState.hasOrbitVideo ? "Mars Orbit Video" : "Mars Orbit · Live";

  if (mediaState.hasOrbitVideo && !mediaState.pausedByUser) {
    orbitEl.play().catch(() => {});
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupPowerSaving() {
  const orbitEl = $("#orbitVideo");
  const hero = $("#home");
  if (!("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(entries => {
    const visible = entries[0].isIntersecting;
    if (!mediaState.hasOrbitVideo || mediaState.pausedByUser || mediaState.diving) return;
    if (visible) orbitEl.play().catch(() => {});
    else orbitEl.pause();
  }, { threshold: 0.05 });
  io.observe(hero);

  document.addEventListener("visibilitychange", () => {
    if (!mediaState.hasOrbitVideo || mediaState.pausedByUser) return;
    if (document.hidden) orbitEl.pause();
    else if (hero.getBoundingClientRect().bottom > 0 && !mediaState.diving) orbitEl.play().catch(() => {});
  });
}

/* ================= PROCEDURAL RED MARS HORIZON + COUNTER-ROTATING STARS ================= */
const PH = {
  mars:    { top: "#030206", mid: "#13070a", glow: [232, 92, 46],  acc: "#e8643a", acc2: "#ffb085", label: "◉ mars orbit", st: 1.0 },
  sunrise: { top: "#1f1024", mid: "#5c261c", glow: [255, 150, 96], acc: "#ff9a6b", acc2: "#ffd1a8", label: "☀ sunrise",   st: 0.5 },
  day:     { top: "#091b33", mid: "#28507d", glow: [130, 185, 255],acc: "#7dbaff", acc2: "#b8dcff", label: "☼ day",       st: 0.18 },
  sunset:  { top: "#180814", mid: "#632018", glow: [255, 92, 54],  acc: "#ff6d45", acc2: "#ffab85", label: "☁ sunset",    st: 0.6 },
  night:   { top: "#020206", mid: "#0a0c20", glow: [125, 145, 255],acc: "#8ca4ff", acc2: "#c2d0ff", label: "☾ night",     st: 1.0 }
};

function curPhaseKey() {
  if (forcePhase) return forcePhase;
  return "mars";
}

function startMarsCanvas() {
  const cv = $("#marsCanvas"), cx = cv.getContext("2d");
  let W = 0, H = 0, stars = [], craters = [], mx = 0, my = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const rect = cv.getBoundingClientRect();
    W = Math.max(300, rect.width);
    H = Math.max(400, rect.height);
    cv.width = W * dpr;
    cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: Math.min(240, Math.round((W * H) / 4800)) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.85,
      r: Math.random() * 1.45 + 0.25,
      sp: Math.random() * 0.22 + 0.08, // drifts LEFT (opposite Mars surface moving RIGHT)
      ph: Math.random() * Math.PI * 2
    }));

    craters = Array.from({ length: 28 }, (_, i) => ({
      a: (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.14,
      depth: Math.random() * 0.42 + 0.12,
      rx: Math.random() * 0.095 + 0.028,
      ry: Math.random() * 0.028 + 0.008,
      shade: Math.random() * 0.45 + 0.22
    }));
  };

  resize();
  addEventListener("resize", resize);
  addEventListener("mousemove", e => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = performance.now();

  function draw(now) {
    const dt = Math.min(50, now - last) / 1000;
    last = now;

    const P = PH[curPhaseKey()];
    const dive = mediaState.diveProgress || 0;

    // 1. Deep space gradient
    const skyG = cx.createLinearGradient(0, 0, 0, H);
    skyG.addColorStop(0, P.top);
    skyG.addColorStop(0.68, P.mid);
    skyG.addColorStop(1, "#080304");
    cx.fillStyle = skyG;
    cx.fillRect(0, 0, W, H);

    // 2. Counter-rotating starfield (slowly drifts LEFT while planet rotates RIGHT)
    for (const s of stars) {
      if (!reduce) {
        s.x -= s.sp * (1 + dive * 6) * (dt * 60);
        if (s.x < -10) s.x = W + 10;
      }
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(now / 1300 + s.ph));
      const alpha = tw * P.st * (1 - dive * 0.65);
      cx.fillStyle = `rgba(255,244,236,${alpha.toFixed(3)})`;
      cx.beginPath();
      cx.arc(s.x - mx * 14 * s.sp, s.y - my * 8 * s.sp, s.r * (1 + dive * 0.8), 0, Math.PI * 2);
      cx.fill();
    }

    // 3. Curved red Mars planet limb sitting at the bottom of the frame
    const baseR = Math.max(W * 0.92, H * 1.15);
    const R = baseR * (1 + dive * 1.9);
    const cxP = W * 0.5 + mx * 16;
    const cyP = H * 0.78 + baseR * 0.94 - dive * H * 0.72 + my * 10;

    // Outer dusty Martian atmospheric halo (crimson-rust Rayleigh glow)
    const atmo = cx.createRadialGradient(cxP, cyP, R * 0.96, cxP, cyP, R * 1.13);
    atmo.addColorStop(0, `rgba(${P.glow}, 0.52)`);
    atmo.addColorStop(0.32, `rgba(${P.glow}, 0.22)`);
    atmo.addColorStop(0.7, `rgba(${P.glow}, 0.05)`);
    atmo.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = atmo;
    cx.beginPath();
    cx.arc(cxP, cyP, R * 1.13, 0, Math.PI * 2);
    cx.fill();

    // Planet body (deep crimson-rust red matching user reference)
    cx.save();
    cx.beginPath();
    cx.arc(cxP, cyP, R, 0, Math.PI * 2);
    cx.clip();

    const pG = cx.createRadialGradient(cxP - R * 0.08, cyP - R * 0.96, R * 0.05, cxP, cyP, R * 1.05);
    pG.addColorStop(0, "#e36034");
    pG.addColorStop(0.16, "#b73519");
    pG.addColorStop(0.42, "#751c0e");
    pG.addColorStop(0.75, "#320b07");
    pG.addColorStop(1, "#0d0303");
    cx.fillStyle = pG;
    cx.fillRect(0, 0, W, H);

    // Subtle sunlit ridge bands rotating RIGHT (opposite the star drift!)
    const rot = (now / 42000) * Math.PI * 2;
    for (const c of craters) {
      const ang = (c.a + rot) % (Math.PI * 2);
      const vis = Math.sin(ang);
      if (vis < -0.15) continue; // far side
      const px = cxP + Math.cos(ang) * R * 0.72;
      const py = cyP - R + c.depth * R * 0.34;
      const rw = c.rx * R * (0.45 + 0.55 * vis);
      const rh = c.ry * R;
      cx.save();
      cx.translate(px, py);
      cx.fillStyle = `rgba(38, 7, 4, ${(c.shade * Math.min(1, vis + 0.25)).toFixed(3)})`;
      cx.beginPath();
      cx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
      cx.fill();
      cx.strokeStyle = `rgba(255, 148, 96, ${(0.22 * Math.min(1, vis + 0.2)).toFixed(3)})`;
      cx.lineWidth = Math.max(1, rw * 0.045);
      cx.beginPath();
      cx.ellipse(0, -rh * 0.14, rw * 0.96, rh * 0.85, 0, Math.PI * 1.05, Math.PI * 1.95);
      cx.stroke();
      cx.restore();
    }

    // Crisp sunlit horizon rim line
    cx.strokeStyle = "rgba(255, 178, 128, 0.55)";
    cx.lineWidth = 2.4;
    cx.beginPath();
    cx.arc(cxP, cyP, R - 1, Math.PI * 1.18, Math.PI * 1.82);
    cx.stroke();
    cx.restore();

    if (!reduce) requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
  window.__redrawMars = () => { if (reduce) draw(performance.now()); };
}

/* ================= SCROLL, CLOCK & UI SYNC ================= */
function setupScrollUI() {
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    $("#prog").style.width = h > 0 ? Math.min(100, (scrollY / h) * 100) + "%" : "0%";
    updateActiveDock();
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  setInterval(() => C && updateClockAndPhase(), 1000);
  updateClockAndPhase();
}

function updateClockAndPhase() {
  const k = curPhaseKey(), P = PH[k];
  document.documentElement.style.setProperty("--acc", P.acc);
  document.documentElement.style.setProperty("--acc2", P.acc2);
  $("#phase").textContent = P.label + (forcePhase ? " (manual)" : "");
  $("#clock").textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" });
}

function updateActiveDock() {
  const ids = ["home", "projects", "growth", "hackathons", "coding", "journey", "contact"];
  let cur = "home";
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < innerHeight * 0.42) cur = id;
  }
  $$("#dock a[data-s]").forEach(a => a.classList.toggle("cur", a.dataset.s === cur));
}

function spotlight() {
  $$(".card").forEach(c => {
    if (c.dataset.spot) return;
    c.dataset.spot = "1";
    c.addEventListener("mousemove", e => {
      const b = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - b.left + "px");
      c.style.setProperty("--my", e.clientY - b.top + "px");
    }, { passive: true });
  });
}

function reveal() {
  if (!("IntersectionObserver" in window)) {
    $$(".rv").forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.08 });
  $$(".rv").forEach(el => io.observe(el));
}

/* ================= MODAL / LIGHTBOX / CONTACT ================= */
const md = $("#md"), sheet = $("#sheet");
function openModal(html, wide = false) {
  sheet.classList.toggle("wide", wide);
  sheet.innerHTML = `<button class="x" type="button" aria-label="Close">✕</button>` + html;
  md.classList.add("on");
  md.setAttribute("aria-hidden", "false");
  sheet.querySelector(".x").onclick = closeModal;
}
function closeModal() {
  md.classList.remove("on");
  md.setAttribute("aria-hidden", "true");
}
md.addEventListener("click", e => { if (e.target === md) closeModal(); });

function openLightbox(src, title, subtitle) {
  openModal(`
    <img class="lb-img" src="${esc(src)}" alt="${esc(title)}">
    <div class="lb-cap">
      <h4>${esc(title)}</h4>
      <p>${esc(subtitle)}</p>
    </div>
  `, true);
}

function contact() {
  let step = 0, name = "", msg = "";
  const email = C.person.email, first = C.person.name.split(" ")[0];
  const bars = n => `<div class="stp"><i class="${n >= 0 ? "on" : ""}"></i><i class="${n >= 1 ? "on" : ""}"></i></div>`;

  function show() {
    if (step === 0) {
      openModal(`${bars(0)}<div class="q">What's your name?</div><div class="qs">So I know who I'm speaking with.</div><input id="cf" placeholder="Your name" autocomplete="off"><button class="btn w" id="nx" type="button">Next →</button>`);
    } else if (step === 1) {
      openModal(`${bars(1)}<div class="q">Hi ${esc(name)}, what's on your mind?</div><div class="qs">Internship, collaboration, growth, or project idea…</div><textarea id="cf" rows="3" placeholder="Type your message"></textarea><button class="btn w" id="nx" type="button">Prepare note</button>`);
    } else {
      const m = `Hi ${first}, I'm ${name}. ${msg}`;
      openModal(`
        <div class="ok">✓</div>
        <div class="q">Ready to send.</div>
        <div class="qs">Copy this note or open it straight in your mail app.</div>
        <div class="msg">${esc(m)}</div>
        <button class="btn w" id="copyMsg" type="button">Copy message</button>
        <a class="btn" href="mailto:${esc(email)}?subject=${encodeURIComponent("Hello from your portfolio")}&body=${encodeURIComponent(m)}">Open email (${esc(email)})</a>
      `);
      $("#copyMsg").onclick = async () => {
        try { await navigator.clipboard.writeText(m); $("#copyMsg").textContent = "Copied ✓"; }
        catch { $("#copyMsg").textContent = "Select & copy the text above"; }
      };
      return;
    }

    const f = $("#cf");
    setTimeout(() => f.focus(), 60);
    const next = () => {
      const v = f.value.trim();
      if (!v) { f.style.borderColor = "#ff6b6b"; return; }
      if (step === 0) name = v; else msg = v;
      step++;
      show();
    };
    $("#nx").onclick = next;
    f.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); next(); } });
  }
  show();
}

/* ================= DOCK & COMMAND PALETTE ================= */
const IC = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  projects: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
  growth: '<path d="M4 19V5M4 19h16M8 15l4-5 4 3 4-6"/>',
  hackathons: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
  coding: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  journey: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
};

const NAV = [
  ["Home", "home"],
  ["Projects", "projects"],
  ["Growth", "growth"],
  ["Hackathons", "hackathons"],
  ["Coding", "coding"],
  ["Journey", "journey"],
  ["Contact", "contact"]
];

function dock() {
  const d = $("#dock");
  d.innerHTML = NAV.map(n =>
    `<a href="#${n[1]}" data-s="${n[1]}" aria-label="${n[0]}"><em>${n[0]}</em><svg viewBox="0 0 24 24">${IC[n[1]]}</svg></a>`
  ).join("") + `<a id="dp" role="button" tabindex="0" aria-label="Search commands"><em>Search · Ctrl K</em><svg viewBox="0 0 24 24">${IC.search}</svg></a>`;

  const mag = x => $$("#dock a").forEach(a => {
    const b = a.getBoundingClientRect();
    const sc = x == null ? 1 : (1 + Math.max(0, 1 - Math.abs(x - (b.left + b.width / 2)) / 110) * 0.48).toFixed(2);
    a.style.setProperty("--sc", sc);
  });
  d.addEventListener("mousemove", e => mag(e.clientX));
  d.addEventListener("mouseleave", () => mag(null));
  $("#dp").onclick = () => pal(1);
}

let sel = 0, cur = [], CMDS = [];
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function pal(on) {
  $("#pal").classList.toggle("on", !!on);
  $("#pal").setAttribute("aria-hidden", String(!on));
  if (on) { $("#pi").value = ""; filt(); setTimeout(() => $("#pi").focus(), 30); }
}

function filt() {
  const q = $("#pi").value.toLowerCase();
  cur = CMDS.filter(c => c.t.toLowerCase().includes(q));
  sel = 0;
  paint();
}

function paint() {
  $("#pl").innerHTML = cur.map((c, i) =>
    `<div class="${i === sel ? "sel" : ""}" data-i="${i}">${esc(c.t)}<small>${esc(c.k)}</small></div>`
  ).join("");
}

function palette() {
  const L = C.links;
  CMDS = [
    { t: "Dive to Surface (Mars zoom transition)", k: "action", f: startDescent },
    { t: "Replay Mars Orbit", k: "action", f: resetOrbit },
    ...NAV.map(n => ({ t: "Go to " + n[0], k: "section", f: () => go(n[1]) })),
    ...C.projects.map(p => ({ t: "Project: " + p.name, k: "project", f: () => go("projects") })),
    ...C.projects.filter(p => p.demo).map(p => ({ t: "Open live demo: " + p.name, k: "demo", f: () => window.open(p.demo, "_blank") })),
    { t: "Start a conversation", k: "action", f: contact },
    { t: "Copy email address", k: "action", f: () => navigator.clipboard?.writeText(C.person.email).catch(() => {}) },
    { t: "Open GitHub", k: "link", f: () => window.open(L.github, "_blank") },
    { t: "Open LinkedIn", k: "link", f: () => window.open(L.linkedin, "_blank") },
    { t: "Open LeetCode", k: "link", f: () => window.open(L.leetcode, "_blank") },
    ...Object.keys(PH).map(k => ({ t: "Theme: " + k, k: "sky", f: () => { forcePhase = k; updateClockAndPhase(); window.__redrawMars?.(); } })),
    { t: "Theme: Mars default", k: "sky", f: () => { forcePhase = null; updateClockAndPhase(); window.__redrawMars?.(); } }
  ];

  $("#pi").addEventListener("input", filt);
  $("#pl").addEventListener("click", e => {
    const d = e.target.closest("[data-i]");
    if (d) { const c = cur[Number(d.dataset.i)]; pal(0); c.f(); }
  });
  $("#pal").addEventListener("click", e => { if (e.target.id === "pal") pal(0); });

  addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      pal(!$("#pal").classList.contains("on"));
      return;
    }
    if (e.key === "Escape") { pal(0); closeModal(); return; }
    if (!$("#pal").classList.contains("on")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(cur.length - 1, sel + 1); paint(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
    else if (e.key === "Enter" && cur[sel]) { const c = cur[sel]; pal(0); c.f(); }
  });
}

boot();
