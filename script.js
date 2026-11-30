/* =============================================================
   INTEGRAZ — site logic + motion (GSAP 3 + ScrollTrigger + Lenis)
   Texts & settings: content.js
   ============================================================= */
const LOCALES = {
  cs: { code: "CZ", og: "cs_CZ" },
  en: { code: "EN", og: "en_GB" },
  de: { code: "DE", og: "de_DE" },
};
const preferenceKey = "integraz.language";
const noticeKey = "integraz.notice";
function readPreference(key) { try { return localStorage.getItem(key); } catch { return null; } }
function writePreference(key, value) { try { localStorage.setItem(key, value); } catch { /* optional */ } }
function validLocale(locale) { return Object.hasOwn(LOCALES, locale); }
function requestedLocale() {
  const url = new URL(location.href);
  const saved = readPreference(preferenceKey);
  if (url.searchParams.has("lang")) return validLocale(url.searchParams.get("lang")) ? url.searchParams.get("lang") : "cs";
  return validLocale(saved) ? saved : "cs";
}
let activeLocale = requestedLocale();
function getLang() { return activeLocale; }

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMobile = matchMedia("(max-width: 760px)").matches;
const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const animate = hasGsap && !reduceMotion;
root.classList.toggle("anim", animate);
root.classList.toggle("no-motion", !animate);

const hero = document.querySelector(".hero");
const motion = document.querySelector("[data-motion]");
const menuButton = document.querySelector("[data-menu-toggle]");
const mobileNav = document.getElementById("mobile-nav");
const dialog = document.getElementById("policy-dialog");
let policy = "";

/* ---------- video slots ---------- */
function setupVideos() {
  const sources = typeof VIDEOS === "object" ? VIDEOS : {};
  for (const slot of document.querySelectorAll("[data-video-slot]")) {
    const src = String(sources[slot.dataset.videoSlot] || "").trim();
    if (src) {
      const img = slot.querySelector("img");
      const video = document.createElement("video");
      Object.assign(video, { muted: true, loop: true, playsInline: true, autoplay: !reduceMotion, preload: "metadata" });
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("aria-hidden", "true");
      if (img) video.poster = img.currentSrc || img.src;
      video.src = src;
      video.addEventListener("loadeddata", () => slot.classList.add("has-video"));
      slot.append(video);
    } else if (typeof SHOW_VIDEO_PLACEHOLDERS !== "undefined" && SHOW_VIDEO_PLACEHOLDERS) {
      const badge = document.createElement("span");
      badge.className = "video-badge";
      badge.innerHTML = '<span aria-hidden="true">▶</span><span data-i18n="videoSoon"></span>';
      (slot.classList.contains("hero-media") ? hero : slot).append(badge);
    }
  }
}

/* ---------- split text (words / chars) ---------- */
function splitElement(el, mode) {
  const text = el.textContent.trim().replace(/\s+/g, " ");
  el.textContent = "";
  text.split(" ").forEach((word, i, arr) => {
    const w = document.createElement("span");
    w.className = "w";
    if (mode === "chars") {
      for (const ch of word) {
        const c = document.createElement("span");
        c.className = "c";
        c.textContent = ch;
        w.append(c);
      }
    } else {
      const wi = document.createElement("span");
      wi.className = "wi";
      wi.textContent = word;
      w.append(wi);
    }
    el.append(w);
    if (i < arr.length - 1) el.append(" ");
  });
  el.dataset.splitDone = "1";
}
function splitAll() {
  for (const host of document.querySelectorAll("[data-split]")) {
    const mode = host.dataset.split;
    for (const el of host.querySelectorAll("[data-i18n]")) {
      if (!el.querySelector(".w")) splitElement(el, mode);
    }
  }
}

