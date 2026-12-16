# Lijie Ding — A small world

A static personal homepage told as a scroll-driven geographic journey. Native page scrolling moves the camera from Earth into Hefei, through Lijie’s schools and USTC, across to Brown in Providence, then through the Goldman Sachs chapter at 200 West Street in New York City and the Oak Ridge National Laboratory chapter. Relevant research and projects appear directly alongside the story; the header also opens dedicated research, project, and profile indexes.

## Files

- `index.html` — page shell, navigation, map stage, story-dialog shell, and direct links for visitors without JavaScript.
- `style.css` — responsive editorial layout, story panels, map presentation, dialogs, and reduced-motion styling.
- `app.js` — renders the scrolling chapters, synchronizes scroll position and geographic camera progress, handles chapter shortcuts and URL state, and manages research/project/profile dialogs.
- `content.js` — editable `journeyStops`, eight projects, and earlier chapter data retained for compatibility.
- `publications.js` — all 45 works, full citation metadata, research-stage assignments, and local PDF paths.
- `publication-view.js` — shared citation and bibliography markup.
- `publications.html` — complete static bibliography, available without JavaScript.
- `world.js` — the MapLibre geographic camera, globe projection, location markers, illustrative travel routes, and map-loading fallback.
- `world-fallback.geojson` — locally hosted Natural Earth world geography, public domain, used as the map’s local geographic fallback.
- `vendor/maplibre-gl.js`, `vendor/maplibre-gl.css` — locally bundled MapLibre GL JS `5.15.0`; its license is `vendor/MAPLIBRE-LICENSE.txt`.
- `file/` — profile photograph, compass favicon, and CV/résumé files.
- `work/geography-notes.md` — geographic sources, coordinate provenance, campus uncertainties, and route assumptions. Other `work/` files are planning sketches or review screenshots and are not required for deployment.

The current renderer uses a real geographic globe and street map. The Three.js library and its license remain in `vendor/` from the earlier island draft; they are not used by the current page.

## Maps and network access

MapLibre and the Natural Earth fallback are served locally. Detailed map styles, street tiles, glyphs, and related resources are loaded from OpenFreeMap and its OpenStreetMap-derived data over the network. The local world geography provides a simpler fallback when the detailed basemap cannot load. Map attribution stays visible in the map. Google Fonts are optional; system-font fallbacks are provided.

Driving chapters pull back before the car moves, hold a route-wide regional view during travel, then approach the destination. The car follows distance along the illustrative route, and framing adapts to the space left by the story panel on phones and desktops. Rendering uses a capped pixel ratio, no building extrusions, coalesced camera updates, and throttled route-line updates.

The page uses ordinary document scrolling, without replacing the browser’s wheel or touch scrolling. Reduced-motion preferences and the page’s motion control provide a quieter geographic presentation. If WebGL is unavailable, the written story provides an alternative to the animated map. Without JavaScript, direct profile and project links remain available.

## Local preview

Serve the directory over HTTP so the JavaScript modules and local geography can load:

```sh
python3 -m http.server 8027 --bind 127.0.0.1
```

Open [localhost:8027](http://localhost:8027). No package installation or build step is required.

## Updating the story

Edit `journeyStops` in `content.js` to change the story, camera coordinates, zoom, bearing, pitch, and travel connections. Coordinates use WGS84 `[longitude, latitude]`. Edit `projects` in the same file for application descriptions, live URLs, and source repositories. Publication metadata and PDF links live in `publications.js`. Keep no-JavaScript links in `index.html` aligned with the project list.

School names and Hefei as hometown were supplied directly by Lijie. Confirmed school years are 1999–2006 (elementary), 2006–2010 (middle), and 2010–2013 (high school). The school pins use researched school-area or representative campus locations, with attended campuses still to be confirmed. USTC’s East Campus provides a geographic reference for the university. See `work/geography-notes.md` before refining any of these anchors, especially when using a Chinese mapping service whose display coordinates may be GCJ-02 rather than WGS84.

The flight and driving connections are illustrative. They do not claim exact airports, stopovers, roads, or personal stops. School-location notes and route captions should remain accurate as content is refined.

Career milestones and selected publication references were curated from the local CV and bibliography in `file/cv_resume/`; subsequent source changes are not imported automatically. The published CV is `file/cv_resume/cv_lding.pdf`; the résumé is `file/cv_resume/resume_lding.pdf`. Replace those PDFs when updating them. Editing the LaTeX sources alone does not rebuild PDFs during deployment.

## Deployment

Serve `index.html`, `publications.html`, `style.css`, `app.js`, `content.js`, `publications.js`, `publication-view.js`, `world.js`, `world-fallback.geojson`, the MapLibre files and license in `vendor/`, and `file/` with any static host. No build step is required. The `work/` directory and unused Three.js files can be excluded from the deployed page. Detailed street maps still require network access to their tile/style providers.

This project began as an import of [Lijie Ding’s original homepage](https://github.com/ljding94/ljding94.github.io), based on commit `f1d18cfce4185e9ca2ca77057d9e1165c7f49fc2`. The current geographic story replaces the earlier Bootstrap/typewriter layout and the subsequent island-map draft.

## Complete bibliography

The bibliography contains 45 works: 31 journal articles, 1 conference proceeding, 6 preprints, and 7 conference abstracts. Institution grouping follows Lijie’s explicit assignment: 2 USTC works, 4 Brown works, and the remaining 39 under Oak Ridge National Laboratory. Publication year is retained independently of the research-stage dates. All 45 entries link to verified local PDFs; conference meeting pages are labeled “Abstract PDF.” The missing NeutronGym file was retrieved from its official arXiv PDF URL and checked against its title and authors.

USTC and Brown show complete citations inline. Oak Ridge National Laboratory shows three highlighted works and an expandable complete remainder, while the Research dialog offers all entries and stage filters. The camera holds its location while visitors read an extended research section.

Optional regeneration after editing the source bibliographies (not needed to serve the site):

```sh
python3 work/build-publications.py
node work/build-publication-page.mjs
```

The publication-folder bibliography is the primary source; the CV bibliography supplies FrontierPhysics and NeutronGym. The generator records PDF-confirmed missing journal fields without changing the uploaded bibliographies.
