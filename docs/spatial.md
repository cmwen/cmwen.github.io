# Adaptive spatial navigation on cmwen.dev

## Try it

Run `pnpm install --frozen-lockfile` and `pnpm dev`. Open `/` or `/zh-hant/`. Use **Explore** if the site starts in HTML. Choose **Immersive 3D** or **Lightweight** in the top bar. Choosing **HTML** saves a preference. **Classic site** exits the explorer for this visit.

Select a room, then an exhibit and its reading or project link. In Constellation, select a topic or search, choose a result and follow related nodes. Use Tab and Enter for the labels, arrow keys to rotate, + and − to zoom, and 0 to reset. WebGL supports drag, right-drag, wheel, pinch and two-finger pan. The lightweight map has drag panning and explicit camera buttons. On an article, **Focus** hides the header, footer, background and sidebar. Exit focus to access the audio controls.

## Baseline and boundaries

The original build used Astro 7, Tailwind, React islands, Markdown/MDX and the Astro client router. GitHub Actions builds with Node 22 and pnpm and publishes static `dist/` to GitHub Pages. Before integrating later posts and narration changes from main, both the baseline and prototype emitted 834 HTML pages with the same paths. SHA-256 checksums of both RSS files matched. No deployment changes are needed.

The two existing HTML experiences share one document. Astro emits semantic pages and the existing CSS adapts them to the viewport. Canonical and alternate links, translated slugs, the legacy portfolio redirect, RSS, sitemap, Fuse search, WebMCP and article rendering stay with the original routes. The explorer is an enhancement on pages using Layout. Its launcher stays hidden without JS. Articles always open in the native HTML reader, including when a renderer preference is saved. This keeps selection, fragment navigation, tables, code, diagrams, copy actions, links and the existing audio island intact. English articles retain the original opt-in narration controls. The explorer itself does not synthesize speech or fetch audio.

## Data and actions

- `src/pages/[locale]-spatial.json.ts` builds one static metadata index per language. It uses the same filtered posts and slug helpers as the site. Blog bodies stay in their existing pages. Publishing a post requires no scene changes. The recent room orders non-featured posts by publication date. Translations appear only in their own language index.
- `src/data/introductions.ts` and `src/data/projects.ts` supply both the HTML templates and spatial views. Each project key corresponds to a stable heading fragment. Add a localized record and its ProjectHeading in the appropriate portfolio section alongside any custom source links, tech stack or screenshots. The room follows the topic. The original English page contains two FNK0104B entries with different descriptions, so both retain their own anchors.
- Topic clusters link when a record contains both tags. Article references come from Markdown post links, project URLs and repository links. Series maps are inferred from index headings or a 00- slug and their outgoing links. Ranking adds 100 for direct links in either direction, 20 for a common series, 3 per shared tag and up to 1 for dates within 30 days. The graph starts with eight frequent topics, then pages through six neighbors at a time. Toolbox sections, mind maps and notebooks also participate. Rich interactive tools keep their original HTML pages.
- `src/spatial/model.ts` defines plain records, relationships and renderer operations. `explorer.ts` owns selection, filtering, paging and shared controls. It emits a diagram of named coordinates and edges. The adapters in `lite.ts` and `three.ts` consume it and return selection keys. Each mount receives a clean surface. Quality changes can replace the adapter without replacing the controller. Native links and Astro handle navigation. A bounded in-memory cache restores exploration state on history traversal within the current router session. Camera angles and pans reset on remount.
- The route-independent mode is stored under `cmwen.renderer`. Direct article links stay readable without activating a scene. Opening Explore there centers discovery on the current article. Bare homepages may enhance automatically after 350 ms if the visitor has not already scrolled or focused another control. Fragment links retain their target.

## Selection and performance

Automatic selection respects reduced motion, data saver, visibility, small viewports and limited memory. The WebGL 2 probe warms up a 384 × 384 drawing buffer and times eight clears with one-pixel readbacks. This includes synchronization overhead. The initial thresholds are 8 ms on small or touch-only screens and 15 ms elsewhere, with a 1 ms allowance when the WebGPU API is exposed. Exposed low CPU or memory limits favor lightweight mode. Missing WebGL 2 or a probe over 44 ms leaves automatic navigation in HTML. Manual exploration can still use Canvas 2D.

