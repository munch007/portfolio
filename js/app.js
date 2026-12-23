/* Sanchit Rauniyar — Portfolio (v3, performance-first + swipe cert deck) */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const getJSON = u => fetch(u, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
const exists = u => fetch(u, { method: "HEAD" }).then(r => r.ok).catch(() => false);

const isFinePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  if (!iso) return "";
  const d = (Date.now() - new Date(iso)) / 864e5;
  if (d < 1) return "today";
  if (d < 2) return "yesterday";
  if (d < 30) return Math.floor(d) + "d ago";
  if (d < 365) return Math.floor(d / 30) + "mo ago";
  return Math.floor(d / 365) + "y ago";
}

let C, R;
let allRepos = [];
let activeLang = "All";
let certOrder = []; // indices into C.certs; index 0 is top card

const media = {
  hasOrbit: false,
  hasZoom: false,
  zoomLoaded: false,
  diving: false,
  pausedByUser: false,
  canvasRunning: false,
  canvasRaf: 0,
  safetyTimer: 0
};

async function boot() {
  try {
    [C, R] = await Promise.all([
      getJSON("data/content.json"),
      getJSON("data/repos.json").catch(() => ({ repos: [] }))
    ]);
  } catch (e) {
    console.error("Failed loading data:", e);
    return;
  }

  render();
  dock();
  palette();
  setupScrollUI();
  setupHeroMedia();
  setupPowerSaving();
  if (isFinePointer) spotlight();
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
  $("#repoAll").href = `${L.github}?tab=repositories`;

  // Stats
  $("#stats").innerHTML = C.stats.map(s =>
    `<div class="stat"><b>${esc(s.big)}</b><span>${esc(s.small)}</span></div>`
  ).join("");

  // Normalized repos
  allRepos = (R.repos || []).filter(r => !r.fork);
  const findRepo = pr => {
    let r = allRepos.find(x => x.name.toLowerCase() === (pr.repo || "").toLowerCase());
    if (!r && pr.repoMatch) r = allRepos.find(x => new RegExp(pr.repoMatch, "i").test(x.name));
    if (!r && pr.repoFallback) r = allRepos.find(x => x.name === pr.repoFallback);
    return r;
  };

  // 01 Featured Projects
  $("#plist").innerHTML = C.projects.map(pr => {
    const r = findRepo(pr);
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
          ${demoUrl ? `<a class="btn w" target="_blank" rel="noopener" href="${esc(demoUrl)}">Live ↗</a>` : ""}
          <a class="btn" target="_blank" rel="noopener" href="${esc(gh)}">Source ↗</a>
          <span class="meta">${esc(pr.role)}${r ? ` · ★ ${r.stars} · ${ago(r.pushed_at)}` : ""}</span>
        </div>
      </article>`;
  }).join("");

  // 02 Organic Growth
  if (C.growth) {
    const g = C.growth;
    $("#gMeta").textContent = `${g.agency} · ${g.role} · ${g.date}`;
    $("#gHeadline").textContent = g.headline;
    $("#gSummary").textContent = g.summary;
    $("#gCases").innerHTML = g.cases.map((cs, i) => `
      <article class="card g-card rv" data-growth="${i}" tabindex="0" role="button" aria-label="View analytics for ${esc(cs.channel)}">
        <div class="g-top">
          <span class="g-num">${esc(cs.metric)}</span>
          <span class="g-chan">${esc(cs.channel)}</span>
        </div>
        <div class="g-lbl">${esc(cs.label)}</div>
        <div class="g-title">${esc(cs.title)}</div>
        <div class="g-meta">${esc(cs.breakdown)}</div>
        <span class="g-cta">Analytics screenshot ↗</span>
      </article>`).join("");

    $$("[data-growth]").forEach(el => {
      const open = () => {
        const cs = g.cases[Number(el.dataset.growth)];
        openLightbox(cs.image, `${cs.channel} · ${cs.metric} views`, `${cs.label} — ${cs.breakdown}`);
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  // 03 Hackathons (no longer duplicated with Experience clubs)
  $("#hk").innerHTML = C.hackathons.map(h =>
    `<div class="card hk rv"><small>${esc(h.date)}</small><h4>${esc(h.title)}</h4><p>${esc(h.sub)}</p></div>`
  ).join("");

  // 04 Profiles & Languages
  const stars = allRepos.reduce((a, r) => a + (r.stars || 0), 0);
  $("#cp").innerHTML =
    `<div class="card cp rv"><a target="_blank" rel="noopener" href="${esc(L.github)}"><small>GitHub</small><b>${esc(p.githubUser)}</b><p>${allRepos.length} public repos · ${stars} stars ↗</p></a></div>` +
    `<div class="card cp rv"><a target="_blank" rel="noopener" href="${esc(L.leetcode)}"><small>LeetCode</small><b>${esc(p.githubUser)}</b><p>Problem solving profile ↗</p></a></div>`;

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

  // 05 ALL GitHub Repositories with direct GitHub + Live links & polished descriptions
  const ov = C.repoOverrides || {};
  const sortedRepos = [...allRepos].sort((a, b) => {
    const af = ov[a.name]?.featured ? 1 : 0;
    const bf = ov[b.name]?.featured ? 1 : 0;
    if (af !== bf) return bf - af;
    return new Date(b.pushed_at) - new Date(a.pushed_at);
  });

  const filterLangs = ["All", ...new Set(sortedRepos.map(r => r.language || "Other"))];
  const paintRepos = () => {
    $("#rfilters").innerHTML = filterLangs.map(l =>
      `<button class="fchip${activeLang === l ? " on" : ""}" data-l="${esc(l)}" type="button">${esc(l)}</button>`
    ).join("");
    const shown = activeLang === "All"
      ? sortedRepos
      : sortedRepos.filter(r => (r.language || "Other") === activeLang);

    $("#rl").innerHTML = shown.map(r => {
      const meta = ov[r.name] || {};
      const desc = meta.description || r.description || "Source repository on GitHub.";
      const demo = meta.demo || r.homepage || "";
      const repoUrl = r.html_url || `${L.github}/${r.name}`;
      return `
        <article class="card rp rv in">
          <div class="rp-head">
            <h4>${esc(meta.label || r.name)}</h4>
            ${meta.featured ? `<span class="rp-tag">featured</span>` : ""}
          </div>
          <span class="rp-slug">${esc(p.githubUser)}/${esc(r.name)}</span>
          <p>${esc(desc)}</p>
          <div class="rp-foot">
            <div class="m"><span>${esc(r.language || "Misc")}</span><span>★ ${r.stars} · ${ago(r.pushed_at)}</span></div>
            <div class="rp-links">
              <a class="rbtn" target="_blank" rel="noopener" href="${esc(repoUrl)}">GitHub ↗</a>
              ${demo ? `<a class="rbtn live" target="_blank" rel="noopener" href="${esc(demo)}">Live ↗</a>` : ""}
            </div>
          </div>
        </article>`;
    }).join("");

    $$("#rfilters .fchip").forEach(btn => {
      btn.onclick = () => { activeLang = btn.dataset.l; paintRepos(); if (isFinePointer) spotlight(); };
    });
  };
  paintRepos();

  $("#sync").textContent = R.generated_at
    ? "synced " + new Date(R.generated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";

  // 06 Experience & Education
  const rowHTML = (t, idx, isEdu) => `
    <div class="card row rv">
      <h4>${esc(t.title)}</h4>
      <em>${esc(t.date)}</em>
      <div class="o">${esc(t.org)}</div>
      ${t.text ? `<p>${esc(t.text)}</p>` : ""}
      ${isEdu && t.image ? `<button class="inline-link" type="button" data-edu-img="${idx}">${esc(t.imageLabel || "Report ↗")}</button>` : ""}
    </div>`;
  $("#exp").innerHTML = C.experience.map((t, i) => rowHTML(t, i, false)).join("");
  $("#edu").innerHTML = C.education.map((t, i) => rowHTML(t, i, true)).join("");
  $$("[data-edu-img]").forEach(btn => {
    btn.onclick = () => {
      const t = C.education[Number(btn.dataset.eduImg)];
      openLightbox(t.image, t.title, t.text);
    };
  });

  // 07 Swipeable Certificate Deck (sorted by importance: rank 1 -> N)
  initCertDeck();

  // 08 Skills
  $("#sk").innerHTML = Object.entries(C.skills).map(([k, v]) =>
    `<div><label>${esc(k)}</label><div class="tg">${v.map(x => `<span>${esc(x)}</span>`).join("")}</div></div>`
  ).join("");

  // Primary Actions
  $("#startc").onclick = contact;
  $("#enterBtn").onclick = startDescent;
  $("#replayBtn").onclick = resetOrbit;
  $("#skipDive").onclick = finishDescent;
}

/* ================= SWIPEABLE CERTIFICATE DECK ================= */
function initCertDeck() {
  const stage = $("#certDeck");
  const dotsWrap = $("#certDots");
  const prevBtn = $("#certPrev");
  const nextBtn = $("#certNext");
  const countEl = $("#certCount");

  // Sort strictly by importance rank
  const sorted = [...C.certs].sort((a, b) => (a.rank || 99) - (b.rank || 99));
  certOrder = sorted.map((_, i) => i);

  stage.innerHTML = sorted.map((c, idx) => `
    <article class="ccard${c.hi ? " hi" : ""}" data-idx="${idx}" data-pos="rest">
      <div class="ccard-top">
        <span class="ccard-rank">#${esc(c.rank || idx + 1)}</span>
        <span class="ccard-tier">${esc(c.tier || "Credential")}</span>
      </div>
      <div class="ccard-media" data-zoom="${idx}">
        ${c.image
          ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="${idx < 2 ? "eager" : "lazy"}" decoding="async">`
          : `<div class="ccard-badge"><b>${esc(c.badgeCode || "VERIFIED")}</b><span>${esc(c.tier || "Certificate")}</span></div>`
        }
      </div>
      <div class="ccard-info">
        <span class="ccard-date">${esc(c.date)}</span>
        <h4>${esc(c.name)}</h4>
        <div class="ccard-org">${esc(c.org)}</div>
        ${c.note ? `<p class="ccard-note">${esc(c.note)}</p>` : ""}
      </div>
      <span class="ccard-swipe-tag" aria-hidden="true">NEXT</span>
    </article>`).join("");

  dotsWrap.innerHTML = sorted.map((c, i) =>
    `<button type="button" data-dot="${i}" aria-label="Show certificate #${i + 1}: ${esc(c.name)}"></button>`
  ).join("");

  const cards = $$(".ccard");
  const dots = $$("#certDots button");

  const pad2 = n => String(n).padStart(2, "0");

  function layoutDeck() {
    cards.forEach(el => {
      const idx = Number(el.dataset.idx);
      const pos = certOrder.indexOf(idx);
      el.style.transform = "";
      el.style.opacity = "";
      el.classList.remove("dragging");
      const tag = el.querySelector(".ccard-swipe-tag");
      if (tag) tag.style.opacity = "0";
      el.dataset.pos = pos === 0 ? "0" : pos === 1 ? "1" : pos === 2 ? "2" : "rest";
    });
    const topIdx = certOrder[0];
    countEl.textContent = `${pad2(topIdx + 1)} / ${pad2(sorted.length)} · #${topIdx + 1}`;
    dots.forEach((d, i) => d.classList.toggle("on", i === topIdx));
  }

  let animating = false;
  function cycleNext(dir = -1) {
    if (animating || certOrder.length < 2) return;
    animating = true;
    const topIdx = certOrder[0];
    const topEl = cards.find(el => Number(el.dataset.idx) === topIdx);
    const outX = dir * Math.max(window.innerWidth * 0.65, 360);
    topEl.classList.remove("dragging");
    topEl.style.transition = "transform 0.28s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.28s ease";
    topEl.style.transform = `translate3d(${outX}px, 16px, 0) rotate(${dir * 16}deg)`;
    topEl.style.opacity = "0";

    setTimeout(() => {
      // Send swiped certificate cleanly to the back of the queue
      certOrder.push(certOrder.shift());
      topEl.style.transition = "none";
      layoutDeck();
      requestAnimationFrame(() => { topEl.style.transition = ""; animating = false; });
    }, 240);
  }

  function cyclePrev() {
    if (animating || certOrder.length < 2) return;
    certOrder.unshift(certOrder.pop());
    layoutDeck();
  }

  function jumpTo(targetIdx) {
    if (animating || certOrder[0] === targetIdx) return;
    const pos = certOrder.indexOf(targetIdx);
    if (pos > 0) certOrder = [...certOrder.slice(pos), ...certOrder.slice(0, pos)];
    layoutDeck();
  }

  // Pointer drag physics (works smoothly on both touch phone & desktop mouse)
  let pid = null, sx = 0, sy = 0, dx = 0, dy = 0, locked = false, moved = false, startTs = 0;

  stage.addEventListener("pointerdown", e => {
    if (animating || e.button > 0) return;
    const topEl = e.target.closest('.ccard[data-pos="0"]');
    if (!topEl) return;
    pid = e.pointerId;
    sx = e.clientX;
    sy = e.clientY;
    dx = 0; dy = 0;
    locked = false;
    moved = false;
    startTs = performance.now();
  });

  stage.addEventListener("pointermove", e => {
    if (e.pointerId !== pid) return;
    const cdx = e.clientX - sx;
    const cdy = e.clientY - sy;
    if (!locked) {
      if (Math.hypot(cdx, cdy) < 8) return;
      if (Math.abs(cdx) > Math.abs(cdy)) {
        locked = true;
        stage.setPointerCapture(pid);
      } else {
        // Vertical scroll intent: release drag immediately so page scrolls naturally
        pid = null;
        return;
      }
    }
    moved = true;
    dx = cdx;
    dy = cdy;
    const topEl = cards.find(el => Number(el.dataset.idx) === certOrder[0]);
    const nextEl = cards.find(el => Number(el.dataset.idx) === certOrder[1]);
    topEl.classList.add("dragging");
    topEl.style.transform = `translate3d(${dx}px, ${dy * 0.08}px, 0) rotate(${dx * 0.045}deg)`;

    const progress = Math.min(1, Math.abs(dx) / 140);
    const tag = topEl.querySelector(".ccard-swipe-tag");
    if (tag) {
      tag.textContent = dx >= 0 ? "BACK ↻" : "NEXT →";
      tag.style.opacity = String(Math.min(1, progress * 1.4));
    }
    if (nextEl) {
      const sc = 0.955 + 0.045 * progress;
      const ty = 14 - 14 * progress;
      nextEl.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      nextEl.style.opacity = String((0.78 + 0.22 * progress).toFixed(2));
    }
  });

  const endDrag = e => {
    if (e.pointerId !== pid) return;
    const topEl = cards.find(el => Number(el.dataset.idx) === certOrder[0]);
    const dt = Math.max(1, performance.now() - startTs);
    const velocity = Math.abs(dx) / dt; // px/ms
    const didSwipe = moved && (Math.abs(dx) > 78 || (Math.abs(dx) > 36 && velocity > 0.45));
    const wasTap = !moved;
    pid = null;

    if (didSwipe) {
      cycleNext(dx >= 0 ? 1 : -1);
    } else if (wasTap) {
      const mediaBox = e.target.closest("[data-zoom]");
      if (mediaBox) {
        const c = sorted[Number(mediaBox.dataset.zoom)];
        if (c.image) openLightbox(c.image, c.name, `${c.org} · ${c.date}`);
      }
    } else if (topEl) {
      layoutDeck();
    }
  };

  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  prevBtn.onclick = cyclePrev;
  nextBtn.onclick = () => cycleNext(-1);
  dots.forEach(d => d.onclick = () => jumpTo(Number(d.dataset.dot)));
  stage.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); cycleNext(-1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); cyclePrev(); }
  });

  layoutDeck();
}