/* ---------- language ---------- */
function updateMotion() {
  const paused = hero.classList.contains("is-paused");
  motion.setAttribute("aria-label", COPY[getLang()][paused ? "playPhoto" : "pausePhoto"]);
  motion.setAttribute("aria-pressed", String(paused));
  motion.firstElementChild.textContent = paused ? "▷" : "Ⅱ";
}
function setMenu(open) {
  mobileNav.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", COPY[getLang()][open ? "closeMenu" : "menu"]);
  menuButton.firstElementChild.className = open ? "icon i-x" : "icon i-menu";
}
function refreshPolicy() {
  if (!policy) return;
  const copy = COPY[getLang()];
  const contentKey = policy === "privacy" && CONFIG.contactEndpoint ? "privacyServer" : policy + "Intro";
  document.getElementById("dialog-title").textContent = copy[policy];
  document.getElementById("policy-body").textContent = copy[contentKey];
  const extra = document.getElementById("policy-extra");
  extra.hidden = policy !== "privacy";
  extra.textContent = policy === "privacy" ? copy.privacyPending : "";
}
function formatMetric(element, value) {
  const isYear = element.dataset.count === "1992";
  return new Intl.NumberFormat(getLang(), { useGrouping: !isYear }).format(value);
}
function renderLists(copy) {
  const values = document.getElementById("company-values");
  values.replaceChildren(...copy.valueItems.map((t) => Object.assign(document.createElement("li"), { textContent: t })));
  values.hidden = !copy.valueItems.length;
  document.getElementById("values-pending").hidden = Boolean(copy.valueItems.length);
  const vacancies = document.getElementById("vacancy-list");
  vacancies.replaceChildren(...copy.openPositions.map((p) => Object.assign(document.createElement("li"), { textContent: [p.title, p.location].filter(Boolean).join(" · ") })));
  vacancies.hidden = !copy.openPositions.length;
  document.getElementById("vacancy-pending").hidden = Boolean(copy.openPositions.length);
}
let countersDone = !animate;
function applyLanguage(locale) {
  if (!validLocale(locale)) return;
  activeLocale = locale;
  const copy = COPY[locale];
  root.lang = locale;
  document.title = copy.title;
  const publicUrl = "https://integraz.net/" + (locale === "cs" ? "" : "?lang=" + locale);
  document.querySelector('link[rel="canonical"]').href = publicUrl;
  document.querySelector('meta[property="og:url"]').content = publicUrl;
  document.querySelector('meta[property="og:locale"]').content = LOCALES[locale].og;
  document.querySelector('meta[property="og:title"]').content = copy.title;
  for (const meta of document.querySelectorAll('meta[name="description"],meta[property="og:description"]')) meta.content = copy.description;
  for (const el of document.querySelectorAll("[data-i18n]")) {
    const t = copy[el.dataset.i18n];
    if (t !== undefined && el.textContent.trim().replace(/\s+/g, " ") !== t) el.textContent = t;
  }
  for (const el of document.querySelectorAll("[data-aria]")) if (copy[el.dataset.aria]) el.setAttribute("aria-label", copy[el.dataset.aria]);
  for (const img of document.querySelectorAll("[data-alt]")) img.alt = copy[img.dataset.alt];
  for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", String(b.dataset.lang === locale));
  if (countersDone) for (const m of document.querySelectorAll("[data-count]")) m.textContent = formatMetric(m, Number(m.dataset.count));
  renderLists(copy);
  updateMotion();
  setMenu(!mobileNav.hidden);
  refreshPolicy();
  document.dispatchEvent(new Event("site:language"));
}
for (const button of document.querySelectorAll("[data-lang]")) {
  button.addEventListener("click", () => {
    const locale = button.dataset.lang;
    writePreference(preferenceKey, locale);
    if (/^https?:$/.test(location.protocol)) {
      const url = new URL(location.href);
      url.searchParams.set("lang", locale);
      history.replaceState(null, "", url);
    }
    applyLanguage(locale);
    // re-split any translated headings and show them in their final state
    splitAll();
    if (animate) {
      gsap.set("[data-split] .wi, [data-split] .c", { yPercent: 0, opacity: 1 });
      ScrollTrigger.refresh();
    }
  });
}

