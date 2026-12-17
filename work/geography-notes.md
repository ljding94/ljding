# Geographic content notes — Life is an adventure

Prepared 2026-12-16 for the scroll-driven homepage. Camera coordinates use WGS84 `[longitude, latitude]`. Map locations establish geographic context; they do not identify private residences. The school names and hometown come directly from Lijie’s instructions; education and job dates come from the local CV.

## Hometown and schools

- **Hefei, Anhui, China:** `[117.283, 31.861]` is a city-level camera anchor, not a birthplace or home address. School attendance years were supplied by Lijie; no birth year or childhood memories have been invented.
- **瑶海实验小学 / Yaohai Experimental Primary School:** `[117.3082, 31.8738]`. OpenStreetMap/Nominatim resolves the exact Chinese school name to [way 816151511](https://www.openstreetmap.org/way/816151511), centroid `117.3082038,31.8738322`. The 2019 [school directory attributed to Hefei Education Bureau](https://m.hf.bendibao.com/live/66005.shtm) lists 全椒路76号. [An older directory](https://hf.esf.fang.com/zt/201104/schoolhouse_hfyh.html) lists 长江东路846号（三里街）. These varying addresses mean the exact attended campus should still be confirmed; the narrative displays a school-area note.
- **Hefei No. 42 Middle School / 合肥市第四十二中学:** `[117.2880,31.8649]`, the main-campus school polygon [OSM way 885795840](https://www.openstreetmap.org/way/885795840), corroborated by the [Mapcarta feature](https://mapcarta.com/zh/W885795840). [Amap’s listing](https://www.amap.com/place/B022700F7E) and [2022 examination-site guidance](https://m.hf.bendibao.com/mip/80436.shtm) associate the main school with 长江中路64号. Amap lists GCJ-02 coordinates, which were deliberately not copied directly into the WGS84 map. Numerous branch campuses exist, and Lijie has not yet specified which campus he attended. The interface says the main-campus area is a provisional geographic reference.
- **Hefei No. 8 High School / 合肥市第八中学:** `[117.2018,31.8111]` is an approximate WGS84-area conversion of the Kuanghe campus [Amap listing](https://ditu.amap.com/place/B02270JIIH), which gives GCJ-02 `117.207210,31.809158` and address 习友路1688号. This is a neighborhood/campus-area reference, not a surveyed point. A second [campus directory](https://m.hf.bendibao.com/wangdian/xuexiaojiaoyu/shushanqu/) corroborates the Kuanghe address. The school also has newer campuses. The narrative explicitly marks the attended campus as unconfirmed; the confirmed attendance years alone do not establish which campus he attended.
- **USTC:** `[117.2642,31.8391]`, rounded from Nominatim’s WGS84 center of [OSM way 262614785](https://www.openstreetmap.org/way/262614785), 东校区. The [official USTC graduate-school guide](https://gradschool.ustc.edu.cn/article/3387) lists the East Campus at 金寨路96号, and [USTC’s campus map](https://map.ustc.edu.cn/) distinguishes East/West/other campuses. The East Campus is a representative location for USTC; no particular dormitory or building is claimed.

The Nominatim requests used `https://nominatim.openstreetmap.org/search?format=json&limit=2&q=...` with the descriptive User-Agent `LijieHomepageGeographyReview/1.0`. Those returned coordinates are WGS84, unlike standard Amap GCJ-02 display coordinates. Map data attribution remains in the live map’s own attribution control.

## United States chapters

- **Brown University:** `[-71.4025,41.8268]` is a campus-area camera anchor supplied in the implementation task. It provides context for the Ph.D. chapter, rather than claiming a particular laboratory.
- **Goldman Sachs, New York City:** `[-74.0143,40.7148]` anchors the office at **200 West Street, New York, NY 10282**, as requested by Lijie. The address is confirmed by [Goldman Sachs’ official office directory](https://www.goldmansachs.com/our-firm/locations/). This replaces the earlier city-level reference. The coordinate is a building-area camera reference, not a surveyed entrance point.
- **Oak Ridge National Laboratory:** `[-84.311,35.931]` provides a regional laboratory-area reference, supplied in the task. Employment starts in May 2024 according to the local CV.
- **Side projects:** the camera moves out to the Oak Ridge region, while a note makes clear that these projects are not tied to any single map location.

## Routes and timing

- **Hefei → Providence:** a spherical great-circle interpolation with 61 vertices connects the representative USTC and Brown coordinates. It naturally passes over high northern latitudes and crosses the antimeridian. The route is an illustrative connection; it does not claim a nonstop service, a departure or arrival airport, a specific airline, or any actual layover. Vertices are normalized WGS84 longitudes; the rendering layer should unwrap them for antimeridian handling. The midpoint camera is `[162.1137,82.4073]`; it is a geography/camera choice, not an itinerary fact.
- **Providence → Goldman Sachs, New York City:** a simplified chain through southeastern Connecticut, New Haven, southwestern Connecticut, and Manhattan’s West Side to the 200 West Street office. The user proposed driving for this move, but the drawn path is **not** an exact driven itinerary, road-level navigation route, or claim about stops. The caption says “Illustrative road journey · not an exact itinerary.”
- **Goldman Sachs, New York City → Oak Ridge:** an illustrative departure from 200 West Street via the Holland Tunnel, followed by simplified regional waypoints through New Jersey, Pennsylvania, the Shenandoah corridor, southwestern Virginia, and eastern Tennessee. The path is illustrative for the same reason. Named waypoint cities are not rendered as claimed personal stops.
- Lijie confirmed school attendance years as 1999–2006 for 瑶海实验小学, 2006–2010 for Hefei No. 42 Middle School, and 2010–2013 for Hefei No. 8 High School. Hefei’s city introduction remains labeled “Early years.” USTC 2013–2017, Brown 2017–2022, Goldman Sachs 2022–2024, and the 2024 Oak Ridge move come from `file/cv_resume/cv_lding.tex`.

## Existing work preserved

All eight app/source pairs remain in `projects`, including ChordBook and its source repository; YouTube remains a direct profile link. The earlier `chapters` and five-entry `papers` exports remain for compatibility, while the live bibliography is the 38-work catalogue (conference abstracts excluded) in `publications.js`.

Publication-stage assignments follow Lijie’s explicit grouping: 3 USTC works, 4 Brown works, and 31 Oak Ridge National Laboratory works. All are full citations directly expanded inside the corresponding chapter, grouped by publication year from early to recent, with no collapsed remainder. Publication type remains visible on each entry. Research-stage assignment is independent of publication year and does not imply that every assigned work was published during attendance or employment dates. The dedicated Research dialog and static `publications.html` use the same citation catalogue; all 38 included works have local PDFs. The camera holds its location while a research chapter is read.


## Local atlas, typography, and presentation

The live map loads local resources only: the vendored MapLibre runtime, `world-fallback.geojson`, and the fixed-region extracts declared in `atlas/manifest.json`. The Natural Earth base is public domain. More detailed land, water, parks/land cover, boundaries, roads, and building footprints are derived from OpenStreetMap data provided through OpenFreeMap’s OpenMapTiles vector tiles. The extracts are distributed under ODbL 1.0; source-snapshot information and attribution are retained in `atlas/manifest.json` and `atlas/LICENSE.txt`. Attribution-provider links are credits, not runtime tile-service requests.

The atlas covers the story’s fixed locations and travel views; it is not a general-purpose map with arbitrary worldwide street detail. Detail regions are prefetched near the current chapter with at most two concurrent local fetches. A failed detail request leaves the global geographic backdrop and written story available. The renderer orders broad context beneath detailed regions, independent of fetch completion order. Building footprints are flat fills, with no building extrusions.

The flat presentation follows [Happy Hues palette 3](https://www.happyhues.co/palettes/3), as selected by Lijie: white `#fffffe`, navy `#094067`, gray `#5f6c7b`, bright blue `#3da9fc`, blue-gray `#90b4ce`, and coral `#ef4565`, with pale blue `#d8eefe` for map water and section surfaces. The global backdrop and local detail layers share these colors. Shadows and gradients are not used to create terrain depth. DM Sans and DM Serif Display Latin subsets are served from `file/fonts/` under the bundled SIL Open Font Licenses. Chinese school labels use system fonts. There is no runtime Google Fonts request. Optional external publication, project, and profile destinations open only when followed.

### Optional atlas regeneration

The committed atlas is ready for local HTTP serving; regeneration is not required for deployment. To rebuild geographic extracts, run:

```sh
uv run work/build-atlas.py
```

The script declares its `mapbox-vector-tile` and `shapely` dependencies using inline `uv` script metadata. It fetches the upstream TileJSON snapshot, caches source tiles in `/tmp/ljding-atlas-tile-cache`, clips and simplifies geometry, rounds coordinates to WGS84 longitude/latitude, and writes local GeoJSON plus the loading/provenance manifest. Source processing retains relevant water, park, landcover, landuse, building, transportation, and boundary layers. Upstream fetching happens at build time, never in the running map. The source TileJSON can advance between rebuilds, so `atlas/manifest.json` records which tile snapshot produced the checked-in files.

Do not remove local data-license or font-license files when deploying. Keep the map’s attribution control and the school-campus uncertainty notes visible. If story camera framing changes, review the atlas bounds and level-of-detail coverage before rebuilding.


### Checked-in atlas coverage and size

The 2026-12-16 rebuild uses nine extracts. Bounds are WGS84 `[west, south, east, north]`; sizes below are rounded KiB. Gzip figures describe compressed transfer size when HTTP gzip compression is enabled, not additional files or a claim about the host’s configuration.

| Extract | Coverage bounds | Level | JSON KiB | Gzip KiB |
| --- | --- | --- | ---: | ---: |
| `hefei-context` | `[113, 29.5, 123, 35.2]` | context | 491 | 130 |
| `hefei-metro` | `[116.8, 31.5, 118, 32.4]` | context | 1,221 | 283 |
| `hefei` | `[117.12, 31.765, 117.385, 31.93]` | detail | 901 | 209 |
| `brown` | `[-71.465, 41.765, -71.315, 41.9]` | detail | 1,152 | 226 |
| `finance` | `[-74.12, 40.65, -73.91, 40.83]` | detail | 1,249 | 254 |
| `ornl` | `[-84.55, 35.75, -84.0, 36.2]` | detail | 1,189 | 304 |
| `ornl-context` | `[-85.6, 35.1, -82, 37]` | context | 947 | 241 |
| `northeast` | `[-77, 34, -65, 46]` | context | 1,570 | 364 |
| `southeast` | `[-100, 0, -45, 60]` | context | 517 | 147 |

The extracts total 9,456,541 bytes of JSON (about 9.46 MB), or 2,212,546 bytes with gzip (about 2.21 MB). They are fetched progressively near the current story chapter, not all as initial page assets. The recorded source snapshot is `20261214_190122_pt`; it used 270 source tiles totalling 27,199,451 bytes before compilation. Rebuilding may use a newer upstream snapshot and produce different output sizes.

Coverage planning used 371 full-canvas camera samples across seven viewport sizes, including mobile, desktop, and ultrawide layouts. The samples are recorded in `work/atlas-frustums.json`; the manifest records this coverage basis. Review verified 210 camera states at zoom 8 or above across viewport widths from 320 to 2560 pixels, with sampled map-surface points covered by active local atlas layers. Detailed regions are displayed only when their geographic bounds contain the current full map surface, while larger context extracts supply the surrounding geography. If camera zoom, pitch, padding, route geometry, or supported viewport limits change, regenerate camera samples and review coverage instead of relying on these bounds indefinitely.


## USTC undergraduate detours

The author supplied three events during the 2013–2017 USTC period: CUPT in Changsha in summer 2015; a Harvard University summer research internship in summer 2016 (the third undergraduate summer); and a visit to KAUST in Saudi Arabia during the final semester in 2017. No advisors, labs, precise dates, results, or KAUST appointment title have been inferred. These are sub-events of USTC, not additional degree programs. The three USTC publications appear once, after the final return / completion chapter; institutional assignments are unchanged.

The animation shows a return to the USTC home base between visits and before Brown. These are narrative connections, not verified airports, routes, or dated return journeys. International legs use great-circle flight animations. The Changsha connection uses a schematic line and portrait without an assumed transport mode.

- Changsha: city-level WGS84 `[112.93, 28.23]`, from the [UNGEGN city dashboard](https://ungegn.un.org/dashboard/cities/details?id=1944), whose source is the China Institute of Toponymy. No CUPT venue is claimed. The camera fits Changsha and the USTC home base together.
- Harvard: Harvard Yard campus reference `[-71.1167, 42.3744]`; [Harvard's campus tour](https://seas.harvard.edu/tour/cambridge/1/harvard-yard) identifies Harvard Yard as the campus's historic center, and the [Widener Library photograph's Commons page](https://commons.wikimedia.org/wiki/File:Widener_Library,_Harvard_University,_Cambridge_MA.jpg) records coordinates nearby. The pin is a campus reference, not an internship lab.
- KAUST: campus reference `[39.11047, 22.312602]`, from the [university's geographic entry](https://en.wikipedia.org/wiki/King_Abdullah_University_of_Science_and_Technology); [KAUST's official location page](https://admissions.kaust.edu.sa/about-kaust/kausts-location) confirms Thuwal on the Red Sea. No specific lab is claimed.

`china-context` covers `[85, -5, 145, 60]` at source z5 for the full browser view during the Changsha excursion. `harvard` adds a campus/city extract with z14 detail around Harvard Yard; existing `northeast` and `southeast` context is reused for its approach. `kaust` adds campus detail; `red-sea-context` covers `[20, -5, 65, 45]` at source z5 for the approach. Existing Hefei detail is reused for returns. The full-canvas containment checks continue to govern opaque fills. Current source snapshots, byte counts, and provenance are recorded in `atlas/manifest.json`.


## High-school CPhO detour

The author supplied a trip to Jilin City in Jilin Province for the CPhO final during the third year at Hefei No. 8 High School. The event belongs to the 2010–2013 high-school period. The UI says “Third year”; no precise calendar year, competition edition, award, venue, or travel mode is inferred.

The WGS84 city reference `[126.55, 43.85]` comes from the [UNGEGN Jilin city entry](https://ungegn.un.org/dashboard/cities/details?id=2136), whose source is the China Institute of Toponymy. The marker represents Jilin City, not Changchun or the province as a whole. The existing `china-context` extract covers the regional journey; `jilin` adds water and roads around the city for arrival. A schematic connection moves the portrait between Hefei and Jilin, then returns to Hefei for the transition to USTC. No exact itinerary is claimed.

The city photograph is a 2026 Songhua River reference, with its actual photograph date and credits in the image's information control. It does not depict the CPhO event. Additional personal details belong in `TIMELINE.md`.