/* ================= DUAL-VIDEO MARS HERO (Zero runaway canvas) ================= */
async function setupHeroMedia() {
  const rb = $("#resumeBtn");
  exists(C.links.resume).then(ok => { if (ok) { rb.href = C.links.resume; rb.hidden = false; } });

  const orbitEl = $("#orbitVideo");
  const zoomEl = $("#zoomVideo");
  const V = C.videos || { orbit: "media/mars-orbit-loop.mp4", zoom: "media/mars-zoom-in.mp4", fallbackHero: "media/hero.mp4" };

  // Start lightweight canvas fallback ONLY if video isn't ready after 1.6s or missing
  let fallbackTimer = setTimeout(() => {
    if (!media.hasOrbit) startMarsCanvas();
  }, 1600);

  const [hasOrbit, hasZoom, hasLegacy] = await Promise.all([
    exists(V.orbit),
    exists(V.zoom),
    exists(V.fallbackHero)
  ]);

  const orbitSrc = hasOrbit ? V.orbit : (hasLegacy ? V.fallbackHero : null);
  const muteBtn = $("#muteBtn");

  if (orbitSrc) {
    orbitEl.src = orbitSrc;
    orbitEl.addEventListener("canplay", () => {
      clearTimeout(fallbackTimer);
      media.hasOrbit = true;
      orbitEl.classList.add("on");
      stopMarsCanvas();
      muteBtn.hidden = false;

      if (!reduceMotion) orbitEl.play().catch(() => {});
      else { media.pausedByUser = true; muteBtn.textContent = "Play"; }

      // Defer loading zoom video until orbit is already smooth and ready
      if (hasZoom && !media.zoomLoaded) {
        setTimeout(() => loadZoomVideo(V.zoom), 900);
      }
    }, { once: true });

    orbitEl.addEventListener("error", () => {
      clearTimeout(fallbackTimer);
      if (!media.hasOrbit) startMarsCanvas();
    }, { once: true });

    muteBtn.onclick = () => {
      const target = media.diving && media.hasZoom ? zoomEl : orbitEl;
      if (target.paused) {
        media.pausedByUser = false;
        target.play().catch(() => {});
        muteBtn.textContent = "Pause";
      } else {
        media.pausedByUser = true;
        target.pause();
        muteBtn.textContent = "Play";
      }
    };
  } else {
    clearTimeout(fallbackTimer);
    startMarsCanvas();
  }

  if (hasZoom) media.hasZoom = true;
}

