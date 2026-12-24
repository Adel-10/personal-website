# Adel Mithaiwala — Portfolio Website: Agent Brief

Single source of truth for any AI agent picking up this project. Read this first.
`HANDOFF.md` is the chronological changelog (v3 → v60). Its older entries are **partly
stale**: the signal board, skill tree, ball pit and tool sphere it describes are no longer on the site.
Where the two disagree, this file wins.

Last updated on **2026-12-24**.

---

## 1. What this is

A personal portfolio for **Adel Mithaiwala**, a first-class BSc (Hons) Computer Science
with Management graduate from King's College London (Sep 2023 – Jul 2026). He is looking for a
**one-year ML/AI engineering role** before starting an AI/ML master's.

The site has two jobs:

- **Credibility.** Every number on it is a real, measured artifact from his project repos
  and eval logs. Nothing is invented.
- **Delight.** Adel's stated goal is a site that is *"overwhelmingly interactive (in a good
  way)"*, where the visitor finds something to play with at every point.

- **Repo:** `github.com/Adel-10/personal-website` on branch `main`. The repo root is this
  `portfolio/` folder: `package.json` is at the top level.
- **Hosting:** Vercel (Hobby). Pushes to `main` auto-deploy. Settings: Vite preset, Root
  Directory `./`, build `npm run build`, output `dist`, no environment variables.
- **Local path:** `~/Desktop/Projects/Claude/portfolio/`. The sibling folders under `Claude/`
  are Adel's other projects (RAG, fine-tune, shakespeare-gpt, minimal-agent). Leave them alone.
- **Owner contact (already public on the site):** adelaziz1311@gmail.com ·
  github.com/Adel-10 · linkedin.com/in/adel-mithaiwala-a1b938278/

---

## 2. Run, build, deploy

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # → dist/   (passes as of 2026-10-30)
npm run preview   # serve the production build locally
```

- Fully static SPA. No backend, no secrets, no environment variables.
- `vite.config.js` sets `base: './'`. Combined with `HashRouter`, the built site works from
  any path with no server rewrite rules.
- **Deployment:** Vercel builds pushes to `main`. Use `git status -sb` to check which
  changes still need to be committed or pushed.
- Build warning about chunks over 500 kB is expected. The large chunks (Spline runtime and
  physics, three.js) are lazy-loaded on the pages that use them.

---

## 3. Owner's standing rules (do not violate)

These are explicit decisions Adel made during development.

**Visual**

1. **"Birthday" palette.** The base is off-white "cake" and the accents are six vibrant
   "candle" colors (table in §8). The one-time Home entrance opens with the
   original Upwell navy, cyan, crimson and violet colours. Its ripples cycle
   through Lagoon (teal and cobalt with lavender and pink accents) and
   Sunset (orange and amber), then back to Upwell.
2. **No gradients on elements.** Each element wears exactly ONE candle color. Variety comes
   from giving *different elements different candles*. Never use a multi-stop gradient on
   text, bars or borders. (`--grad` was deleted deliberately.)
3. **Single theme.** There is no light/dark mode and no theme toggle. The old theme code was removed.
4. **Playful, interactive and surprising everywhere**, but readable. Text must stay legible
   over every animated background.
5. **Cool Mode** (a particle spray on press-and-hold) applies to **body buttons only**, never
   to the navbar or the title blocks.
6. Banner backgrounds per page (§6) are Adel's choices. Specifics: **Grid Scan** is "graph
   paper" (cream band, tan lines, **light-blue `#7cc4ff` scan**, no wobble or blur).
   The Skills **Dither Explosion** uses red, orange and yellow dots. **Dot Grid** is **green**.
7. Projects opens on a clickable glass deck with all titles exposed. Each plate
   expands into a solid reading card. Experience opens with floating spheres and separate Professional
   and Leadership paths. Skills opens on the sphere and leads
   into the cylinder. Education opens directly on high school alongside three
   textbooks and a graduation cap. Home and Contact keep their own layouts.

