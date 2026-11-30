/* =============================================================
   INTEGRAZ — site logic + motion (GSAP 3 + ScrollTrigger + Lenis)
   Texts & settings: content.js
   ============================================================= */
const LOCALES = {
  cs: { code: "CZ", og: "cs_CZ" },
  en: { code: "EN", og: "en_GB" },
  de: { code: "DE", og: "de_DE" },
  uk: { code: "UK", og: "uk_UA" },
  nl: { code: "NL", og: "nl_NL" },
  pl: { code: "PL", og: "pl_PL" },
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
  // Below-the-fold videos load only when they come near the screen and pause when they leave it.
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.load(); }
        if (!reduceMotion && !hero.classList.contains("is-paused")) v.play().catch(() => {});
      } else if (v.src) v.pause();
    }
  }, { rootMargin: "200px 0px" }) : null;
  for (const slot of document.querySelectorAll("[data-video-slot]")) {
    const src = String(sources[slot.dataset.videoSlot] || "").trim();
    if (src) {
      const isHero = slot.classList.contains("hero-parcel");
      const video = document.createElement("video");
      video.muted = true; video.loop = true; video.playsInline = true;
      video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.setAttribute("aria-hidden", "true");
      video.poster = src.replace(/\.mp4$/i, ".jpg");
      video.preload = isHero ? "auto" : "none";
      video.addEventListener("playing", () => slot.classList.add("has-video"));
      if (isHero || !io) {
        video.autoplay = !reduceMotion;
        video.src = src;
      } else {
        video.dataset.src = src;
        io.observe(video);
      }
      slot.append(video);
      slot.classList.add("has-video-slot");
    } else if (typeof SHOW_VIDEO_PLACEHOLDERS !== "undefined" && SHOW_VIDEO_PLACEHOLDERS) {
      const badge = document.createElement("span");
      badge.className = "video-badge";
      badge.innerHTML = '<span aria-hidden="true">▶</span><span data-i18n="videoSoon"></span>';
      (slot.classList.contains("hero-parcel") ? hero : slot).append(badge);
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
  const isYear = element.hasAttribute("data-year");
  return new Intl.NumberFormat(getLang(), { useGrouping: !isYear }).format(value);
}
function renderLists(copy) {
  const values = document.getElementById("company-values");
  values.replaceChildren(...copy.valueItems.map((v) => {
    const li = document.createElement("li");
    const name = document.createElement("h3");
    name.textContent = typeof v === "string" ? v : v.name;
    li.append(name);
    if (v.text) li.append(Object.assign(document.createElement("p"), { textContent: v.text }));
    return li;
  }));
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
  for (const c of document.querySelectorAll("[data-lang-current]")) c.textContent = LOCALES[locale].code;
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
    setLangMenu(false);
    writePreference(preferenceKey, locale);
    if (/^https?:$/.test(location.protocol)) {
      const url = new URL(location.href);
      url.searchParams.set("lang", locale);
      history.replaceState(null, "", url);
    }
    applyLanguage(locale);
    if (animate) ScrollTrigger.refresh();
  });
}

/* ---------- UI ---------- */
const langMenu = document.querySelector("[data-lang-menu]");
const langToggle = langMenu.querySelector(".lang-current");
const langList = langMenu.querySelector(".lang-list");
function setLangMenu(open) {
  langList.hidden = !open;
  langToggle.setAttribute("aria-expanded", String(open));
}
langToggle.addEventListener("click", (e) => { e.stopPropagation(); setLangMenu(langList.hidden); });
document.addEventListener("click", (e) => { if (!langList.hidden && !e.target.closest("[data-lang-menu]")) setLangMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !langList.hidden) { setLangMenu(false); langToggle.focus(); } });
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
/* =============================================================
   MOTION — one orchestrated moment (the hero "ploughing" in),
   then scroll-driven effects that follow the reader's own scroll.
   ============================================================= */
let lenis = null;
let heroTween = null;