function loadZoomVideo(src) {
  if (media.zoomLoaded) return;
  media.zoomLoaded = true;
  const zoomEl = $("#zoomVideo");
  zoomEl.preload = "auto";
  zoomEl.src = src;

  // Trigger descent completion cleanly right as canyon arrives — avoids 5s dead trailing freeze
  zoomEl.addEventListener("timeupdate", () => {
    if (!media.diving || !zoomEl.duration || !isFinite(zoomEl.duration)) return;
    const cutAt = Math.min(zoomEl.duration * 0.62, 5.6);
    if (zoomEl.currentTime >= cutAt) finishDescent();
  });
  zoomEl.addEventListener("ended", () => { if (media.diving) finishDescent(); });
  zoomEl.addEventListener("error", () => {
    media.hasZoom = false;
    if (media.diving) finishDescent();
  });
}

function startDescent() {
  if (media.diving) return;
  if (reduceMotion) { go("about"); return; }

  const hero = $("#home");
  const orbitEl = $("#orbitVideo");
  const zoomEl = $("#zoomVideo");
  const skipBtn = $("#skipDive");
  const replayBtn = $("#replayBtn");

  media.diving = true;
  document.body.classList.add("is-diving");
  hero.classList.add("diving");
  skipBtn.hidden = false;
  replayBtn.hidden = false;
  $("#modeTxt").textContent = "descending";

  const V = C.videos || { zoom: "media/mars-zoom-in.mp4" };
  if (media.hasZoom) {
    if (!media.zoomLoaded) loadZoomVideo(V.zoom);
    zoomEl.currentTime = 0;
    zoomEl.classList.add("on");
    zoomEl.play().catch(() => finishDescent());

    setTimeout(() => {
      if (media.hasOrbit && media.diving) orbitEl.pause();
    }, 650);

    clearTimeout(media.safetyTimer);
    media.safetyTimer = setTimeout(() => {
      if (media.diving) finishDescent();
    }, 7500);
  } else {
    setTimeout(finishDescent, 520);
  }
}