**Content**

8. **Never invent facts or numbers.** Sources are Adel's CV (`Adel_Mithaiwala_CV_B.pdf`,
   which isn't in the repo; the facts already on the site are faithful to it) and the project
   eval write-ups. When unsure, ask Adel.
9. The dialect fine-tune repo is **unpublished**, so its card says "write-up available on
   request" and has no GitHub link.
10. When rewriting Adel's descriptions, *rewrite* them. Don't transcribe. He asked for better
    phrasing, not copies.

**Engineering**

11. Everything for the site lives **inside `portfolio/`**. Don't put dependencies or files in
    the parent `Claude/` folder.
12. Plain CSS only (`src/index.css` plus per-component CSS). **No Tailwind.** Port
    Tailwind/shadcn/framer-motion components from React Bits, 21st.dev or Magic UI to plain
    CSS, gsap or CSS keyframes. Don't add their dependency stacks.
13. Every animation must respect `prefers-reduced-motion` with a static fallback.
14. When patching a vendored component, mark it with a `LOCAL PATCH` comment that says why.

---

## 4. Tech stack

| Dependency | Used for |
|---|---|
| react 19, react-dom, react-router-dom 7 | App, `HashRouter` routing |
| vite 8, @vitejs/plugin-react 6 | Dev and build |
| gsap 3.15 | Retained PageHeader and DotGrid components |
| three 0.180 | Home gravity well, Experience spheres, Education books, graduation cap and lanyard, Grid Scan, offline Contact video export |
| postprocessing | Retained Hyperspeed component, unused on current routes |
| matter-js | Retained FallingText component, unused on current routes |
| @splinetool/react-spline + runtime | 3D robot on Home |
| lucide-react | Projects deck and card controls, Experience, Education and Skills navigation, Skills evidence links, Contact links and playback control |

`face-api.js` was **removed** in the security audit. The GridScan webcam feature it powered
is gone.

---

## 5. Architecture

```
vercel.json                Production security headers, including CSP
scripts/contact/           Offline Three.js scene and MP4/WebP export script
src/
  main.jsx, App.jsx        HashRouter shell, page names and imports, ambient, Nav, eager Home
  index.css                Palette variables, shared layouts and component styles
  pages/                   Home, Projects, Skills, Education, Experience, Contact
  sections/                Hero, Nav, Contact (glass card and links), projects/*Project.jsx (8 cards)
  components/
    PageHeader.jsx         Shared title block: optional animated bg, gsap pin + shrink/fade on scroll
    SectionBackground.jsx  Lazy, visibility-gated React Bits backgrounds + Hyperspeed palette table
    RouteMetadata.jsx      Per-route title, description, canonical and social metadata
    PageTransition.jsx     Route loading, scroll reset and full-screen candle transition
    backgrounds/           Vendored React Bits: GridScan, DotGrid, Hyperspeed
    text/                  React Bits text effect ports: DecryptedText, FallingText, CurvedLoop
    intro/                 Home session check, scroll-driven Three.js gravity well and shaders
    education/             Three.js book stack, cap, camera poses and Education CSS
    experience/            Three.js sphere rendering, physics, interaction and Experience CSS
    lanyard/               Custom Three.js lanyard (Lanyard.jsx, bounds.js, kclTextures.js)
    projects/              PlateArt SVGs, ProjectDialog animation and Projects CSS
    ProjectSection.jsx     Article wrapper for the selected project
    skills/                dither.js, useSkillScroll.js and skills.css for the Skills route
    SplineScene.jsx        21st.dev port + error boundary + Home load handoff
    contact/               Colonnade video playback and Contact CSS
    CoolModeZone.jsx       Magic UI Cool Mode as one delegated listener
  data/skills.js           Ordered categories, tools, descriptions and evidence for Skills
  data/experience.js       Professional and Leadership roles, details and palette order
  data/tools.js            CANDLES array for Cool Mode
  confetti.js              Dependency-free candle-colored confetti burst
  useReveal.js             IntersectionObserver .reveal → .in fade-up (per page)
  useEducationScrolly.js   Education camera orbit, chapter transitions and lanyard entrance
  useExperienceScrolly.js  Experience hero and role measurements, scroll progress and navigation
public/
  assets/                  Project figures, well, robot, books, Experience and Contact posters (WebP), Contact videos (MP4)
  assets/fonts/            Roboto Regular WOFF2 for the Home name and its OFL license
  assets/lanyard/          wordmark.webp (front), crest.webp (back): KCL images from Adel
  favicon.svg              Solid-red, single-candle favicon
  robots.txt               Allows indexing
legacy/                    Old single-file v2 site, kept for reference
```

