# INTEGRAZ — animated website (static), v4 "Ploughed field"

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

## Edit texts and languages
All texts are in `content.js` → `COPY`, six languages: `cs` (default), `en`, `de`, `uk`, `nl`, `pl`.
The Czech texts are the owner's final copy (30 Nov 2026). **EN/DE/UK/NL/PL are translations and need a check by a native speaker before launch.**
Values: `valueItems: [{ name, text }]`. Vacancies: `openPositions: [{ title, location }]`. Placeholders in [brackets] still need real content (vacancies, privacy contact).
Phone / e-mail: `CONFIG.email`, `CONFIG.phone` in `content.js` — the rows appear on the page only when filled in.
Contact form: no backend yet. Without an e-mail it lets the visitor download a draft; with `CONFIG.email` it opens a mail draft; `CONFIG.contactEndpoint` is for a future server endpoint.
Language switch: header dropdown (all six), footer row. `?lang=uk` etc. in the URL also works.
Fonts: Archivo (Latin incl. Czech/Polish/German) + Unbounded (Cyrillic headings for Ukrainian) + Source Serif 4 (Latin + Cyrillic text), all self-hosted in `/fonts`.
Colours: top of `styles.css` (`:root`). Headline size per language: `--fit` in `styles.css`.

## Add videos (film material)
0. `tools/process-media.sh video IN.mp4 videos/hero` makes a web-size MP4 (720p, CRF 28, no audio) + poster `videos/hero.jpg`;
   `tools/process-media.sh photo IN.jpg images/sow` makes .jpg + .webp.
1. Put MP4 files in `videos/` (H.264, ~720p, 8–15 s loop, no sound, ideally < 3 MB) with a poster .jpg of the same name.
2. In `content.js` fill `VIDEOS`, e.g. `hero: "videos/hero.mp4"`, `sales: "videos/pigs.mp4"`, `pigs: "videos/pigs.mp4"`, `crops: "videos/crops.mp4"`.
3. Set `SHOW_VIDEO_PLACEHOLDERS = false` before launch (hides the "Video připravujeme" badges).

## Photos
Company media (30 Nov 2026, originals in /workspace/integraz-media):
- `videos/hero.mp4` (+ `hero.jpg` poster, `images/hero.*` fallback) — drone flight over the farm, 14 s cut from video1 (6–20 s), 848×478, no audio.
- `videos/pigs.mp4` (+ `pigs.jpg`, `images/pigs.*`) — pens with finishing pigs, 11 s cut from video2 (26–37 s), 1024×576, no audio.
- `images/sow.*` — sow nursing piglets ("Pro partnery"). `images/finishing.*` — finishing pigs at the trough (mission/vision).
- `images/machinery.*` — telehandler and truck in the yard; the licence plate on the telehandler is pixelated.
Remaining draft photos (replace with company photos, same names): crops.*, broilers.*, bulls.*, careers.*.

## Cache
After editing CSS/JS bump `?v=4` in `index.html` so phones load the new files.

## Free hosting
GitHub repo + Cloudflare Pages (or Netlify): no build step, output directory = root. Domain: integraz.net.