/* ---------- UI ---------- */
menuButton.addEventListener("click", () => setMenu(mobileNav.hidden));
mobileNav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", (e) => { if (!mobileNav.hidden && !e.target.closest(".site-header")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mobileNav.hidden) { setMenu(false); menuButton.focus(); } });
for (const trigger of document.querySelectorAll("[data-policy]")) {
  trigger.addEventListener("click", () => { policy = trigger.dataset.policy; refreshPolicy(); dialog.showModal(); });
}
dialog.querySelector("[data-close-dialog]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target !== dialog) return;
  const b = dialog.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
});
const notice = document.getElementById("cookie-notice");
notice.hidden = readPreference(noticeKey) === "dismissed";
document.getElementById("cookie-ok").addEventListener("click", () => { writePreference(noticeKey, "dismissed"); notice.hidden = true; });
for (const link of document.querySelectorAll("[data-enquiry]")) {
  link.addEventListener("click", () => {
    const s = document.getElementById("ct-subject");
    if (s) s.value = link.dataset.enquiry;
  });
}

setupVideos();
setupContact();
applyLanguage(activeLocale);
splitAll();

/* =============================================================
   MOTION
   ============================================================= */
let lenis = null;
let heroTween = null;
motion.addEventListener("click", () => {
  hero.classList.toggle("is-paused");
  const paused = hero.classList.contains("is-paused");
  if (heroTween) paused ? heroTween.pause() : heroTween.play();
  for (const v of document.querySelectorAll("[data-video-slot] video")) paused ? v.pause() : v.play().catch(() => {});
  updateMotion();
});

if (animate) initMotion();
else {
  for (const m of document.querySelectorAll("[data-count]")) m.textContent = formatMetric(m, Number(m.dataset.count));
}