**Key mechanics**

- **Navigation:** on screens up to 560px wide the brand link reads “Home”.
  The same six destinations are available at every width.
- **Route transitions:** Home stays in the initial bundle. `PageTransition` starts the
  destination's dynamic import as a cream sheet with six candles and the page name
  rises. Two 350 ms sweeps frame a pause of at least 400 ms at the centre.
  The page swaps at the top of its scroll range once covered and loaded.
  Education sets `waitForReady` so the sheet stays in place until the scene or
  its static fallback calls `onReady`. A direct non-Home visit starts covered. Reduced
  motion uses a static loading status. The initial well handoff skips the sheet.
  Failed downloads and render errors leave navigation and “Reload page” available.
- **SectionBackground:** each background is its own lazy chunk. It mounts only while within
  ±25% of the viewport, so at most about two WebGL contexts are alive at once. It skips
  animation under reduced motion. DotGrid uses a 2D canvas.
- **RendererBoundary:** a shared WebGL 2 check gates the 3D banners, well, robot, spheres, books and lanyard
  before their lazy imports run. Each renderer handles React errors and canvas context
  loss locally. Banners fall back to page color, Home and Experience to posters, and Education to
  a book poster and static card. DotGrid has the same error isolation and skips the WebGL check.
- **Retained components.** Grid Scan, Hyperspeed and CurvedLoop remain available
  in the source. The Projects deck uses CSS transforms and SVG artwork.
- **Spline cold-load poster:** Only Home requests the high-priority 41 kB transparent
  poster. Spline mounts once the robot box is within 64px of the viewport and stays mounted
  while scrolling. Enabling reduced motion switches back to the poster immediately.
  The poster scales by height and clips at the sides to match the live
  camera. The original zoom-out resumes once the fade finishes. The poster stays visible when
  reduced motion skips Spline or if the scene fails to load.
- **PageHeader:**
  - `has-bg` gives the tall banner.
  - `.page-header.has-bg .wrap::before` is a soft radial pool of page color behind the text,
    for legibility.
  - `.page-header.has-bg .wrap { width:100% }` is **required**. Without it the flex item
    shrinks to its content and titles jump left (this was the FallingText "shift" bug).
- **GSAP cleanup.** PageHeader uses `gsap.matchMedia()` and `mm.revert()` on unmount.
- **CoolModeZone:** a single document-level pointer listener. Coverage is the `SELECTORS`
  list at the top of the file (hero quick-links, project link pills, glass plates, contact
  links, Education chapter controls, the Experience Back to top button, Skills evidence
  links and carousel buttons). Particles are SVG circles in candle colors, built
  with `createElementNS` rather than innerHTML.

---

## 6. Pages

### Home (`components/intro/`, `sections/Hero.jsx`)

- **First visit.** `HomeEntrance` wraps the navigation and routes. Only a direct
  Home entry at the start of a tab session shows the well. The first visit sets
  `portfolio:entered` in sessionStorage, including visits to other routes. Refreshes
  and subsequent in-app navigation skip it. Open the root in a fresh tab to replay.
