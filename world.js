// A fixed geographical story: MapLibre GL JS with locally hosted vector snapshots.
// Scroll owns the camera. No wheel, drag, or touch handlers intercept the page.
const COLORS = {
  paper: '#fffffe', water: '#d8eefe', land: '#fffffe', green: '#90b4ce',
  forest: '#90b4ce', line: '#90b4ce', ink: '#094067', route: '#ef4565',
};
const emptyCollection = () => ({ type: 'FeatureCollection', features: [] });
const lineFeature = coordinates => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } });
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const radians = degrees => degrees * Math.PI / 180;
const degrees = angle => angle * 180 / Math.PI;

function angularMix(a, b, t) {
  const delta = ((b - a + 540) % 360) - 180;
  return a + delta * t;
}

// Great-circle interpolation remains geographically meaningful over the globe.
function greatCircle(start, end, t) {
  const vector = ([lng, lat]) => [Math.cos(radians(lat)) * Math.cos(radians(lng)), Math.cos(radians(lat)) * Math.sin(radians(lng)), Math.sin(radians(lat))];
  const a = vector(start), b = vector(end);
  const angle = Math.acos(clamp(a.reduce((sum, n, i) => sum + n * b[i], 0), -1, 1));
  if (angle < 1e-6) return [...start];
  const denominator = Math.sin(angle);
  const v = a.map((n, i) => (Math.sin((1 - t) * angle) * n + Math.sin(t * angle) * b[i]) / denominator);
  return [degrees(Math.atan2(v[1], v[0])), degrees(Math.atan2(v[2], Math.hypot(v[0], v[1])))];
}

const localStyle = {
  version: 8,
  projection: { type: 'globe' },
  sources: { countries: { type: 'geojson', data: new URL('./world-fallback.geojson', import.meta.url).href, attribution: 'Natural Earth · Public domain' } },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': COLORS.water } },
    { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': COLORS.land } },
    { id: 'borders', type: 'line', source: 'countries', paint: { 'line-color': '#90b4ce', 'line-opacity': .6, 'line-width': .6 } },
  ],
};

function installPresentation() {
  if (document.getElementById('journey-map-presentation')) return;
  const style = document.createElement('style');
  style.id = 'journey-map-presentation';
  style.textContent = `
    .journey-context-label { color:#094067cc;pointer-events:none;font:600 10px/1.3 'DM Sans',system-ui,sans-serif;letter-spacing:1.2px;text-shadow:none;z-index:0; }
    .journey-place-marker { z-index:1;color:#094067; pointer-events:none; text-align:center; font-family:'DM Sans',system-ui,sans-serif; }
    .journey-place-marker .place-dot { display:block; width:11px; height:11px; border-radius:50%; background:#fffffe; border:2px solid #3da9fc; box-shadow:none; margin:0 auto 8px; }
    .journey-place-marker.is-current .place-dot { width:14px; height:14px; background:#3da9fc; border-color:#fffffe; box-shadow:none; }
    .journey-place-marker .place-label { display:block; background:#fffffef5; padding:7px 10px; border:1px solid #90b4ce; border-radius:4px; font-size:10px; font-weight:600; box-shadow:none; max-width:230px; }
    .journey-place-marker .place-label small { display:block; font-weight:400; color:#5f6c7b; font-size:9px; margin-top:4px; }
    .place-person { display:block;width:40px;height:40px;margin:-25px auto 8px;border:2px solid #fffffe;border-radius:50%;overflow:hidden;background:#d8eefe; }
    .place-person:empty { display:none; }
    .journey-headshot { width:100%;height:100%;display:block;object-fit:cover; }
    .journey-place-marker.has-person .place-dot { display:none; }
    .journey-place-marker.has-person { z-index:2; }
    .journey-traveler { display:block;width:68px;height:68px;pointer-events:none;z-index:3; }
    .traveler-person { position:absolute;top:0;right:1px;width:36px;height:36px;border:2px solid #fffffe;border-radius:50%;overflow:hidden;background:#d8eefe;z-index:1; }
    .traveler-vehicle { position:absolute;left:0;bottom:0;width:54px;height:54px; }
    .traveler-vehicle svg { width:54px;height:54px;display:block; }
    .journey-place-marker.is-route-end .place-label { max-width:140px;white-space:normal;line-height:1.5; }
    @media(max-width:760px){.journey-place-marker.is-route-end .place-label{max-width:110px}}
    .maplibregl-canvas { outline:none; }
    .maplibregl-ctrl-attrib { font-family:system-ui,sans-serif!important; font-size:10px!important; background:#fffffef5!important; color:#094067!important; }
    .maplibregl-ctrl-bottom-right { max-width:calc(100% - 15px); }
    .maplibregl-ctrl-attrib a { color:#094067!important; }
    @media(max-width:760px) { .journey-place-marker .place-label{max-width:175px;font-size:9px;padding:6px 8px}.maplibregl-ctrl-attrib{font-size:9px!important} }
  `;
  document.head.append(style);
}

