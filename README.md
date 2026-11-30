# INTEGRAZ — animated website (static), v2 "Ploughed field"

Plain static files: `index.html`, `styles.css`, `script.js`, `content.js`, `/images`, `/fonts`, `/icons`, `/vendor`
(GSAP 3.12.5, ScrollTrigger, Lenis 1.1.13 — local copies, no build step, works offline).
Previous version is kept in `../integraz-animated-v1-backup/`. Design guideline used: `DESIGN_SKILL.md` (Anthropic frontend-design).

## Design direction
A North-Bohemian field seen from above: dark chernozem soil is the dominant colour, rapeseed yellow is the one sharp
accent, piglet pink marks pig sales, chalk is the reading surface. Headlines use a wide "tractor decal" grotesque
(Archivo, expanded), text uses a calm book serif (Source Serif 4). The signature moment: on load the field is ploughed
(furrow lines draw in), the aerial photo opens as a field parcel and the headline is cut in by a yellow plough blade.
The same plough cut reveals every section heading; photos open as tilted field parcels.

Tokens
- Colours: soil `#2a1f18`, wet furrow `#3b2c22`, chalk `#ececE3`, rapeseed `#f0cf2a`, piglet pink `#f2c4ba`, winter-wheat green `#4b6b2f`
- Type: Archivo variable (wdth 62–125, wght 100–900) for headings/UI; Source Serif 4 for body. Both self-hosted, latin + latin-ext (Czech, German).
- Layout: 12-column asymmetric grid, photos break section edges (pig photo rises into the dark band, careers photo drops into the yellow group section).

Motion (all off with `prefers-reduced-motion`): hero load sequence; heading plough reveals; count-up land register;
crop-row marquee reacting to scroll speed; pinned horizontal timeline (desktop) / vertical timeline (phone);
pinned full-screen divisions sequence with a legend; INTEGRAZ + TEXAL names sliding together; footer wordmark rise.
Lenis smooth scroll only for mouse wheel; phones keep native touch scrolling.

## Edit texts
All texts (CZ default, EN, DE) are in `content.js` → `COPY`. Placeholders in [brackets] still need real content.
Phone / e-mail: `CONFIG.email`, `CONFIG.phone` in `content.js`. Colours: top of `styles.css` (`:root`).

## Add videos (film material)
1. Put MP4 files in a new folder `videos/` (H.264, 1920×1080, 8–15 s loop, no sound, ideally < 6 MB).
2. In `content.js` fill `VIDEOS`, e.g. `hero: "videos/hero.mp4"`, `sales: "videos/pigs.mp4"`, `pigs: "videos/pigs.mp4"`, `crops: "videos/crops.mp4"`.
3. Set `SHOW_VIDEO_PLACEHOLDERS = false` before launch (hides the "Video připravujeme" badges).

## Photos
Current photos come from the ChatGPT draft — replace them with licensed company photos (same file names in `/images`, .webp + .jpg).
The figure "≈3 000 ha" is marked in `index.html` for verification with the company.

## Cache
After editing CSS/JS bump `?v=2` in `index.html` so phones load the new files.

## Free hosting
GitHub repo + Cloudflare Pages (or Netlify): no build step, output directory = root. Domain: integraz.net.
