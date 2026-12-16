# Geographic content notes

Prepared 2026-12-16 for the scroll-driven homepage. Camera coordinates use WGS84 `[longitude, latitude]`. Map locations establish geographic context; they do not identify private residences. The school names and hometown come directly from Lijie’s instructions; education and job dates come from the local CV.

## Hometown and schools

- **Hefei, Anhui, China:** `[117.283, 31.861]` is a city-level camera anchor, not a birthplace or home address. No birth year, school attendance years, or childhood memories have been invented.
- **瑶海实验小学 / Yaohai Experimental Primary School:** `[117.3082, 31.8738]`. OpenStreetMap/Nominatim resolves the exact Chinese school name to [way 816151511](https://www.openstreetmap.org/way/816151511), centroid `117.3082038,31.8738322`. The 2019 [school directory attributed to Hefei Education Bureau](https://m.hf.bendibao.com/live/66005.shtm) lists 全椒路76号. [An older directory](https://hf.esf.fang.com/zt/201104/schoolhouse_hfyh.html) lists 长江东路846号（三里街）. These varying addresses mean the exact attended campus should still be confirmed; the narrative displays a school-area note.
- **Hefei No. 42 Middle School / 合肥市第四十二中学:** `[117.2880,31.8649]`, the main-campus school polygon [OSM way 885795840](https://www.openstreetmap.org/way/885795840), corroborated by the [Mapcarta feature](https://mapcarta.com/zh/W885795840). [Amap’s listing](https://www.amap.com/place/B022700F7E) and [2022 examination-site guidance](https://m.hf.bendibao.com/mip/80436.shtm) associate the main school with 长江中路64号. Amap lists GCJ-02 coordinates, which were deliberately not copied directly into the WGS84 map. Numerous branch campuses exist, and Lijie has not yet specified which campus he attended. The interface says the main-campus area is a provisional geographic reference.
- **Hefei No. 8 High School / 合肥市第八中学:** `[117.2018,31.8111]` is an approximate WGS84-area conversion of the Kuanghe campus [Amap listing](https://ditu.amap.com/place/B02270JIIH), which gives GCJ-02 `117.207210,31.809158` and address 习友路1688号. This is a neighborhood/campus-area reference, not a surveyed point. A second [campus directory](https://m.hf.bendibao.com/wangdian/xuexiaojiaoyu/shushanqu/) corroborates the Kuanghe address. The school also has newer campuses. The narrative explicitly marks the attended campus as unconfirmed; do not infer it from dates Lijie has not supplied.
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
- The school years are left as “Early years” or “School years.” USTC 2013–2017, Brown 2017–2022, Goldman Sachs 2022–2024, and the 2024 Oak Ridge move come from `file/cv_resume/cv_lding.tex`.

## Existing work preserved

All eight original app/source pairs remain unchanged in `projects`, including ChordBook and its source repository. All five existing paper/DOI entries remain unchanged in `papers`; paper selection is contextual to the Brown or Oak Ridge research topic, not a claim that every selected work appeared during the exact attendance period. The pre-existing `chapters` export remains intact for compatibility.