function finishDescent() {
  clearTimeout(media.safetyTimer);
  const flash = $("#diveFlash");
  $("#skipDive").hidden = true;

  // Fade to solid obsidian veil, jump cleanly to #about (no ghost text over canyon!)
  flash.classList.add("on");
  setTimeout(() => {
    const about = document.getElementById("about");
    if (about) {
      const top = about.getBoundingClientRect().top + scrollY - 8;
      window.scrollTo({ top, behavior: "instant" });
    }
    const zoomEl = $("#zoomVideo");
    zoomEl.pause();
    zoomEl.classList.remove("on");
    document.body.classList.remove("is-diving");
    media.diving = false;
    $("#modeTxt").textContent = "surface";

    requestAnimationFrame(() => {
      setTimeout(() => flash.classList.remove("on"), 120);
    });
  }, 380);
}

function resetOrbit() {
  clearTimeout(media.safetyTimer);
  media.diving = false;
  document.body.classList.remove("is-diving");

  const zoomEl = $("#zoomVideo");
  const orbitEl = $("#orbitVideo");
  zoomEl.pause();
  zoomEl.currentTime = 0;
  zoomEl.classList.remove("on");

  $("#diveFlash").classList.remove("on");
  $("#skipDive").hidden = true;
  $("#home").classList.remove("diving");
  $("#modeTxt").textContent = "orbit";

  if (media.hasOrbit && !media.pausedByUser) orbitEl.play().catch(() => {});
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupPowerSaving() {
  const orbitEl = $("#orbitVideo");
  const hero = $("#home");
  if (!("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(entries => {
    const visible = entries[0].isIntersecting;
    if (visible && !media.diving) {
      hero.classList.remove("diving");
      $("#modeTxt").textContent = "orbit";
    }
    if (!media.hasOrbit || media.pausedByUser || media.diving) return;
    if (visible) orbitEl.play().catch(() => {});
    else orbitEl.pause();
  }, { threshold: 0.08 });
  io.observe(hero);

  document.addEventListener("visibilitychange", () => {
    if (!media.hasOrbit || media.pausedByUser) return;
    if (document.hidden) orbitEl.pause();
    else if (hero.getBoundingClientRect().bottom > 0 && !media.diving) orbitEl.play().catch(() => {});
  });
}

/* Lightweight fallback canvas — stops completely when MP4 plays */
function startMarsCanvas() {
  if (media.canvasRunning) return;
  media.canvasRunning = true;
  const cv = $("#marsCanvas"), cx = cv.getContext("2d");
  cv.classList.add("on");
  let W = 0, H = 0, stars = [];

  const resize = () => {
    W = Math.max(300, cv.clientWidth);
    H = Math.max(400, cv.clientHeight);
    cv.width = W;
    cv.height = H;
    stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.78,
      r: Math.random() * 1.2 + 0.3,
      sp: Math.random() * 0.25 + 0.08
    }));
  };
  resize();
  window.addEventListener("resize", resize);

  function frame() {
    if (!media.canvasRunning) return;
    cx.fillStyle = "#040206";
    cx.fillRect(0, 0, W, H);
    cx.fillStyle = "rgba(255,244,236,0.75)";
    for (const s of stars) {
      if (!reduceMotion) {
        s.x -= s.sp;
        if (s.x < 0) s.x = W;
      }
      cx.fillRect(s.x, s.y, s.r, s.r);
    }
    const R = Math.max(W * 0.95, H * 1.15);
    const cy = H * 0.79 + R * 0.93;
    const g = cx.createRadialGradient(W * 0.5, cy - R * 0.94, R * 0.06, W * 0.5, cy, R);
    g.addColorStop(0, "#d9572d");
    g.addColorStop(0.28, "#7e2011");
    g.addColorStop(1, "#140504");
    cx.fillStyle = g;
    cx.beginPath();
    cx.arc(W * 0.5, cy, R, 0, Math.PI * 2);
    cx.fill();
    if (!reduceMotion) media.canvasRaf = requestAnimationFrame(frame);
  }
  frame();
}

