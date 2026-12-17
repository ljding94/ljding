# Lijie Ding — Life is an adventure

A static personal homepage told as a scroll-driven geographic journey. The opening uses a photo-and-name header, prominent navigation, and a large “Life is an adventure” headline with a short introduction. Decorative atlas labels, compass ornaments, and the duplicate location/coordinate readout are omitted. Native page scrolling moves the camera from Earth into Hefei, through Lijie’s schools, a high-school CPhO detour to Jilin City, and USTC, with detours to Changsha, Harvard, and KAUST during the USTC years, across to Brown in Providence, then through the Goldman Sachs chapter at 200 West Street in New York City and the Oak Ridge National Laboratory chapter. Research and projects appear alongside the story; the header opens dedicated Research, Apps, and About indexes, with a Blog link to a separate reading section.

## Files

- `index.html` — page shell, navigation, map stage, story-dialog shell, and direct links for visitors without JavaScript.
- `style.css` — responsive editorial layout, Happy Hues flat palette, self-hosted typefaces, dialogs, and reduced-motion styling.
- `app.js` — renders scrolling chapters, synchronizes the geographic camera with scroll progress, handles chapter shortcuts and URL state, and manages research/project/profile dialogs.
- `place-photos.js` — location photo paths, captions, dimensions, and reuse credits; source and license details also live in `file/places/README.md`.
- `content.js` — editable `journeyStops`, eight projects, and earlier chapter data retained for compatibility.
- `publications.js` — 38 works, full citation metadata, research-stage assignments, and local PDF paths.
- `publication-view.js` — shared citation markup, ordered from early to recent by publication year.
- `publications.html` — complete static bibliography, available without JavaScript.
- `blog/` — static Blog index and post pages, shared Blog styles, Markdown sources in `blog/posts/`, and authoring instructions in `blog/README.md`.
- `work/build-blog.py` — builds Blog HTML from Markdown, including optional YouTube video embeds.
- `world.js` — the MapLibre geographic camera, globe projection, local-atlas loading, location markers, illustrative routes, and map-loading fallback.
- `world-fallback.geojson` — locally hosted Natural Earth world geography, public domain, providing the global land backdrop.
- `atlas/` — locally hosted geographic extracts, loading manifest, source provenance, and Open Database License notice. Retain `atlas/LICENSE.txt` and the attribution in `atlas/manifest.json` when deploying.
- `vendor/maplibre-gl.js`, `vendor/maplibre-gl.css` — locally bundled MapLibre GL JS `5.15.0`; its license is `vendor/MAPLIBRE-LICENSE.txt`.
- `file/` — profile photograph, compass favicon, CV/résumé files, local publication PDFs, and self-hosted fonts with their license texts.
- `work/geography-notes.md` — geographic sources, coordinate provenance, campus uncertainties, atlas regeneration, and route assumptions. Other `work/` files are build helpers, planning sketches, or review material and are not required to serve the page.