export function createWorld({ container, stops = [], onReady = () => {}, onError = () => {} }) {
  const ML = globalThis.maplibregl;
  const compactLayout = matchMedia('(max-width: 760px)');
  if (!ML?.Map) throw new Error('MapLibre did not load. The written journey remains available.');
  if (!stops.length) throw new Error('The geographic journey needs at least one stop.');
  installPresentation();
  const first = stops[0];
  container.dataset.mapState = 'loading';
  const map = new ML.Map({
    container,
    style: localStyle,
    center: first.coords ?? [110, 30],
    zoom: first.zoom ?? 1.5,
    pitch: first.pitch ?? 0,
    bearing: first.bearing ?? 0,
    interactive: false,
    attributionControl: false,
    renderWorldCopies: false,
    fadeDuration: 0,
    maxPitch: 65,
    canvasContextAttributes: { antialias: false, powerPreference: 'default' },
    pixelRatio: Math.min(globalThis.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1 : 1.25),
    maxTileCacheSize: 128,
    cancelPendingTileRequestsWhileZooming: true,
  });
  map.addControl(new ML.AttributionControl({ compact: true }), 'bottom-left');
  // MapLibre's compact control initially expands when attribution first arrives.
  // Establish the collapsed state before source metadata, then respect every
  // user toggle. Native details/summary semantics and all credit links remain.
  const attributionElement = container.querySelector('.maplibregl-ctrl-attrib');
  let attributionTouched = false;
  const collapseInitialAttribution = () => {
    if (!attributionElement || attributionTouched) return;
    attributionElement.classList.add('maplibregl-compact');
    attributionElement.classList.remove('maplibregl-compact-show');
    attributionElement.removeAttribute('open');
  };
  attributionElement?.addEventListener('click', event => {
    if (event.target.closest('summary')) attributionTouched = true;
  }, { capture: true });
  collapseInitialAttribution();
  map.on('sourcedata', collapseInitialAttribution);
  map.on('styledata', collapseInitialAttribution);
  map.getCanvas().setAttribute('aria-hidden', 'true');
  map.getCanvas().removeAttribute('tabindex');
  let destroyed = false, localReady = false, countryReady = false, countryFailed = false, contextLost = false, lastReportedFallback = null;
  let position = 0, motionReduced = false, frame = null, currentIndex = -1, routeKey = '';
  let geoSourceReady = false;
  const markerItems = [];
  const abort = new AbortController();
  const routeStops = stops.flatMap((stop, index) => {
    if (stop.connection && index > 0) return [{ ...stop, id: `${stop.id}-visit`, index: index - .5, fromIndex: index - 1, toIndex: index, route: stop.connection }];
    return stop.type === 'travel' || stop.route ? [{ ...stop, index, fromIndex: index - 1, toIndex: index + 1 }] : [];
  });
  const routes = routeStops.map(stop => {
    let coordinates = stop.route?.coordinates;
    const mode = stop.route?.mode ?? (String(stop.id).includes('flight') ? 'flight' : 'drive');
    if (!coordinates?.length) {
      const before = stops.slice(0, stop.index).reverse().find(s => s.type === 'place' && s.coords);
      const after = stops.slice(stop.index + 1).find(s => s.type === 'place' && s.coords);
      if (before && after) coordinates = Array.from({ length: mode === 'flight' ? 100 : 30 }, (_, i) => greatCircle(before.coords, after.coords, i / (mode === 'flight' ? 99 : 29)));
    } else if (mode === 'flight' && coordinates.length === 2) {
      const [from, to] = coordinates;
      coordinates = Array.from({ length: 100 }, (_, i) => greatCircle(from, to, i / 99));
    }
    if (coordinates?.length) {
      coordinates = coordinates.map(point => [...point]);
      for (let i = 1; i < coordinates.length; i++) {
        while (coordinates[i][0] - coordinates[i - 1][0] > 180) coordinates[i][0] -= 360;
        while (coordinates[i][0] - coordinates[i - 1][0] < -180) coordinates[i][0] += 360;
      }
    }
    const cumulative = [0];
    for (let i = 1; i < (coordinates?.length ?? 0); i++) {
      const a = coordinates[i - 1], b = coordinates[i];
      const dlat = radians(b[1] - a[1]), dlng = radians(b[0] - a[0]);
      const h = Math.sin(dlat / 2) ** 2 + Math.cos(radians(a[1])) * Math.cos(radians(b[1])) * Math.sin(dlng / 2) ** 2;
      cumulative.push(cumulative[i - 1] + 2 * 6371 * Math.asin(Math.sqrt(clamp(h, 0, 1))));
    }
    return { ...stop, mode, coordinates: coordinates ?? [], cumulative, totalDistance: cumulative[cumulative.length - 1] };
  });

  const travelerElement = document.createElement('div');
  travelerElement.className = 'journey-traveler';
  travelerElement.setAttribute('aria-hidden', 'true');
  const travelerPerson = document.createElement('span'); travelerPerson.className = 'traveler-person';
  const travelerVehicle = document.createElement('span'); travelerVehicle.className = 'traveler-vehicle';
  travelerElement.append(travelerPerson, travelerVehicle);
  // One cached image node follows the person between the vehicle and each place.
  const portrait = document.createElement('img');
  portrait.className = 'journey-headshot'; portrait.alt = ''; portrait.width = 40; portrait.height = 40;
  portrait.decoding = 'async'; portrait.src = new URL('./file/photo.jpg', import.meta.url).href;
  let travelerMode = null;
  travelerElement.style.display = 'none';
  const traveler = new ML.Marker({ element: travelerElement, anchor: 'center' }).setLngLat([0, 0]).addTo(map);

  stops.forEach((stop, index) => {
    if (!stop.coords || stop.type !== 'place' || stop.id === 'playground') return;
    const element = document.createElement('div');
    element.className = 'journey-place-marker';
    element.setAttribute('aria-hidden', 'true');
    element.style.display = 'none';
    const dot = document.createElement('span'); dot.className = 'place-dot';
    const label = document.createElement('span'); label.className = 'place-label';
    label.textContent = stop.mapLabel ?? stop.label ?? stop.place ?? stop.title;
    if (stop.localName && stop.localName !== label.textContent) { const local = document.createElement('small'); local.textContent = stop.localName; label.append(local); }
    const person = document.createElement('span'); person.className = 'place-person';
    element.append(person, dot, label);
    const marker = new ML.Marker({ element, anchor: 'top', offset: [0, -5] }).setLngLat(stop.coords).addTo(map);
    markerItems.push({ index, stop, element, marker, person });
  });

  const contextMarkers = [
    { name: 'CHINA', coords: [104, 35], global: true },
    { name: 'UNITED STATES', coords: [-99, 38], global: true },
    { name: 'EUROPE', coords: [13, 49], global: true },
    { name: 'New Haven', coords: [-72.93, 41.31], route: 'drive-nyc' },
    { name: 'Pennsylvania', coords: [-77.4, 40.9], route: 'drive-tn' },
    { name: 'Virginia', coords: [-79.2, 37.4], route: 'drive-tn' },
  ].map(label => {
    const element = document.createElement('span');
    element.className = 'journey-context-label'; element.textContent = label.name;
    element.setAttribute('aria-hidden', 'true'); element.style.display = 'none';
    const marker = new ML.Marker({ element, anchor: 'center' }).setLngLat(label.coords).addTo(map);
    return { ...label, element, marker };
  });

  function addRouteLayers() {
    if (map.getSource('life-routes')) return;
    map.addSource('life-routes', { type: 'geojson', data: { type: 'FeatureCollection', features: routes.filter(r => r.coordinates.length > 1).map(r => lineFeature(r.coordinates)) } });
    map.addSource('life-progress', { type: 'geojson', data: emptyCollection() });
    map.addLayer({ id: 'life-route-shadow', type: 'line', source: 'life-routes', paint: { 'line-color': '#fffffe', 'line-width': 4.5, 'line-opacity': .75 } });
    map.addLayer({ id: 'life-route-guide', type: 'line', source: 'life-routes', paint: { 'line-color': '#90b4ce', 'line-width': 1.5, 'line-opacity': .5, 'line-dasharray': [2, 3] } });
    map.addLayer({ id: 'life-route-active-casing', type: 'line', source: 'life-progress', paint: { 'line-color': '#fffffe', 'line-width': 7.5, 'line-opacity': 1 } });
    map.addLayer({ id: 'life-route-active', type: 'line', source: 'life-progress', paint: { 'line-color': COLORS.route, 'line-width': 3.4, 'line-opacity': 1 } });
    geoSourceReady = true;
    routeKey = '';
  }

  const driveFits = new Map();
  let cameraRetryFrame = null, cameraRevision = 0;
  let lastCameraKey = '', lastRouteUpdate = 0, routeUpdateTimer = null, pendingRouteData = null, diagnostics = {};
  const readingCard = document.querySelector('.journey-step:not(.step-hero) .story-card');
  let readingInset = container.clientWidth * .31 + 100;
  function measureReadingInset() {
    const width = container.clientWidth;
    // The actual card bounds are the source of truth for camera clearance.
    // This also accounts for scrollbars and changes to responsive CSS.
    readingInset = readingCard
      ? clamp(width - readingCard.getBoundingClientRect().left, 0, Math.max(0, width - 100))
      : width * .31 + 100;
  }
  measureReadingInset();
  function focusPadding(stop) {
    const width = container.clientWidth, height = container.clientHeight;
    const periodBottom = stop.period ? (document.getElementById('period-context')?.getBoundingClientRect().bottom || 170) + 20 : 0;
    return compactLayout.matches
      ? { left: 18, right: 18, top: Math.max(132, periodBottom), bottom: height * (stop.period ? .4 : .45) }
      : { left: stop.type === 'intro' ? width * .37 : 28, right: stop.type === 'intro' ? 28 : readingInset, top: Math.max(80, periodBottom), bottom: 70 };
  }
  function distanceAlong(route, amount) {
    const target = clamp(amount, 0, 1) * route.totalDistance;
    let i = 0;
    while (i < route.coordinates.length - 2 && route.cumulative[i + 1] < target) i++;
    const segment = route.cumulative[i + 1] - route.cumulative[i];
    const t = segment > 0 ? clamp((target - route.cumulative[i]) / segment, 0, 1) : 0;
    return { index: i, point: [mix(route.coordinates[i][0], route.coordinates[i + 1][0], t), mix(route.coordinates[i][1], route.coordinates[i + 1][1], t)] };
  }
  function driveAt(value) {
    const route = routes.find(r => ['drive', 'visit'].includes(r.mode) && r.coordinates.length > 1 && value >= r.fromIndex && value <= r.toIndex);
    if (!route) return null;
    const phase = clamp((value - route.fromIndex) / (route.toIndex - route.fromIndex), 0, 1);
    return { route, phase, amount: ease(clamp((phase - .2) / .6, 0, 1)), stage: phase < .2 ? 'depart' : phase > .8 ? 'arrive' : 'travel' };
  }
  function flightAt(value) {
    const route = routes.find(route => route.mode === 'flight' && value > route.fromIndex && value < route.toIndex);
    if (!route) return null;
    const phase = clamp((value - route.fromIndex) / (route.toIndex - route.fromIndex), 0, 1);
    const movement = clamp((phase - .2) / .6, 0, 1);
    // Plane and camera share one progress function; scrolling backward retraces
    // the same geography rather than descending ahead of the traveler.
    const amount = motionReduced ? (movement < .25 ? 0 : movement > .75 ? 1 : .5) : ease(movement);
    return { route, phase, amount, stage: phase < .2 ? 'depart' : phase > .8 ? 'arrive' : 'travel' };
  }
  function flightCamera(state) {
    const { route, phase, amount } = state;
    const from = placeCamera(stops[route.fromIndex]), to = placeCamera(stops[route.toIndex]);
    const center = distanceAlong(route, amount).point;
    const overviewZoom = Math.min(route.zoom ?? .7, compactLayout.matches ? .3 : .8);
    const camera = { center, zoom: overviewZoom, pitch: 0, bearing: 0, padding: focusPadding(route) };
    if (motionReduced) return camera;
    if (phase < .2) {
      const t = ease(phase / .2);
      return { ...camera, zoom: mix(from.zoom, overviewZoom, t), pitch: mix(from.pitch ?? 0, 0, t), bearing: angularMix(from.bearing ?? 0, 0, t) };
    }
    if (phase > .8) {
      const t = ease((phase - .8) / .2);
      return { ...camera, zoom: mix(overviewZoom, to.zoom, t), pitch: mix(0, to.pitch ?? 0, t), bearing: angularMix(0, to.bearing ?? 0, t) };
    }
    return camera;
  }
  function driveOverview(route) {
    const width = container.clientWidth, height = container.clientHeight;
    const key = `${route.id}:${width}:${height}`;
    if (driveFits.has(key)) return driveFits.get(key);
    const bounds = new ML.LngLatBounds();
    route.coordinates.forEach(point => bounds.extend(point));
    const padding = focusPadding(route);
    const margin = compactLayout.matches ? 41 : 64;
    const fitPadding = Object.fromEntries(Object.entries(padding).map(([key, value]) => [key, value + margin]));
    // Compute in normalized Web Mercator rather than using cameraForBounds:
    // the latter depends on the current globe transform and its prior padding.
    const normalizedXSpan = Math.max((bounds.getEast() - bounds.getWest()) / 360, 1e-7);
    const normalizedY = lat => Math.log(Math.tan(Math.PI / 4 + radians(lat) / 2)) / (2 * Math.PI);
    const normalizedYSpan = Math.max(Math.abs(normalizedY(bounds.getNorth()) - normalizedY(bounds.getSouth())), 1e-7);
    const availableWidth = Math.max(32, width - fitPadding.left - fitPadding.right);
    const availableHeight = Math.max(32, height - fitPadding.top - fitPadding.bottom);
    const fittedZoom = Math.min(8.2, Math.log2(Math.min(availableWidth / (512 * normalizedXSpan), availableHeight / (512 * normalizedYSpan))));
    // The Mercator midpoint and explicit screen padding keep both endpoints
    // in the available map area independently of previous camera state.
    const southY = Math.log(Math.tan(Math.PI / 4 + radians(bounds.getSouth()) / 2));
    const northY = Math.log(Math.tan(Math.PI / 4 + radians(bounds.getNorth()) / 2));
    const center = [(bounds.getWest() + bounds.getEast()) / 2, degrees(Math.atan(Math.sinh((southY + northY) / 2)))];
    const overview = { center, zoom: fittedZoom - .12, pitch: 0, bearing: 0, padding };
    driveFits.set(key, overview);
    return overview;
  }
  function placeCamera(stop) {
    const home = stop.frameWith && stops.find(item => item.id === stop.frameWith);
    if (home) return driveOverview({ ...stop, id: `frame-${stop.id}`, coordinates: [home.coords, stop.coords] });
    return { center: stop.coords, zoom: stop.zoom ?? 10, pitch: stop.pitch ?? 0, bearing: stop.bearing ?? 0, padding: focusPadding(stop) };
  }
  function driveCamera(state) {
    const { route, phase } = state;
    const from = placeCamera(stops[route.fromIndex]), to = placeCamera(stops[route.toIndex]);
    const overview = driveOverview(route);
    const interpolateCenter = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    if (phase < .2) {
      const zoomT = ease(clamp(phase / .12, 0, 1));
      const panT = ease(clamp((phase - .10) / .10, 0, 1));
      return { ...overview, center: interpolateCenter(from.center, overview.center, panT), zoom: mix(from.zoom, overview.zoom, zoomT), pitch: mix(from.pitch ?? 0, 0, zoomT), bearing: angularMix(from.bearing ?? 0, 0, zoomT) };
    }
    if (phase > .8) {
      const panT = ease(clamp((phase - .8) / .1, 0, 1));
      const zoomT = ease(clamp((phase - .9) / .1, 0, 1));
      return { ...overview, center: interpolateCenter(overview.center, to.center, panT), zoom: mix(overview.zoom, to.zoom, zoomT), pitch: mix(0, to.pitch ?? 0, zoomT), bearing: angularMix(0, to.bearing ?? 0, zoomT) };
    }
    return overview;
  }
  function updateRouteSource(data) {
    pendingRouteData = data;
    const flush = () => {
      routeUpdateTimer = null;
      if (!destroyed && geoSourceReady && pendingRouteData) {
        map.getSource('life-progress')?.setData(pendingRouteData);
        pendingRouteData = null;
        lastRouteUpdate = performance.now();
      }
    };
    const elapsed = performance.now() - lastRouteUpdate;
    if (elapsed >= 60) { if (routeUpdateTimer) clearTimeout(routeUpdateTimer); flush(); }
    else if (!routeUpdateTimer) routeUpdateTimer = setTimeout(flush, 60 - elapsed);
  }

  function cameraAt(value) {
    const drive = driveAt(value);
    if (drive) {
      if (!motionReduced) return driveCamera(drive);
      // A reduced-motion travel chapter still needs a useful regional view.
      // Snap departure / arrival to their places and keep the middle in overview.
      if (drive.phase >= .2 && drive.phase <= .8) return driveOverview(drive.route);
    }
    const flight = flightAt(value);
    if (flight) return flightCamera(flight);
    const lower = Math.floor(value), upper = Math.min(lower + 1, stops.length - 1);
    const a = { ...stops[lower], ...placeCamera(stops[lower]) }, b = { ...stops[upper], ...placeCamera(stops[upper]) };
    const rawT = value - lower;
    let t = motionReduced ? (rawT < .5 ? 0 : 1) : ease(rawT);
    let centerT = t, zoomT = t;
    const distance = Math.hypot(((b.center[0] - a.center[0] + 540) % 360) - 180, b.center[1] - a.center[1]);
    if (!motionReduced && distance > 25 && Math.abs((a.zoom ?? 10) - (b.zoom ?? 10)) > 5) {
      // Rise before traveling; arrive before descending. Avoid racing over streets.
      if ((a.zoom ?? 10) > (b.zoom ?? 10)) {
        zoomT = ease(clamp(rawT / .64, 0, 1));
        centerT = ease(clamp((rawT - .34) / .66, 0, 1));
      } else {
        centerT = ease(clamp(rawT / .64, 0, 1));
        zoomT = ease(clamp((rawT - .34) / .66, 0, 1));
      }
    }
    const center = distance > 40
      ? greatCircle(a.center, b.center, centerT)
      : [angularMix(a.center[0], b.center[0], centerT), mix(a.center[1], b.center[1], centerT)];
    const paddingFor = focusPadding;
    const pa = paddingFor(a), pb = paddingFor(b);
    const padding = Object.fromEntries(Object.keys(pa).map(key => [key, mix(pa[key], pb[key], t)]));
    return {
      center,
      padding,
      zoom: mix(a.zoom ?? 10, b.zoom ?? 10, zoomT),
      pitch: motionReduced ? 0 : mix(a.pitch ?? 0, b.pitch ?? 0, t),
      bearing: motionReduced ? 0 : angularMix(a.bearing ?? 0, b.bearing ?? 0, t),
    };
  }

  function updateMarkers() {
    const active = clamp(Math.round(position), 0, stops.length - 1);
    const zoom = map.getZoom();
    const current = stops[active];
    const drive = driveAt(position);
    const flight = drive ? null : flightAt(position);
    const travel = drive ?? flight;
    const route = travel?.route;
    const amount = travel?.amount ?? 0;
    const interior = route && position > route.fromIndex + .001 && position < route.toIndex - .001;
    const vehicleVisible = Boolean(interior && amount < 1 - 1e-6);
    let personIndex = active;
    if (route && !vehicleVisible) personIndex = amount >= 1 - 1e-6 ? route.toIndex : route.fromIndex;
    const placePerson = !vehicleVisible ? markerItems.find(item => item.index === personIndex) : null;
    const personMode = vehicleVisible ? route.mode : placePerson ? 'place' : 'none';
    const personLocation = vehicleVisible ? route.id : placePerson?.stop.id ?? 'none';
    const markerState = { mode: personMode, personLocation, vehicleVisible, place: placePerson?.stop.id ?? null, photoCount: personMode === 'none' ? 0 : 1 };
    container.dataset.personMode = personMode;
    container.dataset.personLocation = personLocation;
    container.dataset.vehicleVisible = String(vehicleVisible);
    container.dataset.portraitPlace = placePerson?.stop.id ?? '';
    const portraitParent = vehicleVisible ? travelerPerson : placePerson?.person;
    if (portraitParent && portrait.parentElement !== portraitParent) portraitParent.append(portrait);
    else if (!portraitParent) portrait.remove();

    for (const label of contextMarkers) {
      const show = label.global ? zoom < 3.6 : drive?.stage === 'travel' && drive.route.id === label.route;
      label.element.style.display = show ? '' : 'none';
    }
    for (const item of markerItems) {
      const isCurrent = item.index === active;
      const isPerson = item === placePerson;
      const nearby = current.coords && Math.abs(item.stop.coords[0] - current.coords[0]) < .4 && Math.abs(item.stop.coords[1] - current.coords[1]) < .4;
      const routeEnd = drive?.stage === 'travel' && [drive.route.fromIndex, drive.route.toIndex].includes(item.index);
      const homeBase = current.frameWith === item.stop.id;
      item.element.classList.toggle('is-home-base', homeBase);
      item.element.classList.toggle('is-route-end', routeEnd);
      item.element.classList.toggle('has-person', isPerson);
      const show = homeBase || isPerson || routeEnd || isCurrent || (zoom > 7 && zoom < 13.5 && nearby && current.type !== 'travel');
      item.element.style.display = show ? '' : 'none';
      item.element.classList.toggle('is-current', isCurrent || isPerson);
    }
    if (route?.coordinates.length > 1) {
      const traveled = distanceAlong(route, amount);
      traveler.setLngLat(traveled.point);
      if (travelerMode !== route.mode) {
        travelerMode = route.mode;
        travelerElement.classList.toggle('is-driving', route.mode === 'drive');
        travelerElement.classList.toggle('is-visiting', route.mode === 'visit');
        if (route.mode === 'visit') travelerVehicle.innerHTML = '';
        else if (route.mode === 'flight') travelerVehicle.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(35 16 16)"><path d="M28 21v-3l-10-6V5a2 2 0 0 0-4 0v7L4 18v3l10-3v7l-3 2v2l5-1 5 1v-2l-3-2v-7Z" fill="#fffffe" stroke="#094067" stroke-width="1.3" stroke-linejoin="round"/><path d="M16 5v19" stroke="#3da9fc" stroke-width="2"/></g></svg>';
        else travelerVehicle.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="38" rx="19" ry="3" fill="#094067" opacity=".15"/><path d="m10 22 5-10h17l7 11v12H7V25z" fill="#3da9fc"/><path d="m17 15-4 8h21l-5-8z" fill="#d8eefe"/><path d="M23 15v8" stroke="#094067" stroke-width="2"/><path d="M7 26h32v7H7z" fill="#ef4565"/><path d="M8 30h5m20 0h5" stroke="#fffffe" stroke-width="3"/><circle cx="14" cy="35" r="5" fill="#094067"/><circle cx="33" cy="35" r="5" fill="#094067"/><circle cx="14" cy="35" r="2" fill="#90b4ce"/><circle cx="33" cy="35" r="2" fill="#90b4ce"/></svg>';
      }
      travelerElement.style.display = vehicleVisible ? '' : 'none';
      const quantized = Math.round(amount * 160) / 160;
      const key = `${route.id}:${quantized}`;
      if (geoSourceReady && key !== routeKey) {
        const tail = distanceAlong(route, quantized);
        const coordinates = [...route.coordinates.slice(0, tail.index + 1), tail.point];
        if (coordinates.length === 1) coordinates.push([...coordinates[0]]);
        updateRouteSource(lineFeature(coordinates));
        routeKey = key;
      }
      const screen = map.project(traveled.point);
      container.dataset.routePhase = travel?.stage ?? 'flight';
      container.dataset.routeProgress = amount.toFixed(4);
      container.dataset.carX = screen.x.toFixed(1);
      container.dataset.carY = screen.y.toFixed(1);
      diagnostics = { route: route.id, phase: travel?.phase ?? amount, stage: travel?.stage ?? 'flight', progress: amount, car: { x: screen.x, y: screen.y }, padding: focusPadding(stops[active]), zoom: map.getZoom(), marker: markerState };
    } else {
      travelerElement.style.display = 'none';
      if (geoSourceReady && routeKey !== 'none') { updateRouteSource(emptyCollection()); routeKey = 'none'; }
      container.dataset.routePhase = 'none';
      diagnostics = { route: null, zoom: map.getZoom(), marker: markerState };
    }
    if (currentIndex !== active) { currentIndex = active; container.dataset.activePlace = current.id; }
  }

  function cameraMatches(camera) {
    const center = map.getCenter();
    const longitudeError = Math.abs(((center.lng - camera.center[0] + 540) % 360) - 180);
    const bearingError = Math.abs(((map.getBearing() - camera.bearing + 540) % 360) - 180);
    const padding = map.getPadding();
    return longitudeError < 1e-5 && Math.abs(center.lat - camera.center[1]) < 1e-5 && Math.abs(map.getZoom() - camera.zoom) < .001
      && Math.abs(map.getPitch() - camera.pitch) < .001 && bearingError < .001
      && Object.entries(camera.padding).every(([side, amount]) => Math.abs(padding[side] - amount) < .1);
  }
  function settleCamera(camera, key, revision, attempt = 0) {
    cameraRetryFrame = null;
    if (destroyed || contextLost || revision !== cameraRevision || key !== lastCameraKey) return;
    if (!cameraMatches(camera)) {
      // A large Mercator→globe jump may initially use constraints from the old
      // projection. Reapply the same geographic target after MapLibre's frame.
      map.jumpTo(camera);
      detailVisibilityKey = '';
      updateDetailVisibility();
      updateMarkers();
      container.dataset.mapZoom = map.getZoom().toFixed(3);
    }
    container.dataset.cameraRetries = String(attempt + 1);
    const settled = cameraMatches(camera);
    container.dataset.cameraSettling = String(!settled && attempt < 3);
    if (!settled && attempt < 3) cameraRetryFrame = requestAnimationFrame(() => settleCamera(camera, key, revision, attempt + 1));
  }
  function renderFrame() {
    frame = null;
    if (destroyed || contextLost || !localReady || document.hidden) return;
    requestNearbyRegions();
    const camera = cameraAt(position);
    const cameraKey = [camera.center[0].toFixed(6), camera.center[1].toFixed(6), camera.zoom.toFixed(4), camera.pitch.toFixed(3), camera.bearing.toFixed(3), ...Object.values(camera.padding).map(v => v.toFixed(1))].join(':');
    if (cameraKey !== lastCameraKey) {
      const priorZoom = map.getZoom();
      cameraRevision++;
      if (cameraRetryFrame !== null) cancelAnimationFrame(cameraRetryFrame);
      cameraRetryFrame = null;
      container.dataset.cameraSettling = 'false';
      map.jumpTo(camera);
      lastCameraKey = cameraKey;
      // This is corrective validation, not an extra frame in the scroll path:
      // ordinary camera changes still apply synchronously above.
      if (!cameraMatches(camera) || (camera.zoom < 6 && Math.abs(priorZoom - camera.zoom) > 2)) {
        const revision = cameraRevision;
        container.dataset.cameraSettling = 'true';
        cameraRetryFrame = requestAnimationFrame(() => settleCamera(camera, cameraKey, revision));
      }
    }
    updateDetailVisibility();
    updateMarkers();
    container.dataset.mapZoom = map.getZoom().toFixed(3);
  }
  function schedule() { if (!destroyed && !contextLost && frame === null) frame = requestAnimationFrame(renderFrame); }
  // Detail is a small, finite set of local files, never a live tile provider.
  const atlas = { manifest: 'loading', requested: 1, active: 0, maxConcurrent: 0, loaded: [], failed: [] };
  let manifest = null, lastPrefetchIndex = -1;
  const regionStates = new Map();
  const queue = [];
  const detailLayerAnchor = 'life-route-shadow';
  const regionLayerGroups = [];
  let detailVisibilityKey = '';
  function updateDetailVisibility() {
    if (!manifest || !localReady || destroyed || contextLost) return;
    const key = `${lastCameraKey}:${regionLayerGroups.length}`;
    if (key === detailVisibilityKey) return;
    detailVisibilityKey = key;
    const zoom = map.getZoom();
    const center = map.getCenter();
    let boundary = null;
    const contained = (point, bounds) => {
      const dx = (bounds[2] - bounds[0]) * .005, dy = (bounds[3] - bounds[1]) * .005;
      return point[0] >= bounds[0] - dx && point[0] <= bounds[2] + dx && point[1] >= bounds[1] - dy && point[1] <= bounds[3] + dy;
    };
    const surfaceBoundary = () => {
      if (boundary) return boundary;
      boundary = [];
      const w = container.clientWidth, h = container.clientHeight;
      for (let i = 0; i < 3; i++) {
        const t = i / 3;
        for (const screen of [[w * t, 0], [w, h * t], [w * (1 - t), h], [0, h * (1 - t)]]) {
          try {
            const p = map.unproject(screen), q = map.project(p);
            if (Number.isFinite(p.lng) && Number.isFinite(p.lat) && Math.hypot(q.x - screen[0], q.y - screen[1]) < 3) boundary.push([((p.lng + 540) % 360) - 180, p.lat]);
          } catch { /* Outside the globe silhouette. */ }
        }
      }
      return boundary;
    };
    for (const region of manifest.regions) {
      if (!region.bounds) continue;
      const group = regionLayerGroups.find(group => group.id === region.id);
      if (!group) continue;
      let visible = zoom >= (region.minzoom ?? 7) && zoom < (region.maxzoom ?? 24) && contained([center.lng, center.lat], region.bounds);
      if (visible) { const points = surfaceBoundary(); visible = points.length >= 4 && points.every(point => contained(point, region.bounds)); }
      if (region.lod === 'detail') {
        if (visible !== group.visible) {
          group.visible = visible;
          group.fillVisible = visible;
          for (const layer of group.layers) if (map.getLayer(layer)) map.setLayoutProperty(layer, 'visibility', visible ? 'visible' : 'none');
        }
      } else if (visible !== group.fillVisible) {
        // Context lines may continue toward the horizon, but opaque clipping
        // rectangles only appear once their actual bounds cover the canvas.
        group.fillVisible = visible;
        for (const layer of group.fillLayers) if (map.getLayer(layer)) map.setLayoutProperty(layer, 'visibility', visible ? 'visible' : 'none');
      }
    }
  }
  function recordAtlasStatus() {
    container.dataset.atlasRequests = String(atlas.requested);
    container.dataset.atlasActive = String(atlas.active);
    container.dataset.atlasMaxConcurrent = String(atlas.maxConcurrent);
    container.dataset.atlasLoaded = atlas.loaded.join(',');
    container.dataset.atlasFailed = atlas.failed.join(',');
  }
  function reportReady() {
    if (contextLost || !countryReady) return;
    const fallback = countryFailed;
    container.dataset.mapState = fallback ? 'fallback' : 'ready';
    if (lastReportedFallback !== fallback) {
      lastReportedFallback = fallback;
      onReady({ fallback, local: true });
    }
  }
  function addRegion(region, data) {
    if (destroyed || map.getSource(`atlas-${region.id}`)) return;
    const source = `atlas-${region.id}`;
    map.addSource(source, {
      type: 'geojson', data, maxzoom: 16, tolerance: .5, buffer: 32,
      attribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a>',
    });
    const minzoom = region.minzoom ?? 7;
    const zoomRange = { minzoom };
    if (Number.isFinite(region.maxzoom)) zoomRange.maxzoom = region.maxzoom;
    const contextOnly = region.lod === 'context' || (region.stops ?? []).every(id => stops.find(stop => stop.id === id)?.type === 'travel');
    const priority = Number.isFinite(region.priority) ? region.priority : contextOnly ? 0 : 100;
    const nextGroup = regionLayerGroups
      .filter(group => group.priority > priority || (group.priority === priority && group.id.localeCompare(region.id) > 0))
      .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))[0];
    const anchor = nextGroup?.firstLayerId ?? detailLayerAnchor;
    const group = { id: region.id, priority, firstLayerId: `${source}-land`, layers: [], fillLayers: [], visible: region.lod !== 'detail', fillVisible: false };
    const add = layer => {
      const specification = { source, ...zoomRange, ...layer, layout: { ...layer.layout, visibility: group.visible && (layer.type !== 'fill' || group.fillVisible) ? 'visible' : 'none' } };
      if (Number.isFinite(specification.maxzoom) && specification.minzoom >= specification.maxzoom) return;
      map.addLayer(specification, map.getLayer(anchor) ? anchor : undefined);
      group.layers.push(specification.id);
      if (specification.type === 'fill') group.fillLayers.push(specification.id);
    };
    // Broad context stays below detail, regardless of request completion order.
    regionLayerGroups.push(group);
    add({ id: `${source}-land`, type: 'fill', filter: ['==', ['get', 'kind'], 'land'], paint: { 'fill-color': COLORS.land } });
    add({ id: `${source}-park`, type: 'fill', filter: ['==', ['get', 'kind'], 'park'], paint: { 'fill-color': COLORS.green, 'fill-opacity': .9 } });
    add({ id: `${source}-water`, type: 'fill', filter: ['==', ['get', 'kind'], 'water'], paint: { 'fill-color': COLORS.water } });
    add({ id: `${source}-boundary`, type: 'line', filter: ['==', ['get', 'kind'], 'boundary'], paint: { 'line-color': '#90b4ce', 'line-opacity': .55, 'line-width': 1 } });
    add({ id: `${source}-road-casing`, type: 'line', filter: ['==', ['get', 'kind'], 'road'], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#90b4ce', 'line-opacity': .65, 'line-width': ['interpolate', ['linear'], ['zoom'], 5, .75, 9, 1.8, 13, 3, 16, 6.5] } });
    add({ id: `${source}-roads`, type: 'line', filter: ['==', ['get', 'kind'], 'road'], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fffffe', 'line-opacity': .96, 'line-width': ['interpolate', ['linear'], ['zoom'], 5, .4, 9, .9, 13, 1.8, 16, 4] } });
    add({ id: `${source}-buildings`, type: 'fill', minzoom: Math.max(minzoom, 12), filter: ['==', ['get', 'kind'], 'building'], paint: { 'fill-color': '#90b4ce', 'fill-outline-color': '#90b4ce', 'fill-opacity': .85 } });
    updateDetailVisibility();
  }
  function pumpRegions() {
    if (destroyed || !localReady) return;
    while (atlas.active < 2 && queue.length) {
      const region = queue.shift();
      if (regionStates.get(region.id) !== 'queued') continue;
      regionStates.set(region.id, 'loading');
      atlas.active++;
      atlas.requested++;
      atlas.maxConcurrent = Math.max(atlas.maxConcurrent, atlas.active);
      recordAtlasStatus();
      const url = new URL(region.url, import.meta.url);
      // Guard the fixed local atlas contract even if a manifest is edited later.
      if (url.origin !== location.origin) { finishRegion(region, new Error('Atlas regions must be hosted with this page.')); continue; }
      fetch(url.href, { signal: abort.signal })
        .then(response => { if (!response.ok) throw new Error(`Local atlas ${region.id}: ${response.status}`); return response.json(); })
        .then(data => { if (!destroyed) addRegion(region, data); finishRegion(region); })
        .catch(error => finishRegion(region, error));
    }
  }
  function finishRegion(region, error) {
    atlas.active = Math.max(0, atlas.active - 1);
    if (destroyed) return;
    if (error) {
      regionStates.set(region.id, 'failed');
      atlas.failed.push(region.id);
      if (error.name !== 'AbortError') console.warn(`Local atlas detail unavailable: ${region.id}`, error.message);
    } else {
      regionStates.set(region.id, 'loaded');
      atlas.loaded.push(region.id);
    }
    recordAtlasStatus();
    pumpRegions();
  }
  function requestNearbyRegions() {
    if (!manifest || destroyed) return;
    const index = Math.round(position);
    if (index === lastPrefetchIndex) { pumpRegions(); return; }
    lastPrefetchIndex = index;
    const nearby = new Set(stops.slice(Math.max(0, index - 2), index + 3).flatMap(stop => [stop.id, stop.period].filter(Boolean)));
    // The hometown is prefetched while the opening globe is on screen.
    if (index < 3) nearby.add('hefei');
    for (const region of manifest.regions) {
      if ((region.stops ?? []).some(id => nearby.has(id)) && !regionStates.has(region.id)) {
        regionStates.set(region.id, 'queued'); queue.push(region);
      }
    }
    queue.sort((a, b) => {
      const distance = region => Math.min(...(region.stops ?? []).map(id => { const n = stops.findIndex(stop => stop.id === id); return n < 0 ? 999 : Math.abs(n - index); }));
      const context = region => region.lod === 'context' || (region.stops ?? []).every(id => stops.find(stop => stop.id === id)?.type === 'travel');
      const priority = region => Number.isFinite(region.priority) ? region.priority : context(region) ? 0 : 100;
      return distance(a) - distance(b) || Number(context(b)) - Number(context(a)) || priority(a) - priority(b) || a.id.localeCompare(b.id);
    });
    pumpRegions();
  }
  const manifestURL = new URL('./atlas/manifest.json?v=cpho-1', import.meta.url);
  fetch(manifestURL.href, { signal: abort.signal })
    .then(response => { if (!response.ok) throw new Error(`Local atlas manifest: ${response.status}`); return response.json(); })
    .then(data => {
      if (destroyed) return;
      if (!Array.isArray(data.regions)) throw new Error('Local atlas manifest has no regions.');
      manifest = data; atlas.manifest = 'loaded'; recordAtlasStatus(); requestNearbyRegions();
    })
    .catch(error => {
      if (destroyed || error.name === 'AbortError') return;
      atlas.manifest = 'failed'; recordAtlasStatus();
      console.warn('The local detail atlas is unavailable; the globe and stories remain usable.', error.message);
    });

  map.on('style.load', () => {
    if (destroyed) return;
    lastCameraKey = ''; driveFits.clear();
    map.setProjection({ type: 'globe' });
    // Flat cloud-white outside the globe: no luminous atmosphere or gradients.
    try { map.setSky({ 'sky-color': '#fffffe', 'horizon-color': '#fffffe', 'sky-horizon-blend': 0, 'horizon-fog-blend': 0, 'fog-color': '#fffffe', 'fog-ground-blend': 0, 'atmosphere-blend': 0 }); } catch { /* Optional sky styling. */ }
    geoSourceReady = false; addRouteLayers(); localReady = true;
    requestNearbyRegions(); schedule(); reportReady();
  });
  map.on('sourcedata', event => {
    if (destroyed || event.sourceId !== 'countries') return;
    if (event.sourceDataType === 'content' || event.tile?.state === 'loaded') {
      countryReady = true; countryFailed = false; clearTimeout(timeout); reportReady();
    }
  });
  map.on('error', event => {
    if (destroyed) return;
    container.dataset.mapLastError = event.error?.message ?? String(event.error ?? 'Local map source error');
    if (event.sourceId === 'countries') {
      countryFailed = true; container.dataset.mapState = 'fallback';
      onError(new Error('The local globe data could not load. The written journey remains available.'));
    }
  });
  map.on('webglcontextlost', () => {
    contextLost = true; container.dataset.mapState = 'fallback';
    if (cameraRetryFrame !== null) cancelAnimationFrame(cameraRetryFrame);
    cameraRetryFrame = null;
    if (frame !== null) cancelAnimationFrame(frame); frame = null;
    onError(new Error('The map graphics context was lost. The written journey remains available.'));
  });
  map.on('webglcontextrestored', () => { contextLost = false; lastReportedFallback = null; reportReady(); schedule(); });
  const timeout = setTimeout(() => {
    if (!destroyed && !countryReady) {
      countryFailed = true; container.dataset.mapState = 'fallback';
      onError(new Error('The local globe could not initialize. The written journey remains available.'));
    }
  }, 8000);
  recordAtlasStatus();

  const observer = new ResizeObserver(() => { if (!destroyed) { measureReadingInset(); driveFits.clear(); lastCameraKey = ''; map.resize(); schedule(); } });
  observer.observe(container);
  if (readingCard) observer.observe(readingCard);
  const periodContext = document.getElementById('period-context');
  if (periodContext) observer.observe(periodContext);
  function onVisibility() { if (!document.hidden) schedule(); }
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setProgress(value, { reducedMotion = false } = {}) {
      if (!Number.isFinite(value) || destroyed) return;
      const nearestStop = Math.round(value);
      position = clamp(Math.abs(value - nearestStop) <= .001 ? nearestStop : value, 0, stops.length - 1);
      motionReduced = reducedMotion;
      // app.js already runs in requestAnimationFrame; MapLibre coalesces its own
      // draws. Applying here removes an extra frame of scroll latency.
      if (localReady && !contextLost && !document.hidden) {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        renderFrame();
      }
      else schedule();
    },
    getView() {
      const view = structuredClone({ ...diagnostics, atlas });
      const route = routes.find(route => route.id === view.route);
      if (route) view.routeScreen = route.coordinates.map(point => { const q = map.project(point); return { x: q.x, y: q.y }; });
      const width = container.clientWidth, height = container.clientHeight;
      const center = map.getCenter();
      const sample = (x, y) => {
        try {
          const lngLat = map.unproject([x, y]);
          const point = map.project(lngLat);
          const finite = Number.isFinite(lngLat.lng) && Number.isFinite(lngLat.lat);
          // Globe pixels outside its silhouette unproject onto the horizon;
          // round-trip distance distinguishes those from actual earth pixels.
          const onSurface = finite && Math.hypot(point.x - x, point.y - y) < 3;
          const lng = ((lngLat.lng + 540) % 360) - 180;
          return { screen: [x, y], coords: finite ? [lng, lngLat.lat] : null, onSurface };
        } catch { return { screen: [x, y], coords: null, onSurface: false }; }
      };
      const corners = { topLeft: sample(0, 0), topRight: sample(width, 0), bottomRight: sample(width, height), bottomLeft: sample(0, height) };
      const boundary = [];
      for (let i = 0; i < 8; i++) {
        const t = i / 8;
        boundary.push(sample(width * t, 0), sample(width, height * t), sample(width * (1 - t), height), sample(0, height * (1 - t)));
      }
      const interior = [];
      for (let y = 1; y < 5; y++) for (let x = 1; x < 5; x++) interior.push(sample(width * x / 5, height * y / 5));
      const samples = [...boundary, ...interior];
      const bounds = map.getBounds();
      const viewportBounds = bounds ? [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()] : null;
      view.camera = {
        center: [center.lng, center.lat], zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing(), padding: map.getPadding(),
        position, viewport: { width, height, bounds: viewportBounds, corners, boundary, samples },
      };
      // Aliases keep offline atlas tooling simple without depending on UI state.
      view.viewportBounds = viewportBounds;
      view.viewportSamples = samples;
      const regions = (manifest?.regions ?? []).map(region => ({ id: region.id, bounds: region.bounds, lod: region.lod, priority: region.priority, minzoom: region.minzoom ?? 7, maxzoom: region.maxzoom ?? 24, visible: (regionLayerGroups.find(group => group.id === region.id)?.fillVisible ?? false) && map.getZoom() >= (region.minzoom ?? 7) && map.getZoom() < (region.maxzoom ?? 24), state: regionStates.get(region.id) ?? 'idle' }));
      const surface = samples.filter(point => point.onSurface);
      const contained = (coords, bounds) => bounds && coords && coords[0] >= bounds[0] && coords[0] <= bounds[2] && coords[1] >= bounds[1] && coords[1] <= bounds[3];
      const uncovered = surface.filter(point => !regions.some(region => region.state === 'loaded' && region.visible && map.getZoom() >= region.minzoom && map.getZoom() < region.maxzoom && contained(point.coords, region.bounds)));
      view.coverage = { surfaceSamples: surface.length, coveredSamples: surface.length - uncovered.length, uncovered, regions };
      return view;
    },
    resize() { if (!destroyed) { measureReadingInset(); driveFits.clear(); lastCameraKey = ''; map.resize(); schedule(); } },
    destroy() {
      destroyed = true;
      abort.abort();
      clearTimeout(timeout);
      if (routeUpdateTimer) clearTimeout(routeUpdateTimer);
      if (cameraRetryFrame !== null) cancelAnimationFrame(cameraRetryFrame);
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      markerItems.forEach(item => item.marker.remove());
      contextMarkers.forEach(item => item.marker.remove());
      traveler.remove();
      map.remove();
    },
  };
}