function stopMarsCanvas() {
  media.canvasRunning = false;
  cancelAnimationFrame(media.canvasRaf);
  const cv = $("#marsCanvas");
  cv.classList.remove("on");
}

/* ================= SCROLL, CLOCK, REVEAL ================= */
function setupScrollUI() {
  const prog = $("#prog");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      const ratio = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
      prog.style.transform = `scaleX(${ratio.toFixed(4)})`;
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Track active dock icon with IntersectionObserver (no scroll-time layout thrashing)
  const sections = ["home", "projects", "growth", "repos", "journey", "certs", "contact"]
    .map(id => document.getElementById(id))
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    const sio = new IntersectionObserver(entries => {
      const vis = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (vis[0]) {
        const id = vis[0].target.id;
        $$("#dock a[data-s]").forEach(a => a.classList.toggle("cur", a.dataset.s === id));
      }
    }, { rootMargin: "-35% 0px -50% 0px", threshold: [0, 0.25, 0.5] });
    sections.forEach(s => sio.observe(s));
  }

  const tickClock = () => {
    $("#clock").textContent = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  tickClock();
  setInterval(tickClock, 15000);
}

function spotlight() {
  $$(".card").forEach(c => {
    if (c.dataset.spot) return;
    c.dataset.spot = "1";
    c.addEventListener("mousemove", e => {
      const b = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - b.left) + "px");
      c.style.setProperty("--my", (e.clientY - b.top) + "px");
    }, { passive: true });
  });
}