- **Motion.** The locally rendered funnel uses custom vertex and fragment shaders.
  Pointer movement orbits the view. Each click or tap sends the next palette
  outward from the point of contact. Each ripple lasts 1.9 seconds.
  Overlapping waves apply in click order.
  The “(click)” and “(scroll)” hints fade together as the dive begins.
  A separate scroll area drives a reversible quadratic camera path. The last 8% of
  travel completes automatically. Wheel, touch and keyboard scrolling all drive the dive.
- **Handoff.** Once the well renders, `preloadRobot` starts the Spline runtime and
  scene downloads unless Save-Data is enabled. The well releases its renderer and
  WebGL context before the robot starts. Later Home visits use the same visibility
  check as before.
  Reduced motion, blocked session storage, WebGL failure and context loss go directly
  to Home. `well.webp` and `well-portrait.webp` cover the initial scene load.

- Two-column `wrap-wide` grid.
- **Left.** The full name uses plum ink in self-hosted Roboto Regular. Two
  regular-weight paragraphs introduce Adel, followed by five quick-links
  (each lights a different candle on hover).
- **Right:** the **Spline robot** (`prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode`),
  which tracks the mouse. A soft orange glow follows the cursor only inside the robot's box.
- An eager WebP of the scene's opening close-up prevents a blank cold-load box and
  fades into the live canvas before the zoom-out continues. Under reduced motion or if Spline
  fails to load, the poster remains as the static fallback.

### Projects (`pages/Projects.jsx`, `components/projects/`, `sections/projects/`)

- **Eight glass plates.** Each button shows a title, an index and a custom SVG.
  The desktop deck exposes the right side of each plate. Narrow and short screens
  share the space beneath the heading between stacked plates, allowing natural
  scrolling when the title bands reach 48px. Hover or keyboard focus lifts a plate.
  The order in `pages/Projects.jsx` prioritises AI/ML research and engineering
  for both master's admissions and employers.

  | # | Project | Candle |
  |---|---|---|
  | 01 | Bilingual RAG (LMRA) | red |
  | 02 | Dialect fine-tune | orange |
  | 03 | Bahrain imports | blue |
  | 04 | Briefly news app | yellow |
  | 05 | shakespeare-gpt | blue |
  | 06 | Hospital rota | red |
  | 07 | minimal-agent | green |
  | 08 | CI/CD pipeline to Kubernetes | purple |

- **Reading a project.** Click, tap or activate a plate by keyboard to open a native
  modal dialog. The Web Animations API moves the glass from its measured pose to a
  solid, matching card. Only the write-up scrolls. The close button, Escape and a
  click outside return it to its slot. Reduced motion skips the lift and travel.
  Cards keep the title, optional repository link or availability note, and regular-weight
  body copy. Only RAG, dialect fine-tuning, Bahrain imports and shakespeare-gpt have
  a row of quantitative results above the write-up.