The current renderer is a geographic globe and flat map using [Happy Hues palette 3](https://www.happyhues.co/palettes/3): white surfaces, navy text, bright blue controls, blue-gray secondary elements, coral highlights, and pale blue map water. It does not use the Three.js island models from the earlier draft. The unused Three.js files and license remain in `vendor/` for reference.

## Local maps and fonts

The running homepage uses locally hosted MapLibre code, Natural Earth geography, fixed-region vector extracts, and fonts. It does not request external map tiles, styles, glyphs, or Google Fonts. External websites are destinations for explicit profile, publication, project, and attribution links; they are not runtime map or font dependencies. Serve the site over HTTP; offline operation still requires access to the locally served files.

The atlas contains fourteen extracts totalling about 13.60 MB of JSON (about 3.21 MB with gzip), fetched progressively near the current chapter. It is a compiled set of geographic extracts rather than an unrestricted street-map service. Its documented coverage follows the story’s camera views and travel corridors. The client loads nearby regions from `atlas/manifest.json`, limits concurrent local detail fetches to two, and retains the global land backdrop if detail cannot load. The source data comes from OpenStreetMap contributors through OpenFreeMap/OpenMapTiles, with provenance recorded in the manifest. Fetching upstream data happens only during optional atlas regeneration.

DM Sans and DM Serif Display Latin WOFF2 subsets are served from `file/fonts/`, with `font-display: swap` and system-font fallbacks. Chinese school names use the operating system’s fonts. See `file/fonts/README.md` and the bundled SIL Open Font License texts.

Driving chapters pull back before the car moves, hold a route-wide regional view during travel, then approach the destination. The car follows distance along the illustrative route, and framing adapts to the space left by the story panel on phones and desktops. Rendering uses a capped pixel ratio, flat geographic layers without building extrusions, coalesced camera updates, and throttled route-line updates.

The page uses ordinary document scrolling without replacing browser wheel or touch scrolling. Reduced-motion preferences and the page’s motion control provide a quieter presentation. If WebGL is unavailable, the written journey remains accessible. Without JavaScript, direct profile/project links and `publications.html` remain available.

## Local preview

Serve the directory over HTTP so the JavaScript modules and local geography can load:

```sh
python3 -m http.server 8027 --bind 127.0.0.1
```

Open [localhost:8027](http://localhost:8027). No package installation or build step is required to serve the website.

## Updating the story

Hefei No. 8 High School has its own 2010–2013 period with School / CPhO · Jilin / Back to Hefei links. The third-year CPhO final visit uses a Jilin City reference pin, a local city extract, and a credited Songhua River photograph. The event date remains “Third year” until the author supplies the competition year. Period labels are data-driven through `periodKind`, so high-school events and undergraduate events share the same navigation without being mislabeled.

The USTC period contains seven scroll stops: the campus introduction; CUPT in Changsha (summer 2015); a short return to USTC; a Harvard summer research internship (summer 2016); a return for the final undergraduate year; KAUST in Saudi Arabia (final semester, 2017); and USTC completion with the three undergraduate publications. These remain one major chapter, 2013–2017. The persistent period badge provides Campus / 2015 · CUPT / 2016 · Harvard / 2017 · KAUST / Research links; its event row scrolls horizontally on narrow screens and brings the current event into view. Harvard and KAUST have campus map views and credited local photographs. International connections use great-circle flight animations, while CUPT uses a schematic visit line. These connections show the story sequence, not a recorded itinerary. `period`, `periodNav`, `periodEvent`, `connection`, `frameWith`, and `researchStage` control event grouping, navigation, framing, and publication ownership. Additional personal and research details can be added in `TIMELINE.md`.

Start with [TIMELINE.md](./TIMELINE.md) to add memories, dated events, and bullet points for each life chapter. It includes the current story, all 38 publications, and eight projects. This is a manually maintained planning document; edits do not automatically change the live website.

Edit `journeyStops` in `content.js` to change the story, camera coordinates, zoom, bearing, pitch, and travel connections. Coordinates use WGS84 `[longitude, latitude]`. Edit `projects` in the same file for application descriptions, live URLs, and source repositories. Publication metadata and PDF links live in `publications.js`. Keep no-JavaScript links in `index.html` aligned with the project list.

School names and Hefei as hometown were supplied directly by Lijie. Confirmed school years are 1999–2006 (elementary), 2006–2010 (middle), and 2010–2013 (high school). The school pins use researched school-area or representative campus locations, with attended campuses still to be confirmed. USTC’s East Campus provides a geographic reference for the university. See `work/geography-notes.md` before refining these anchors, especially when using a Chinese mapping service whose display coordinates may be GCJ-02 rather than WGS84.

Flight and driving connections are illustrative. They do not claim exact airports, stopovers, roads, or personal stops. Geographic uncertainties and route assumptions are recorded in `work/geography-notes.md`; editorial map notes are omitted from the public timeline.

Career milestones were curated from the local CV. Subsequent source changes are not imported automatically. The published CV is `file/cv_resume/cv_lding.pdf`; the résumé is `file/cv_resume/resume_lding.pdf`. Replace these PDFs when updating them. Editing LaTeX sources alone does not rebuild PDFs during deployment.

## Deployment

Serve `index.html`, `publications.html`, `style.css`, `app.js`, `content.js`, `place-photos.js`, `publications.js`, `publication-view.js`, `world.js`, `world-fallback.geojson`, `atlas/`, `blog/`, the MapLibre files and license in `vendor/`, and `file/` with any static host. Keep fonts, publication PDFs, atlas provenance, and license files alongside the page. No build step or external map/font service is required at runtime. The `work/` directory and unused Three.js files can be excluded from deployment. Enable HTTP compression for the geographic JSON files where the host supports it.

This project began as an import of [Lijie Ding’s original homepage](https://github.com/ljding94/ljding94.github.io), based on commit `f1d18cfce4185e9ca2ca77057d9e1165c7f49fc2`. The geographic story replaces the earlier Bootstrap/typewriter layout and the subsequent island-map draft.

## Complete bibliography

The bibliography contains 38 works: 31 journal articles, 1 conference proceeding, and 6 preprints. Institution grouping follows Lijie’s explicit assignment: 3 USTC works, 4 Brown works, and 31 under Oak Ridge National Laboratory. Publication year is retained independently of research-stage dates. All 38 entries link to local PDFs. Seven conference abstracts remain in the uploaded source/archive but are excluded from the website and from regenerated citation data.

All entries appear as full citations directly inside their assigned research chapter, grouped by publication year from early to recent. There is no collapsed remainder or “show more” expander, including for the 31 Oak Ridge works. Citations include authors, title, venue information, year, publication type, publication-source link, and local PDF link. The Research dialog offers the same entries with stage filters, and `publications.html` provides the complete static bibliography. The camera holds its location while visitors read a research section.

Optional regeneration after editing the source bibliographies (not needed to serve the site):

```sh
python3 work/build-publications.py
node work/build-publication-page.mjs
```

The publication-folder bibliography is the primary source; the CV bibliography supplies FrontierPhysics and NeutronGym. The generator records PDF-confirmed missing journal fields without changing the uploaded bibliographies. The NeutronGym PDF was retrieved from its official arXiv URL and checked against its title and authors.

## Rebuilding geographic extracts

The shipped atlas is ready to serve. Optional regeneration requires network access to the upstream data provider and the dependencies declared in the script:

```sh
uv run work/build-atlas.py
```

The script records the upstream tile snapshot, source layers, WGS84 bounds, feature counts, and byte counts in `atlas/manifest.json`, and writes the data-license notice to `atlas/LICENSE.txt`. Cached upstream tiles stay outside the repository. See `work/geography-notes.md` for coverage and geographic limitations.

## Arrival photographs

Hefei, the three schools, Jilin City, USTC, Harvard, KAUST, Brown, Goldman Sachs at 200 West Street, and ORNL have locally hosted photographs in `file/places/`. Photos load lazily, reserve their layout space, and open in the shared accessible dialog. Each image has subject-specific alt text. An ⓘ control reveals the caption and source/reuse details on hover, focus, or tap; no caption block appears below the photo. `place-photos.js` holds the metadata. The school images retain publisher copyrights and source links; they are not labeled as Creative Commons. Portrait school photographs preserve their full framing.

Brown and Goldman arrival cameras use zoom 16.3 and 16.0, respectively, to frame the detailed local data more closely. The driving overview remains wide enough to show the route.

The active map location displays Lijie’s headshot. During flight or driving transitions, the same portrait moves onto the vehicle marker; on arrival, the vehicle disappears and the portrait remains at the destination. The state is derived from scroll progress and works in reverse as well.

## Responsive reading layout

Story columns grow continuously with the browser width. A shared reading-text scale is used for navigation, body text, metadata, citations, map labels, and photo details; display headings form the second type role, with the opening slogan retaining its larger display treatment. Map framing leaves room for the actual story-column width. The closing title is “Keep exploring.” The decorative footer and manual pause control are removed; the operating system’s reduced-motion preference remains supported.

The Chinese school photographs were refreshed with contemporary sources: a 2026 primary-school entrance reference, the user-selected middle-school building and entrance photo, a June 2024 Kuanghe campus aerial, and an East Campus gate photograph from USTC’s official 2024 admissions gallery. Publication dates and known capture dates are distinguished in `place-photos.js` and `file/places/README.md`.

The desktop story width and map cover use shared CSS variables. The camera measures the real story-card edge through ResizeObserver, so its clear area follows CSS reflow rather than a separate viewport formula. Browser review uses native window resizing with viewport emulation disabled; fixed test viewports are confined to disposable browser contexts.


## Blog

The header links to `/blog/`, a static reading section using the same palette, fonts, and two text-size roles as the homepage. The initial Music entry links to [Lijie's YouTube channel](https://www.youtube.com/@ljding0). It is undated rather than inventing a publication date. New posts are written as Markdown files with TOML metadata between `+++` lines in `blog/posts/`; dated posts sort newest first. Optional `youtube` metadata embeds an individual video through `youtube-nocookie.com`. Drafts are excluded from generated pages.

Run `uv run work/build-blog.py` after editing posts or the shared homepage header, then publish the Markdown sources and generated HTML together. Blog pages work without JavaScript or a map renderer. See [blog/README.md](./blog/README.md) for a post template, music embeds, and the full editing workflow.