function reveal() {
  if (!("IntersectionObserver" in window) || reduceMotion) {
    $$(".rv").forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.06 });
  $$(".rv").forEach(el => io.observe(el));
}

/* ================= MODAL / LIGHTBOX / CONTACT (blur resets mobile zoom) ================= */
const md = $("#md"), sheet = $("#sheet");
function openModal(html, wide = false) {
  sheet.classList.toggle("wide", wide);
  sheet.innerHTML = `<button class="x" type="button" aria-label="Close">✕</button>` + html;
  md.classList.add("on");
  md.setAttribute("aria-hidden", "false");
  sheet.querySelector(".x").onclick = closeModal;
}
function closeModal() {
  if (document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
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
      openModal(`${bars(0)}<div class="q">What's your name?</div><div class="qs">Quick intro before the note.</div><input id="cf" placeholder="Your name" autocomplete="name"><button class="btn w" id="nx" type="button">Next →</button>`);
    } else if (step === 1) {
      openModal(`${bars(1)}<div class="q">Hey ${esc(name)}, what's up?</div><div class="qs">Internship, collab, or an idea.</div><textarea id="cf" rows="3" placeholder="Type here"></textarea><button class="btn w" id="nx" type="button">${C.contactEndpoint ? "Send" : "Prepare note"}</button>`);
    } else {
      const m = `Hi ${first}, I'm ${name}. ${msg}`;
      openModal(`
        <div class="ok">✓</div>
        <div class="q">Ready to send.</div>
        <div class="qs">Copy the note or open your mail app.</div>
        <div class="msg">${esc(m)}</div>
        <button class="btn w" id="copyMsg" type="button">Copy note</button>
        <a class="btn" href="mailto:${esc(email)}?subject=${encodeURIComponent("Hello from your portfolio")}&body=${encodeURIComponent(m)}">Open email (${esc(email)})</a>
      `);
      $("#copyMsg").onclick = async () => {
        try { await navigator.clipboard.writeText(m); $("#copyMsg").textContent = "Copied ✓"; }
        catch { $("#copyMsg").textContent = "Select & copy above"; }
      };
      return;
    }

    const f = $("#cf");
    const next = async () => {
      const v = f.value.trim();
      if (!v) { f.style.borderColor = "#ff6b6b"; return; }
      if (step === 0) { name = v; step++; show(); }
      else {
        msg = v;
        if (C.contactEndpoint) {
          try {
            const res = await fetch(C.contactEndpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ name, message: msg })
            });
            if (res.ok) {
              openModal(`<div class="ok">✓</div><div class="q">Sent.</div><div class="qs">I'll reply at your contact info soon.</div><button class="btn w" id="doneC" type="button">Done</button>`);
              $("#doneC").onclick = closeModal;
              return;
            }
          } catch {}
        }
        step++;
        show();
      }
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
  repos: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  journey: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  certs: '<circle cx="12" cy="9" r="5"/><path d="M9 14l-1.5 7L12 18.5 16.5 21 15 14"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
};