- **Key facts (do not alter without a source):**
  - **RAG:** hit@6 33/33, faithfulness 32/33, abstention 6/6, 0 false abstentions, EN↔AR
    cosine 0.781 vs 0.548, 1,133 chunks.
  - **Fine-tune:** dialect hit@6 57→63/68, MRR 0.687→0.766, texting MRR 0.33→0.62.
  - **GPT:** 11M params, val perplexity 4.4 (loss 1.47), −65% vs uniform.
  - **Agent:** about 230 lines, 3 stages.
  - **ci-k8s:** Jenkins → Docker → K8s, 2 replicas, readiness and liveness probes.
  - **Briefly:** Adel’s dissertation diagrams show remote news retrieval and on-device
    extractive summarisation with MiniLM, ONNX Runtime and MMR in React Native.
  - **Bahrain imports:** [Project README](https://github.com/Adel-10/bahrain-imports-2026)
    reports 1.76M records. The estimated March–July 2026 shortfall for everyday goods
    is BD 624m (32%). The chart shows gaps of 54%, 36% and 18% against the forecast.
  - **Hospital rota:** undergraduate team project requested by St. Bartholomew’s Hospital.
    Use the Django rota manager as the source for scheduling and leave features.
    Keep team members anonymous and avoid claims about deployment or adoption.

### Skills (`pages/Skills.jsx`, `components/skills/`, `data/skills.js`)

- The full-screen hero has copy on the left and a halftone sphere on the right. On
  narrow portrait screens the sphere sits below the copy. `dither.js` draws seeded dots
  on a 2D canvas, projecting them into radial streaks as the view moves into the sphere.
- One sticky stage follows native vertical scroll. `useSkillScroll.js` maps the same
  position to the particles, camera and CSS 3D rotation in both directions. The constants
  `INTRO`, `STEP` and `HOLD` tune the approach, travel per card and pause between turns.
- Six HTML cards sit around a vertical cylinder in order from Deep learning to Delivery
  & ops. Only the front card is interactive. The first and last cards hide the
  neighbour and arrow beyond the end of the sequence. The arrows and six category
  buttons scroll to the same positions as manual scrolling. Each card lists the
  tools as plain text under “Skills used” just above its evidence links.
- Reduced motion and windows too short for the tallest card use a static sphere and
  stacked cards. Resize and motion preference changes recheck the fit.

### Education (`pages/Education.jsx`, `components/education/`, `useEducationScrolly.js`)

- **Scene.** Native scrolling drives one sticky stage. The camera rises and orbits
  three orange, green and red hardcovers topped by a plum mortarboard with a gold tassel.
  Unboxed text switches sides on desktop and sits below the sculpture on phones.
  Scrolling back reverses the same camera path. Three buttons jump to the reading positions.
- **Rendering.** `books.js` and `cap.js` build the geometry and textures locally.
  `study.js` holds the camera poses and computes shadows once. `BookStack.jsx` redraws
  on scroll position changes or resize. Its first draw at a nonzero size releases the
  transition on the next frame. The temporary `education-books.webp` poster does
  not release it. If the poster is the final fallback, its load or error event does.
- **Three milestones:**
  1. **2022:** Ibn Khuldoon National School. Top of class, plus awards.
  2. **'22–'23:** KCL CS Foundation Year. 3 A* equivalents.
  3. **'23–'26:** BSc CS with Management, first-class with distinction, plus key modules.
- The degree is the final stop. It keeps the books at full size and celebrates with
  confetti as a shorter KCL lanyard drops to their left. Adel removed the separate
  dissertation and leadership stop. Scrolling back past the degree releases the lanyard.
- Reduced motion and short windows show a static book poster and all the text in normal
  document flow. Reduced motion also replaces the lanyard with a static card.
- The master's "next" card and the stats strip were **removed at Adel's request**.
- **Lanyard:** a custom three.js verlet rope with no artificial forces (no idle breeze or
  wobble), gravity −40 and damping 0.99. The card front composites `wordmark.webp`, the back
  composites `crest.webp`, and the strap is canvas-drawn KCL red. Drawn fallbacks are used if
  the images are missing. The render loop stops once the rope settles or leaves the viewport.
  Grabbing the card resumes the simulation. A touch target follows the card so swipes in the
  empty canvas scroll the page. Resize and artwork loads redraw a resting card.
  `bounds.js` accounts for the rotating card corners, ring and strap radius during
  drag and release. The card stays below the navbar and the strap retracts gradually.

### Experience (`pages/Experience.jsx`, `components/experience/`, `useExperienceScrolly.js`)

- The route opens on **Professional Experience**. The arrow beside the title slides
  to Leadership and its counterpart slides back. Only the active path's roles appear
  in the document. Each path ends with Back to top and has no footer.
  - **Professional** opens in blue.
    - **KPMG** (red): AI Team Intern, Jun–Aug 2025. Azure OpenAI, multi-agent RAG,
      csv/xlsx→SQL, latency work.
    - **Batelco** (orange): Summer Intern, Jun–Aug 2023. −15% ticket backlog, 1M+ subscribers.
  - **Leadership** opens in yellow, with roles ordered by significance.
    - **Engagement lead** (purple): Executive Student Engagement Associate, King's Business
      School Joint Honours, Sep 2024–May 2025. Led a team, 75 first-years mentored (6–7
      personally), workshops, faculty pitches and funding.
    - **Student rep** (green): Informatics, Sep 2023–May 2025, elected twice, 200+ students.
    - **PhD mentee** (yellow): Informatics PhD mentorship, Jan–Mar 2024, HCI, final
      presentation.
- **Scrolling.** Each role has a heading, an unnumbered position and its dates directly below. The three
  glass panels include the relevant figures within the descriptions. Native scroll
  progress uses measured article positions, so long phone layouts can grow freely.
- **Gravity.** One Three.js canvas draws the solid and glass spheres as two instanced
  meshes. They float at the title, fall at the first role and stay down through all
  later roles. Only the palette changes. Scrolling back to the title restores floating.
  Pointer movement and taps push the spheres. Gravity stays active when they are tossed.
- **Performance.** The simulation runs at a fixed 60 Hz with 96 spheres on desktop and
  54 on narrow screens. Hidden tabs pause. A settled pile redraws on demand. Reduced
  motion, missing WebGL or context loss uses the active path's portrait or landscape WebP.

### Contact (`pages/Contact.jsx`, `sections/Contact.jsx`, `components/contact/`)

- A two-second wireframe entrance plays once, then the camera travels continuously down
  the hall. The five-second loop covers exactly one pair of columns at constant speed.
  Portrait and landscape each have a silent H.264 intro, loop and WebP poster.
- The centered glass panel uses CSS backdrop blur and highlights. Email, GitHub and
  LinkedIn are HTML links with Cool Mode and keyboard focus styles. The page keeps a
  visually hidden `h1` and a pause/play button in the lower right.
- Playback pauses in hidden tabs. Reduced motion and supported Save-Data settings
  skip video loading. The still image also covers loading and playback failure.
- Only the offline exporter uses Three.js for Contact. The MP4s and posters in
  `public/assets/` ship with the site. To regenerate them, run
  `node scripts/contact/render.mjs` with Chrome, Playwright and FFmpeg with libx264
  available locally. The script accepts `NODE_PATH` and `FFMPEG` for external tools.

---

## 7. Provenance and local patches

| Component | Source | Local changes |
|---|---|---|
| DotGrid | React Bits registry | Themed via SectionBackground |
| Hyperspeed | React Bits registry | Themed via SectionBackground; compares logical canvas dimensions to avoid redundant resize work on high-density screens |
| GridScan | React Bits | **LOCAL PATCHES:** alpha fades with distance (upstream painted lines black on light backgrounds); webcam/face-api code removed entirely |
| DecryptedText, FallingText, CurvedLoop | React Bits | Hand-ported; FallingText uses matter-js, builds DOM nodes, and requires pointer movement before starting |
| SplineScene | 21st.dev (serafim/splite) | Plain CSS, error boundary, initial runtime and scene preload, Home poster handoff |
| Cool Mode | Magic UI MCP | Single delegated listener |
| Projects glass deck | [Plate Dive](https://www.getlayers.ai/sections?layer=plate-dive) visual reference | Original CSS glass, SVG artwork and reversible card animation |
| Home entrance | [Upwell · Gravity Well by Unicorn Studio](https://www.unicorn.studio/remix/UJ9q7YTp9uPctnqRtQIv) visual reference | Original Three.js geometry, currents, surface ripples and scroll-controlled dive |
| Contact colonnade | [Logo Columns by Unicorn Studio](https://www.unicorn.studio/remix/e1gnSrBp5Ww25nR7yFtF) visual reference | Original Three.js scene rendered offline as a one-time entrance and an endless aisle behind the glass card |
| Skills sphere and cylinder | Original | Canvas 2D, CSS 3D and native scrolling |
| Education books and cap | Original, with [Laocoon](https://www.getlayers.ai/layer/laocoon) as a motion reference | Procedural Three.js model and reversible camera orbit |
| Experience spheres | [Gravity WebGL](https://www.getlayers.ai/layer/gravity-webgl) and Adel's supplied reference prompt | Custom Three.js field, two independent paths and persistent floor physics |
| Lanyard | Original (React Bits-style behavior, no @react-three deps) | n/a |

The retired skill tree, tool sphere, ball pit, InfiniteMenu, morph/parallax experiments,
HeroShader and theme code were removed in v22, together with `gl-matrix` and their CSS.

---

## 8. Palette ("Birthday")

| Token | Value | Use |
|---|---|---|
| `--bg` | `#faf6ef` | Cake base |
| `--bg-alt` | `#f2ecdf` | Deeper cream (Grid Scan band, panels) |
| `--text` | `#241f2e` | Plum-ink body text |
| `--text-dim` | `#6f6880` | Secondary text |
| `--c-red` | `#ff4d4d` | `--accent` |
| `--c-orange` | `#ff9f1c` | |
| `--c-yellow` | `#ffd23f` | Delivery & ops card |
| `--c-green` | `#2ec27e` | |
| `--c-blue` | `#3b82f6` | `--accent2` |
| `--c-purple` | `#8b5cf6` | |

Glass cards are white with translucent borders. WebGL background colors live in JS
tables in `SectionBackground.jsx` and `components/experience/scene.js` and must be
kept in sync by hand.

---

## 9. Security posture

- `npm audit`: **0 vulnerabilities** as of 2026-10-24. The face-api.js chain was eliminated
  in v20; `source-map-js` was upgraded in v21; Vite was updated to 8.3.5 in v24 after new
  development-server advisories affected 8.0.0–8.1.5.
- No secrets in source. All `target="_blank"` links have `rel="noopener noreferrer"`. No
  `eval`. innerHTML has been removed from CoolModeZone and FallingText.
- **CSP and response headers** live in root `vercel.json`, which Vercel applies to all paths.
  There is deliberately no CSP `<meta>` in `index.html`, because Vite injects inline styles
  during development. The production CSP still disallows inline `<style>` blocks.
- **Allowed third-party runtime origins:** `prod.spline.design` for the robot scene and
  `unpkg.com` for Spline's versioned modelling/navmesh WASM. Roboto Regular is served locally.

---

## 10. Remaining release items and owner decisions

1. **Deploy the reviewed changes.** Commit and push to `main` to trigger the Vercel build.
2. **Run one post-deploy check on Vercel.** The local production preview is clean and the
   known Spline WASM origin is allowed, but only Vercel applies `vercel.json`; check the live
   Home console and response headers after pushing.
3. **Domain-dependent SEO:** route titles, descriptions, canonical URLs, Open Graph/Twitter
   metadata, `robots.txt`, and the favicon exist. After the final domain is attached, add an
   absolute production `og:url`/canonical fallback and `sitemap.xml` using that domain.
4. **Owner visual review:** Adel can review the Education camera path and the bounded lanyard.

Resolved in v22: one-click Projects rail, mobile Education overflow, stationary-cursor
FallingText trigger, missing/duplicate page headings, Home's missing `<main>`, route metadata,
gradient favicon, dead code, and the missing Spline WASM CSP origin.

---

## 11. Working style with Adel

- He reviews in the browser and sends screenshots. Fix exactly what he points at, then
  explain the *cause* briefly.
- He gives autonomy for whole pages ("do whatever you think is good"). Pick a strong, coherent
  concept, explain the reasoning in a sentence or two, and keep it on-palette and interactive.
- He likes React Bits, 21st.dev and Magic UI components. 21st.dev's free tier allows only
  2 source retrievals per day. Magic UI's MCP is free.
- Keep `HANDOFF.md` appended with a short versioned entry per change set, and update this
  file when architecture or rules change.