function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const header = document.querySelector(".site-header");

  /* 3. Lenis smooth inertia scroll */
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  // smooth anchor links
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : document.querySelector(id);
      if (target === null || !lenis) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    });
  }

  // header state
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle("is-scrolled", y > 40);
      header.classList.toggle("is-hidden", y > 400 && y > lastY && mobileNav.hidden);
      lastY = y;
    },
  });

  /* 1. Preloader + 2. hero intro */
  const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
  const loader = document.querySelector(".loader");
  intro
    .to(".loader-logo text", { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" }, 0)
    .to(".loader-bar span", { scaleX: 1, duration: 1.6, ease: "power2.inOut" }, 0)
    .to(".loader-logo text", { fill: "#e4bf71", duration: 0.5, ease: "power1.out" }, 1.2)
    .to(".loader-inner", { yPercent: -40, opacity: 0, duration: 0.7, ease: "power3.in" }, 1.85)
    .fromTo(loader, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.0, ease: "expo.inOut" }, 2.1)
    .set(loader, { display: "none" })
    .from(".hero-media", { scale: 1.25, duration: 2.2, ease: "expo.out" }, 2.2)
    .from("#hero-title .c", { yPercent: 115, rotate: 6, duration: 1.2, stagger: 0.025 }, 2.45)
    .to("[data-hero-fade]", { opacity: 1, duration: 1 }, 2.9)
    .from("[data-hero-fade]", { y: 30, duration: 1.2, stagger: 0.12 }, 2.9)
    .from(".site-header .mast", { yPercent: -100, opacity: 0, duration: 1 }, 2.7)
    .from(".hero-foot", { opacity: 0, y: 20, duration: 1 }, 3.2)
    .add(() => lenis && lenis.start());

  // slow Ken Burns zoom on hero photo
  heroTween = gsap.fromTo(".kenburns", { scale: 1.02, xPercent: 0 }, { scale: 1.16, xPercent: -2, duration: 22, ease: "sine.inOut", repeat: -1, yoyo: true });

  // hero parallax on scroll
  gsap.to(".hero-media", { yPercent: 18, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-main", { yPercent: -25, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "35% top", end: "bottom top", scrub: true } });

  // mouse parallax layers (desktop)
  if (finePointer && !isMobile) {
    const layers = [
      [".hero-media", 22], ["#hero-title", -14], [".hero-intro", -8], [".hero-place", -6],
    ].map(([sel, amt]) => ({ amt, x: gsap.quickTo(sel, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(sel, "y", { duration: 1.2, ease: "power3" }) }));
    hero.addEventListener("mousemove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      for (const l of layers) { l.x(nx * l.amt); l.y(ny * l.amt); }
    });
  }

  /* 4. Heading mask reveals word-by-word */
  for (const h of document.querySelectorAll('[data-split="words"]')) {
    gsap.from(h.querySelectorAll(".wi"), {
      yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.07,
      scrollTrigger: { trigger: h, start: "top 85%", once: true },
    });
  }
  for (const el of document.querySelectorAll(".fade-up")) {
    gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  }
  for (const head of document.querySelectorAll(".eyebrow")) {
    gsap.from(head, { opacity: 0, x: -20, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: head, start: "top 90%", once: true } });
  }

  /* 6. Count-up counters */
  const metrics = [...document.querySelectorAll("[data-count]")];
  ScrollTrigger.create({
    trigger: ".stats", start: "top 75%", once: true,
    onEnter: () => {
      metrics.forEach((el, i) => {
        const end = Number(el.dataset.count);
        const obj = { v: end === 1992 ? 1900 : 0 };
        gsap.to(obj, { v: end, duration: 2.2, delay: i * 0.15, ease: "power3.out", onUpdate: () => (el.textContent = formatMetric(el, Math.round(obj.v))), onComplete: () => (countersDone = true) });
      });
      gsap.from(".metric", { y: 50, opacity: 0, duration: 1.2, stagger: 0.12, ease: "expo.out" });
    },
  });
  metrics.forEach((el) => (el.textContent = formatMetric(el, el.dataset.count === "1992" ? 1900 : 0)));

  /* 10. Infinite marquee reacting to scroll velocity */
  const marquee = gsap.to(".marquee-track", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
  let speedTween;
  ScrollTrigger.create({
    trigger: ".marquee", start: "top bottom", end: "bottom top",
    onUpdate: (self) => {
      const v = self.getVelocity();
      const dir = v < 0 ? -1 : 1;
      const boost = Math.min(6, 1 + Math.abs(v) / 400);
      marquee.timeScale(dir * boost);
      if (speedTween) speedTween.kill();
      speedTween = gsap.to(marquee, { timeScale: dir, duration: 1.2, ease: "power2.out", delay: 0.05 });
    },
  });
  gsap.fromTo(".marquee-group span:nth-of-type(even)", { opacity: 0.5 }, { opacity: 1, scrollTrigger: { trigger: ".marquee", start: "top 80%", end: "bottom 40%", scrub: true } });

  /* 8. Curtain reveals + parallax depth on photos */
  for (const box of document.querySelectorAll(".curtain")) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: "top 80%", once: true } });
    tl.fromTo(box, { clipPath: "inset(100% 0% 0% 0% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.5, ease: "expo.inOut" })
      .from(box.querySelector("img"), { scale: 1.35, duration: 1.8, ease: "expo.out" }, 0.2);
  }
  for (const pic of document.querySelectorAll(".parallax-img")) {
    gsap.fromTo(pic, { yPercent: -9 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: pic.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* 5. Roots: pinned horizontal timeline with progress line */
  const track = document.querySelector(".roots-track");
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const rootsTl = gsap.timeline({
    scrollTrigger: { trigger: ".roots-pin", start: "top top", end: () => "+=" + (dist() + innerHeight * 0.4), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
  });
  rootsTl.to(track, { x: () => -dist(), ease: "none" }, 0).to(".roots-progress span", { scaleX: 1, ease: "none" }, 0);
  for (const card of document.querySelectorAll(".roots-card .date")) {
    gsap.from(card, { yPercent: 60, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: card, containerAnimation: rootsTl, start: "left 95%", end: "left 60%", scrub: true } });
  }

  /* 7. Divisions: pinned full-screen sequence (card -> full-bleed) */
  const panels = gsap.utils.toArray(".div-panel");
  const divTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".div-stage", start: "top top", end: () => "+=" + innerHeight * (panels.length + 0.2), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
  });
  const card = isMobile ? "inset(22% 8% 22% 8% round 22px)" : "inset(18% 30% 18% 30% round 26px)";
  const full = "inset(0% 0% 0% 0% round 0px)";
  panels.forEach((panel, i) => {
    const media = panel.querySelector(".div-media");
    const img = panel.querySelector(".div-media img");
    const copy = panel.querySelectorAll(".div-num, .div-copy h3, .div-copy p, .div-copy .btn");
    gsap.set(panel, { zIndex: i + 1 });
    const at = i === 0 ? 0 : i - 0.15;
    gsap.set(media, { clipPath: card });
    gsap.set(copy, { x: 120, opacity: 0 });
    if (i > 0) {
      gsap.set(panel, { autoAlpha: 0 });
      divTl.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, at - 0.08)
        .fromTo(media, { yPercent: 40 }, { yPercent: 0, duration: 0.2, ease: "power2.out" }, at - 0.08);
    }
    divTl
      .fromTo(media, { clipPath: card }, { clipPath: full, duration: 0.55, ease: "power2.inOut", immediateRender: false }, at)
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 0.8, ease: "power1.out" }, at)
      .to(copy, { x: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: "power3.out" }, at + 0.35);
    if (i < panels.length - 1) divTl.to(copy, { x: -80, opacity: 0, duration: 0.25, stagger: 0.03, ease: "power2.in" }, at + 0.95);
  });

  /* 11. Background colour morph between sections */
  const sections = document.querySelectorAll("[data-bg]");
  gsap.set(document.body, { backgroundColor: sections[0].dataset.bg });
  for (const s of sections) {
    ScrollTrigger.create({
      trigger: s, start: "top 85%", end: "bottom 85%",
      onToggle: (self) => { if (self.isActive) gsap.to(document.body, { backgroundColor: s.dataset.bg, duration: 0.9, ease: "power2.out", overwrite: "auto" }); },
    });
  }

  /* 12. Footer giant wordmark reveal */
  const wm = document.querySelector(".wordmark span");
  if (wm) {
    const t = wm.textContent; wm.textContent = "";
    for (const ch of t) wm.append(Object.assign(document.createElement("span"), { className: "c", textContent: ch }));
    gsap.fromTo(".wordmark .c", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: ".site-footer", start: "top 85%", end: "bottom bottom", scrub: 1 } });
  }

  /* 9. Magnetic buttons + custom cursor (desktop) */
  if (finePointer && !isMobile) {
    root.classList.add("has-cursor");
    const dot = document.querySelector(".cursor-dot"), ring = document.querySelector(".cursor-ring"), cur = document.querySelector(".cursor");
    const dx = gsap.quickTo(dot, "x", { duration: 0.1 }), dy = gsap.quickTo(dot, "y", { duration: 0.1 });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
    window.addEventListener("pointermove", (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener("pointerover", (e) => {
      cur.classList.toggle("is-hover", Boolean(e.target.closest("a, button, select, label")));
      cur.classList.toggle("is-media", Boolean(e.target.closest(".div-media, .sales-media, .career-photo")) && !e.target.closest("a, button"));
    });
    for (const btn of document.querySelectorAll(".magnetic")) {
      const mx = gsap.quickTo(btn, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" }), my = gsap.quickTo(btn, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.35); my((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener("pointerleave", () => { mx(0); my(0); });
    }
  }

  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}
// The form keeps details in the browser. Set CONFIG.email to enable an email draft.
function setupContact() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const fields = form.elements;
  const recipient = String(CONFIG.email || "").trim();
  const hasRecipient = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(recipient);
  // Activate only after deploying the same-origin Pages Function and binding its D1 database.
  const endpoint = /^\/(?!\/)[a-zA-Z0-9_/-]+$/.test(
    CONFIG.contactEndpoint || "",
  )
    ? CONFIG.contactEndpoint
    : "";
  let busy = false;
  const status = document.getElementById("ct-status");
  const alternate = document.getElementById("ct-download");
  const submit = document.getElementById("ct-submit");
  const phone = String(CONFIG.phone || "").trim();
  const text = () => COPY[getLang()];
  let statusKey = "";
  function applyText(element, key) {
    element.dataset.i18n = key;
    element.textContent = text()[key];
  }
  function directoryLink(containerId, href, label) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    document.getElementById(containerId).replaceChildren(link);
  }
  if (hasRecipient) directoryLink("ct-email", "mailto:" + recipient, recipient);
  if (/^\+?[\d\s().-]{6,25}$/.test(phone))
    directoryLink("ct-phone", "tel:" + phone.replace(/[^\d+]/g, ""), phone);
  const mapButton = document.getElementById("map-load");
  let map;
  mapButton.addEventListener("click", () => {
    // Pin for registered office Kyškovice 138, RÚIAN address ID 81518374.
    map = document.createElement("iframe");
    map.title = text().ctMap;
    map.referrerPolicy = "no-referrer";
    map.src =
      "https://www.openstreetmap.org/export/embed.html?bbox=14.2619%2C50.4433%2C14.2939%2C50.4582&layer=mapnik&marker=50.450736%2C14.277928";
    document.getElementById("map-host").replaceChildren(map);
    mapButton.hidden = true;
    map.focus();
  });
  function sync() {
    const actionKey = busy
      ? "ctSending"
      : endpoint
        ? "ctSend"
        : hasRecipient
          ? "ctCompose"
          : "ctSave";
    applyText(document.getElementById("ct-action"), actionKey);
    applyText(
      document.getElementById("ct-note"),
      endpoint ? "ctSendNote" : hasRecipient ? "ctMailNote" : "ctLocalNote",
    );
    alternate.hidden = !hasRecipient && !endpoint;
    submit.disabled = busy;
    alternate.disabled = busy;
    for (const field of form.querySelectorAll("input, select, textarea"))
      field.disabled = busy;
    status.textContent = statusKey ? text()[statusKey] : "";
    if (map) map.title = text().ctMap;
    for (const field of [
      fields.namedItem("name"),
      fields.namedItem("email"),
      fields.namedItem("message"),
    ])
      field.setCustomValidity("");
  }
  function setStatus(key) {
    statusKey = key;
    status.textContent = text()[key];
  }
  function validate() {
    for (const field of [
      fields.namedItem("name"),
      fields.namedItem("email"),
      fields.namedItem("message"),
    ]) {
      field.setCustomValidity("");
      if (!field.value.trim()) field.setCustomValidity(text().ctRequired);
      else if (field.validity.typeMismatch)
        field.setCustomValidity(text().ctInvalidEmail);
    }
    return form.reportValidity();
  }
  function draft() {
    const t = text();
    const subject = fields.namedItem("subject").selectedOptions[0].textContent;
    const name = fields.namedItem("name").value.trim();
    const email = fields.namedItem("email").value.trim();
    const body =
      t.ctName +
      ": " +
      name +
      "\n" +
      t.ctReply +
      ": " +
      email +
      "\n\n" +
      fields.namedItem("message").value.trim();
    return { subject: "INTEGRAZ — " + subject, body };
  }
  function downloadDraft() {
    const { subject, body } = draft();
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + subject + "\n\n" + body], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "INTEGRAZ-" + getLang() + ".txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    setStatus("ctSaved");
  }
  // Let all validation messages follow the selected site language.
  form.noValidate = true;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy || !validate()) return;
    if (endpoint) {
      const formData = new FormData(form);
      const payload = {
        name: formData.get("name").trim(),
        email: formData.get("email").trim(),
        topic: formData.get("subject"),
        message: formData.get("message").trim(),
        website: formData.get("website"),
      };
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      busy = true;
      statusKey = "";
      form.setAttribute("aria-busy", "true");
      sync();
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          credentials: "omit",
          redirect: "error",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (response.status === 429) {
          setStatus("ctLimited");
        } else if (
          response.status === 201 &&
          (await response.json()).ok === true
        ) {
          form.reset();
          setStatus("ctSent");
        } else {
          setStatus("ctFailed");
        }
      } catch {
        setStatus("ctFailed");
      } finally {
        clearTimeout(timeout);
        busy = false;
        form.removeAttribute("aria-busy");
        sync();
      }
      return;
    }
    if (!hasRecipient) {
      downloadDraft();
      return;
    }
    const { subject, body } = draft();
    setStatus("ctOpened");
    window.location.href =
      "mailto:" +
      recipient +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
  });
  form.addEventListener("input", (event) => {
    if (typeof event.target.setCustomValidity === "function")
      event.target.setCustomValidity("");
    statusKey = "";
    status.textContent = "";
  });
  alternate.addEventListener("click", () => {
    if (validate()) downloadDraft();
  });
  for (const link of document.querySelectorAll("[data-apply]")) {
    link.addEventListener("click", () => {
      fields.namedItem("subject").value = "careers";
      fields.namedItem("name").focus({ preventScroll: true });
    });
  }
  sync();
  submit.disabled = false;
  document.addEventListener("site:language", sync);
}