const NAV = [
  ["Home", "home"],
  ["Work", "projects"],
  ["Growth", "growth"],
  ["Repos", "repos"],
  ["Journey", "journey"],
  ["Certs", "certs"],
  ["Contact", "contact"]
];

function dock() {
  const d = $("#dock");
  d.innerHTML = NAV.map(n =>
    `<a href="#${n[1]}" data-s="${n[1]}" aria-label="${n[0]}"><em>${n[0]}</em><svg viewBox="0 0 24 24">${IC[n[1]]}</svg></a>`
  ).join("") + `<a id="dp" role="button" tabindex="0" aria-label="Search"><em>Search</em><svg viewBox="0 0 24 24">${IC.search}</svg></a>`;

  if (isFinePointer) {
    const mag = x => $$("#dock a").forEach(a => {
      const b = a.getBoundingClientRect();
      const sc = x == null ? 1 : (1 + Math.max(0, 1 - Math.abs(x - (b.left + b.width / 2)) / 100) * 0.4).toFixed(2);
      a.style.setProperty("--sc", sc);
    });
    d.addEventListener("mousemove", e => mag(e.clientX));
    d.addEventListener("mouseleave", () => mag(null));
  }
  $("#dp").onclick = () => pal(1);
}

let sel = 0, cur = [], CMDS = [];
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