/* Furrows: parallel ploughed lines behind the hero (pure SVG, no image). */
function drawFurrows() {
  const svg = document.querySelector(".furrows");
  if (!svg) return;
  const w = 1440, h = 900, rows = isMobile ? 22 : 30;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  let out = "";
  for (let k = -8; k < rows; k++) {
    let d = "";
    for (let x = -60; x <= w + 60; x += 90) {
      const y = k * 38 + 0.22 * x + 22 * Math.sin(x / 300 + k * 0.18);
      d += (d ? " L" : "M") + x + "," + y.toFixed(0);
    }
    out += `<path d="${d}"/>`;
  }
  svg.innerHTML = out;
}
drawFurrows();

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

  /* Smooth inertia scroll (Lenis) — wheel only; touch keeps native scrolling on phones. */
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : document.querySelector(id);
      if (target === null || !lenis) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    });
  }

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

  /* ---- The one orchestrated moment: the field is ploughed, the parcel opens, the headline is cut in ---- */
  const furrows = gsap.utils.toArray(".furrows path");
  for (const p of furrows) { const len = p.getTotalLength(); gsap.set(p, { strokeDasharray: len, strokeDashoffset: len }); }
  const parcelFrom = isMobile ? "polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)" : "polygon(62% 0%, 62% 0%, 58% 100%, 58% 100%)";
  const parcelTo = isMobile ? "polygon(0% 0%, 100% 0%, 100% 88%, 0% 100%)" : "polygon(14% 0%, 100% 0%, 100% 100%, 0% 100%)";
  const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 });
  intro
    .to(furrows, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: { each: 0.025, from: "start" } }, 0)
    .fromTo(".hero-parcel", { clipPath: parcelFrom }, { clipPath: parcelTo, duration: 1.5, ease: "expo.inOut" }, 0.15)
    .from(".kenburns", { scale: 1.3, duration: 2.4 }, 0.15)
    .from(".site-header .mast", { yPercent: -100, opacity: 0, duration: 1 }, 0.5);
  document.querySelectorAll("#hero-title .line").forEach((line, i) => {
    const ink = line.querySelector(".ink"), blade = line.querySelector(".blade");
    const at = 0.75 + i * 0.32;
    intro
      .fromTo(ink, { clipPath: "inset(-10% 100% -20% 0%)" }, { clipPath: "inset(-10% 0% -20% 0%)", duration: 1.05, ease: "power3.inOut" }, at)
      .set(blade, { left: "0%", opacity: 1 }, at)
      .to(blade, { left: "100%", duration: 1.05, ease: "power3.inOut" }, at)
      .to(blade, { opacity: 0, duration: 0.3, ease: "power1.out" }, at + 1.0);
  });
  intro
    .to("[data-hero-fade]", { opacity: 1, duration: 1, stagger: 0.08 }, 1.5)
    .from("[data-hero-fade]", { y: 24, duration: 1.1, stagger: 0.08 }, 1.5);

  // slow drift on the hero photo (pausable)
  heroTween = gsap.fromTo(".kenburns", { scale: 1.02, xPercent: 0 }, { scale: 1.12, xPercent: -2, duration: 24, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 2.5 });

  // hero on scroll: furrows slide, parcel narrows, copy lifts away
  gsap.to(".furrows", { yPercent: -12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-parcel", { yPercent: 14, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-copy", { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: { trigger: hero, start: "40% top", end: "bottom top", scrub: true } });

  /* Headings: the same plough cut as the hero, triggered as each heading arrives. */
  for (const h of document.querySelectorAll(".plough")) {
    gsap.fromTo(h, { clipPath: "inset(-10% 100% -25% 0%)" }, { clipPath: "inset(-10% 0% -25% 0%)", duration: 1.2, ease: "power3.inOut", scrollTrigger: { trigger: h, start: "top 86%", once: true } });
  }

  /* Register: numbers count up once. */
  const metrics = [...document.querySelectorAll("[data-count]")];
  ScrollTrigger.create({
    trigger: ".register", start: "top 80%", once: true,
    onEnter: () => {
      metrics.forEach((el, i) => {
        const end = Number(el.dataset.count);
        const obj = { v: el.hasAttribute("data-year") ? 1900 : 0 };
        gsap.to(obj, { v: end, duration: 2, delay: i * 0.12, ease: "power3.out", onUpdate: () => (el.textContent = formatMetric(el, Math.round(obj.v))), onComplete: () => (countersDone = true) });
      });
      gsap.fromTo(".register-row", { "--rule": 0 }, { "--rule": 1, duration: 1.4, ease: "expo.inOut" });
    },
  });
  metrics.forEach((el) => (el.textContent = formatMetric(el, el.hasAttribute("data-year") ? 1900 : 0)));

  /* Crop rows: endless, speeds up with scroll velocity. */
  const rows = gsap.to(".rows-track", { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
  let speedTween;
  ScrollTrigger.create({
    trigger: ".rows", start: "top bottom", end: "bottom top",
    onUpdate: (self) => {
      const v = self.getVelocity();
      const dir = v < 0 ? -1 : 1;
      rows.timeScale(dir * Math.min(5, 1 + Math.abs(v) / 450));
      if (speedTween) speedTween.kill();
      speedTween = gsap.to(rows, { timeScale: dir, duration: 1.2, ease: "power2.out", delay: 0.05 });
    },
  });

  /* Photos open like a field parcel, then drift a little with scroll. */
  for (const box of document.querySelectorAll(".parcel-reveal")) {
    gsap.fromTo(box, { clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)" }, { clipPath: getComputedStyle(box).getPropertyValue("--parcel").trim() || "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: box, start: "top 82%", once: true } });
  }
  for (const pic of document.querySelectorAll(".drift")) {
    gsap.fromTo(pic, { yPercent: -7, scale: 1.12 }, { yPercent: 3, scale: 1.04, ease: "none", scrollTrigger: { trigger: pic.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* Roots: pinned horizontal timeline along a ground line. */
  const track = document.querySelector(".roots-track");
  const dist = () => Math.max(0, track.scrollWidth - track.clientWidth + 40);
  if (!isMobile) {
    const rootsTl = gsap.timeline({
      scrollTrigger: { trigger: ".roots-pin", start: "top top", end: () => "+=" + (dist() + innerHeight * 0.6), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    rootsTl.to(track, { x: () => -dist(), ease: "none" }, 0).fromTo(".roots-line span", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
  } else {
    gsap.fromTo(".roots-line span", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".roots-track", start: "top 70%", end: "bottom 60%", scrub: true } });
  }

  /* Divisions: pinned full-screen sequence; each photo opens from a parcel to full bleed. */
  const panels = gsap.utils.toArray(".div-panel");
  const legend = gsap.utils.toArray(".div-legend li");
  const setActive = (i) => legend.forEach((li, k) => li.classList.toggle("is-on", k === i));
  setActive(0);
  const divTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".div-stage", start: "top top", end: () => "+=" + innerHeight * (panels.length + 0.2), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (self) => setActive(Math.min(panels.length - 1, Math.floor(self.progress * panels.length * 0.999 + 0.1))),
    },
  });
  const card = isMobile ? "polygon(10% 24%, 92% 20%, 90% 70%, 8% 74%)" : "polygon(36% 20%, 80% 16%, 78% 80%, 34% 84%)";
  const full = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
  panels.forEach((panel, i) => {
    const media = panel.querySelector(".div-media");
    const img = panel.querySelector(".div-media img");
    const copy = panel.querySelectorAll(".div-copy h3, .div-copy p, .div-copy .btn");
    gsap.set(panel, { zIndex: i + 1 });
    const at = i === 0 ? 0 : i - 0.15;
    gsap.set(media, { clipPath: card });
    gsap.set(copy, { y: 60, opacity: 0 });
    if (i > 0) {
      gsap.set(panel, { autoAlpha: 0 });
      divTl.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, at - 0.08)
        .fromTo(media, { yPercent: 35 }, { yPercent: 0, duration: 0.2, ease: "power2.out" }, at - 0.08);
    }
    divTl
      .fromTo(media, { clipPath: card }, { clipPath: full, duration: 0.55, ease: "power2.inOut", immediateRender: false }, at)
      .fromTo(img, { scale: 1.3 }, { scale: 1, duration: 0.8, ease: "power1.out" }, at)
      .to(copy, { y: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: "power3.out" }, at + 0.35);
    if (i < panels.length - 1) divTl.to(copy, { y: -40, opacity: 0, duration: 0.22, stagger: 0.03, ease: "power2.in" }, at + 0.95);
  });
  divTl.to({}, { duration: 0.5 }); // hold the last panel before unpinning


  /* Footer wordmark rises letter by letter with the last scroll. */
  const wm = document.querySelector(".wordmark span");
  if (wm) {
    const t = wm.textContent; wm.textContent = "";
    for (const ch of t) wm.append(Object.assign(document.createElement("span"), { className: "c", textContent: ch }));
    gsap.fromTo(".wordmark .c", { yPercent: 100 }, { yPercent: 0, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: ".site-footer", start: "top 90%", end: "bottom bottom", scrub: 1 } });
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
    const target = document.getElementById(containerId);
    target.replaceChildren(link);
    target.parentElement.hidden = false;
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