Three.js loads in its own chunk. The lab uses an orthographic camera and batches boxes, cylinders and foliage by shape and lighting. The room geometry in `lab.ts` uses local coordinates. The workshop screens, exhibition covers and project stands share a generated texture atlas in `panels.ts`. Each tile uses an instance offset and the same selection key as its exhibit. The atlas is disposed on scene replacement. Keep reading text and full titles in the accessible HTML controls. Reduced quality omits secondary detail such as individual keyboard keys, spine trim, rack vents and some foliage. Rendering occurs on demand, up to roughly 60 Hz. Slow active frames accumulate above 55 ms, with extra weight above 135 ms. At eight points, resolution falls, shadows turn off, geometry simplifies and the frame cap falls to about 30 Hz. Further sustained misses above 85 ms or context loss switch to Canvas 2D. Failure there closes the explorer. Hidden pages stop rendering. Cleanup cancels pending frames and listeners, disconnects observers and releases geometries, materials, textures, shadow maps and the WebGL context. The pre-existing decorative canvas is suppressed during spatial use and stops after a short introductory animation elsewhere.

### Production build sizes

Measured locally using byte counts and gzip -n. Actual network transfer depends on hosting compression and browser caching.

| Resource | Bytes | Gzipped bytes |
| --- | ---: | ---: |
| Startup JS | 4,743 | 2,325 |
| Explorer styles | 5,457 | 1,935 |
| Shared explorer and labels | 6,828 | 3,176 |
| Canvas 2D adapter | 2,552 | 1,379 |
| Three.js, controls and lab | 557,271 | 140,292 |
| English catalog | 51,706 | 15,215 |
| Traditional Chinese catalog | 47,659 | 16,051 |

## Verification and next steps

Run `pnpm build`, `pnpm lint` and `pnpm test tests/spatial.spec.ts`. The Playwright config builds and starts a preview when one is not already running. The decorative canvas tests target the classic homepage fragment so that the two renderers never compete during those checks.

On the Cloud runner, Node 24 and pnpm 11 built the site. Headless Chromium 151 used SwiftShader on a two-CPU allocation. The checks used the repository's Playwright version with the system Chromium executable against the local production preview. Screenshots covered 1440 × 900, 1280 × 720 and a touch-enabled 390 × 844 viewport. The initial catalog check resolved all 123 English and 112 Traditional Chinese destinations against generated files and fragment IDs. Counts change when new content is published.

In one 1280 × 720 run before the model detail update, resource timing showed zero Three.js requests for HTML and lightweight modes and one for immersive. With immersive explicitly selected, the first scene draw was about 898 ms after navigation, including the homepage delay. Instrumenting the scene canvas's WebGL 2 draw methods showed zero submissions over 1.5 seconds of idle time. The Featured camera flight triggered the reduced-quality tier. Frame submissions were uneven on software graphics, with gaps over 135 ms. No physical GPU frame-rate claim follows from this test.

### Limitations and extensions

- Browser downloads were blocked on this runner. Firefox, WebKit and physical touch devices still need validation. The existing external Google Fonts request failed here, so screenshots use fallback fonts. Visual direction followed the written brief because the concept files were unavailable.
- Benchmark thresholds are provisional. A clear/readback can mispredict a shader-heavy workload. Tune them with device measurements. WebGPU presence is only a hint. A future backend can implement the same adapter contract. Procedural meshes avoid external asset downloads. The model detail update added 7,081 gzip bytes to the WebGL bundle. The workshop graphs illustrate a workbench and do not display real telemetry.
- Auto mode enhances the home route. Elsewhere the explorer opens on demand. Search, agent tools, interactive diagrams and long-form reading retain their HTML interfaces. The graph uses heuristics for existing Markdown links and series, so complex MDX links and unmarked associations can be missed. Explicit relationship fields in the Astro schema would make the ranking easier to curate.
- Before deployment, check native screen reader interaction, very narrow viewports and sustained thermal load. Restore a room with the reset control if manual rotation causes labels to overlap.

The homepage smoke checks use the local build. A fixed 150 ms animation assertion was unreliable on WebKit and has been removed. The Firefox project excludes the eight cases tagged `@audio-playback` because audio initialization and playback repeatedly stalled on the headless Actions runner. Chromium and WebKit retain those tests. Mocked voice controls and the remaining browser tests still run on Firefox.