function pal(on) {
  if (!on && document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
  $("#pal").classList.toggle("on", !!on);
  $("#pal").setAttribute("aria-hidden", String(!on));
  if (on) { $("#pi").value = ""; filt(); }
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
    { t: "Enter surface (Mars descent)", k: "action", f: startDescent },
    { t: "Replay Mars orbit", k: "action", f: resetOrbit },
    ...NAV.map(n => ({ t: "Go to " + n[0], k: "section", f: () => go(n[1]) })),
    ...C.projects.map(p => ({ t: "Project: " + p.name, k: "work", f: () => go("projects") })),
    ...C.projects.filter(p => p.demo).map(p => ({ t: "Live demo: " + p.name, k: "demo", f: () => window.open(p.demo, "_blank") })),
    ...allRepos.map(r => ({ t: "Repo: " + r.name, k: "github", f: () => window.open(r.html_url || `${L.github}/${r.name}`, "_blank") })),
    { t: "Send a note", k: "action", f: contact },
    { t: "Copy email", k: "action", f: () => navigator.clipboard?.writeText(C.person.email).catch(() => {}) },
    { t: "GitHub profile", k: "link", f: () => window.open(L.github, "_blank") },
    { t: "LinkedIn profile", k: "link", f: () => window.open(L.linkedin, "_blank") },
    { t: "LeetCode profile", k: "link", f: () => window.open(L.leetcode, "_blank") }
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