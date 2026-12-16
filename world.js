// The earth beneath the story: MapLibre GL JS + OpenStreetMap / OpenFreeMap.
// Scroll owns the camera. No wheel, drag, or touch handlers intercept the page.
const COLORS = {
  paper: '#eeeade', water: '#c5d5cf', land: '#eeebdf', green: '#d6dfc8',
  forest: '#bdcdaa', line: '#aab6a2', ink: '#344e44', route: '#b55d3e',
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

function interpolateLine(coordinates, amount) {
  if (coordinates.length < 2) return coordinates;
  const index = clamp(amount, 0, 1) * (coordinates.length - 1);
  const whole = Math.floor(index);
  const points = coordinates.slice(0, whole + 1);
  if (whole < coordinates.length - 1) {
    points.push([angularMix(coordinates[whole][0], coordinates[whole + 1][0], index - whole), mix(coordinates[whole][1], coordinates[whole + 1][1], index - whole)]);
  }
  if (points.length === 1) points.push([...points[0]]);
  return points;
}

function styledAtlas(style) {
  const result = structuredClone(style);
  // Preserve provider-supplied attribution and source URLs.
  result.projection = { type: 'globe' };
  result.layers = result.layers.filter(layer => !layer.id.includes('shield') && !layer.id.includes('railway') && !layer.id.startsWith('airport'));
  for (const layer of result.layers) {
    layer.paint ??= {};
    const id = layer.id;
    if (layer.type === 'background') layer.paint['background-color'] = COLORS.land;
    if (layer.type === 'fill') {
      if (id.includes('water')) layer.paint['fill-color'] = COLORS.water;
      else if (id.includes('park') || id.includes('wood')) layer.paint['fill-color'] = id.includes('wood') ? COLORS.forest : COLORS.green;
      else if (id.includes('building')) { layer.paint['fill-color'] = '#d3c9b4'; layer.paint['fill-outline-color'] = '#c6baa1'; }
      else if (id.includes('residential')) layer.paint['fill-color'] = '#e8e4d7';
      else layer.paint['fill-color'] = '#e3e7d8';
    }
    if (layer.type === 'line') {
      if (id.includes('water')) layer.paint['line-color'] = '#b6ccc4';
      else if (id.includes('boundary')) { layer.paint['line-color'] = '#a1af99'; layer.paint['line-opacity'] = .55; }
      else if (id.includes('casing')) layer.paint['line-color'] = '#d1c9b5';
      else if (id.includes('motorway') || id.includes('major')) layer.paint['line-color'] = '#d8b986';
      else layer.paint['line-color'] = '#faf6eb';
    }
    if (layer.type === 'symbol') {
      layer.paint['text-color'] = '#6a7c68';
      layer.paint['text-halo-color'] = '#f4f0e4';
      layer.paint['text-halo-width'] = 1.3;
      if (id.includes('country')) layer.paint['text-color'] = '#7f9077';
      if (id.includes('highway')) layer.minzoom = Math.max(layer.minzoom ?? 0, 13);
    }
  }
  return result;
}

const fallbackStyle = {
  version: 8,
  projection: { type: 'globe' },
  sources: { countries: { type: 'geojson', data: new URL('./world-fallback.geojson', import.meta.url).href, attribution: 'Natural Earth · Public domain' } },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': COLORS.water } },
    { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': COLORS.land } },
    { id: 'borders', type: 'line', source: 'countries', paint: { 'line-color': '#a6b69e', 'line-opacity': .6, 'line-width': .6 } },
  ],
};

function installPresentation() {
  if (document.getElementById('journey-map-presentation')) return;
  const style = document.createElement('style');
  style.id = 'journey-map-presentation';
  style.textContent = `
    .journey-place-marker { color:#344e44; pointer-events:none; text-align:center; font-family:'DM Sans',system-ui,sans-serif; }
    .journey-place-marker .place-dot { display:block; width:11px; height:11px; border-radius:50%; background:#f8f1dc; border:2px solid #a45c3e; box-shadow:0 0 0 5px #b55d3e17; margin:0 auto 8px; }
    .journey-place-marker.is-current .place-dot { width:14px; height:14px; background:#b55d3e; border-color:#fbefd6; box-shadow:0 0 0 8px #b55d3e1c; }
    .journey-place-marker .place-label { display:block; background:#f5f0e3f0; padding:7px 10px; border:1px solid #b8bda178; border-radius:4px; font-size:10px; font-weight:600; box-shadow:0 3px 12px #344e440a; max-width:230px; }
    .journey-place-marker .place-label small { display:block; font-weight:400; color:#7a846d; font-size:9px; margin-top:4px; }
    .journey-traveler { display:grid; place-items:center; width:34px; height:34px; border:1px solid #e3ceae; border-radius:50%; background:#fff5df; color:#a75133; font-size:21px; box-shadow:0 3px 15px #344e441c; pointer-events:none; }
    .journey-traveler.is-driving { width:48px;height:48px;background:#fff5e7ed;border-color:#d6b68b;box-shadow:0 3px 15px #344e4433;z-index:3; }
    .journey-traveler.is-driving svg { width:41px;height:41px; }
    .journey-place-marker.is-route-end .place-label { max-width:140px;white-space:normal;line-height:1.5; }
    @media(max-width:760px){.journey-place-marker.is-route-end .place-label{max-width:110px}}
    .maplibregl-canvas { outline:none; }
    .maplibregl-ctrl-attrib { font-family:system-ui,sans-serif!important; font-size:10px!important; background:#f4f1e8e8!important; color:#536b5d!important; }
    .maplibregl-ctrl-bottom-right { max-width:calc(100% - 15px); }
    .maplibregl-ctrl-attrib a { color:#536b5d!important; }
    @media(max-width:760px) { .journey-place-marker .place-label{max-width:175px;font-size:9px;padding:6px 8px}.maplibregl-ctrl-attrib{font-size:9px!important}.journey-traveler{width:30px;height:30px;font-size:18px} }
  `;
  document.head.append(style);
}

export function createWorld({ container, stops = [], onReady = () => {}, onError = () => {} }) {
  const ML = globalThis.maplibregl;
  if (!ML?.Map) throw new Error('MapLibre did not load. The written journey remains available.');
  if (!stops.length) throw new Error('The geographic journey needs at least one stop.');
  installPresentation();
  const first = stops[0];
  container.dataset.mapState = 'loading';
  const map = new ML.Map({
    container,
    style: fallbackStyle,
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
  map.getCanvas().setAttribute('aria-hidden', 'true');
  map.getCanvas().removeAttribute('tabindex');
  let destroyed = false, localReady = false, networkStyle = false, networkDataReady = false, contextLost = false, lastReportedFallback = null;
  let position = 0, motionReduced = false, frame = null, currentIndex = -1, routeKey = '';
  let geoSourceReady = false;
  const markerItems = [];
  const abort = new AbortController();
  const routeStops = stops.map((stop, index) => ({ ...stop, index })).filter(stop => stop.type === 'travel' || stop.route);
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
  travelerElement.textContent = '✈';
  let travelerMode = 'flight';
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
    element.append(dot, label);
    const marker = new ML.Marker({ element, anchor: 'top', offset: [0, -5] }).setLngLat(stop.coords).addTo(map);
    markerItems.push({ index, stop, element, marker });
  });

  function addRouteLayers() {
    if (map.getSource('life-routes')) return;
    map.addSource('life-routes', { type: 'geojson', data: { type: 'FeatureCollection', features: routes.filter(r => r.coordinates.length > 1).map(r => lineFeature(r.coordinates)) } });
    map.addSource('life-progress', { type: 'geojson', data: emptyCollection() });
    map.addLayer({ id: 'life-route-shadow', type: 'line', source: 'life-routes', paint: { 'line-color': '#fff6e0', 'line-width': 4.5, 'line-opacity': .75 } });
    map.addLayer({ id: 'life-route-guide', type: 'line', source: 'life-routes', paint: { 'line-color': '#b08c63', 'line-width': 1.5, 'line-opacity': .5, 'line-dasharray': [2, 3] } });
    map.addLayer({ id: 'life-route-active-casing', type: 'line', source: 'life-progress', paint: { 'line-color': '#fff4da', 'line-width': 6, 'line-opacity': .9 } });
    map.addLayer({ id: 'life-route-active', type: 'line', source: 'life-progress', paint: { 'line-color': COLORS.route, 'line-width': 2.6, 'line-opacity': .95 } });
    geoSourceReady = true;
    routeKey = '';
  }

  const driveFits = new Map();
  let lastCameraKey = '', lastRouteUpdate = 0, routeUpdateTimer = null, pendingRouteData = null, diagnostics = {};
  function focusPadding(stop) {
    const width = container.clientWidth, height = container.clientHeight;
    return width < 760
      ? { left: 18, right: 18, top: 132, bottom: height * .45 }
      : { left: stop.type === 'intro' ? width * .37 : 28, right: stop.type === 'intro' ? 28 : width * .35, top: 80, bottom: 70 };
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
    const route = routes.find(r => r.mode === 'drive' && r.coordinates.length > 1 && Math.abs(value - r.index) <= 1.001);
    if (!route) return null;
    const phase = clamp((value - route.index + 1) / 2, 0, 1);
    return { route, phase, amount: ease(clamp((phase - .2) / .6, 0, 1)), stage: phase < .2 ? 'depart' : phase > .8 ? 'arrive' : 'travel' };
  }
  function driveOverview(route) {
    const width = container.clientWidth, height = container.clientHeight;
    const key = `${route.id}:${width}:${height}`;
    if (driveFits.has(key)) return driveFits.get(key);
    const bounds = new ML.LngLatBounds();
    route.coordinates.forEach(point => bounds.extend(point));
    const padding = focusPadding(route);
    const margin = width < 760 ? 41 : 64;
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
  function driveCamera(state) {
    const { route, phase } = state;
    const from = stops[route.index - 1], to = stops[route.index + 1];
    const overview = driveOverview(route);
    const interpolateCenter = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    if (phase < .2) {
      const zoomT = ease(clamp(phase / .12, 0, 1));
      const panT = ease(clamp((phase - .10) / .10, 0, 1));
      return { ...overview, center: interpolateCenter(from.coords, overview.center, panT), zoom: mix(from.zoom, overview.zoom, zoomT), pitch: mix(from.pitch ?? 0, 0, zoomT), bearing: angularMix(from.bearing ?? 0, 0, zoomT) };
    }
    if (phase > .8) {
      const panT = ease(clamp((phase - .8) / .1, 0, 1));
      const zoomT = ease(clamp((phase - .9) / .1, 0, 1));
      return { ...overview, center: interpolateCenter(overview.center, to.coords, panT), zoom: mix(overview.zoom, to.zoom, zoomT), pitch: mix(0, to.pitch ?? 0, zoomT), bearing: angularMix(0, to.bearing ?? 0, zoomT) };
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
    const lower = Math.floor(value), upper = Math.min(lower + 1, stops.length - 1);
    const a = stops[lower], b = stops[upper];
    const rawT = value - lower;
    let t = motionReduced ? (rawT < .5 ? 0 : 1) : ease(rawT);
    let centerT = t, zoomT = t;
    const distance = Math.hypot(((b.coords[0] - a.coords[0] + 540) % 360) - 180, b.coords[1] - a.coords[1]);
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
      ? greatCircle(a.coords, b.coords, centerT)
      : [angularMix(a.coords[0], b.coords[0], centerT), mix(a.coords[1], b.coords[1], centerT)];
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
    const activeDrive = driveAt(position);
    for (const item of markerItems) {
      const isCurrent = item.index === active;
      // School labels stay readable by showing only the stop in focus at street scale.
      const nearby = current.coords && Math.abs(item.stop.coords[0] - current.coords[0]) < .4 && Math.abs(item.stop.coords[1] - current.coords[1]) < .4;
      const routeEnd = activeDrive?.stage === 'travel' && Math.abs(item.index - activeDrive.route.index) === 1;
      item.element.classList.toggle('is-route-end', routeEnd);
      const show = routeEnd || isCurrent || (zoom > 7 && zoom < 13.5 && nearby && current.type !== 'travel');
      item.element.style.display = show ? '' : 'none';
      item.element.classList.toggle('is-current', isCurrent);
    }
    const drive = driveAt(position);
    const route = drive?.route ?? routes.find(r => Math.abs(position - r.index) < 1);
    if (route?.coordinates.length > 1) {
      const amount = drive ? drive.amount : clamp((position - route.index + 1) / 2, 0, 1);
      const traveled = distanceAlong(route, amount);
      traveler.setLngLat(traveled.point);
      if (travelerMode !== route.mode) {
        travelerMode = route.mode;
        travelerElement.classList.toggle('is-driving', route.mode === 'drive');
        if (route.mode === 'flight') travelerElement.textContent = '✈';
        else travelerElement.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="38" rx="19" ry="3" fill="#34463c" opacity=".15"/><path d="m10 22 5-10h17l7 11v12H7V25z" fill="#b95f3e"/><path d="m17 15-4 8h21l-5-8z" fill="#e5eee1"/><path d="M23 15v8" stroke="#7d4935" stroke-width="2"/><path d="M7 26h32v7H7z" fill="#cd7950"/><path d="M8 30h5m20 0h5" stroke="#fff0bf" stroke-width="3"/><circle cx="14" cy="35" r="5" fill="#34463c"/><circle cx="33" cy="35" r="5" fill="#34463c"/><circle cx="14" cy="35" r="2" fill="#d9d3ba"/><circle cx="33" cy="35" r="2" fill="#d9d3ba"/></svg>';
      }
      travelerElement.style.display = '';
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
      container.dataset.routePhase = drive?.stage ?? 'flight';
      container.dataset.routeProgress = amount.toFixed(4);
      container.dataset.carX = screen.x.toFixed(1);
      container.dataset.carY = screen.y.toFixed(1);
      diagnostics = { route: route.id, phase: drive?.phase ?? amount, stage: drive?.stage ?? 'flight', progress: amount, car: { x: screen.x, y: screen.y }, padding: focusPadding(stops[active]), zoom: map.getZoom() };
    } else {
      travelerElement.style.display = 'none';
      if (geoSourceReady && routeKey !== 'none') { updateRouteSource(emptyCollection()); routeKey = 'none'; }
      container.dataset.routePhase = 'none';
      diagnostics = { route: null, zoom: map.getZoom() };
    }
    if (currentIndex !== active) { currentIndex = active; container.dataset.activePlace = current.id; }
  }

  function renderFrame() {
    frame = null;
    if (destroyed || contextLost || !localReady || document.hidden) return;
    const camera = cameraAt(position);
    const cameraKey = [camera.center[0].toFixed(6), camera.center[1].toFixed(6), camera.zoom.toFixed(4), camera.pitch.toFixed(3), camera.bearing.toFixed(3), ...Object.values(camera.padding).map(v => v.toFixed(1))].join(':');
    if (cameraKey !== lastCameraKey) { map.jumpTo(camera); lastCameraKey = cameraKey; }
    updateMarkers();
    container.dataset.mapZoom = map.getZoom().toFixed(3);
  }
  function schedule() { if (!destroyed && !contextLost && frame === null) frame = requestAnimationFrame(renderFrame); }
  function reportReady() {
    if (contextLost) return;
    const fallback = !networkStyle || !networkDataReady;
    container.dataset.mapState = fallback ? 'fallback' : 'ready';
    if (lastReportedFallback !== fallback) { lastReportedFallback = fallback; onReady({ fallback }); }
  }
  map.on('style.load', () => {
    if (destroyed) return;
    lastCameraKey = '';
    driveFits.clear();
    map.setProjection({ type: 'globe' });
    try {
      map.setSky({ 'sky-color': '#f1eee4', 'horizon-color': '#d9e2d3', 'sky-horizon-blend': .6, 'horizon-fog-blend': .65, 'fog-color': '#e1e8da', 'fog-ground-blend': .5, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, .8, 4, .1, 8, 0] });
    } catch { /* The geographic renderer remains usable without atmosphere. */ }
    geoSourceReady = false;
    addRouteLayers();
    localReady = true;
    schedule();
    reportReady();

  });
  let sourceFailures = 0;
  let warnedUpgrade = false;
  function warnUpgrade(message, error) {
    if (warnedUpgrade) return;
    warnedUpgrade = true;
    console.warn(message, error?.message ?? error ?? '');
  }
  function useLocalAtlas(error) {
    if (destroyed || !networkStyle) return;
    networkStyle = false;
    networkDataReady = false;
    sourceFailures = 0;
    geoSourceReady = false;
    warnUpgrade('Street detail could not finish loading; using the local atlas.', error);
    map.setStyle(fallbackStyle, { diff: false });
    reportReady();
  }
  map.on('sourcedata', event => {
    if (destroyed || !networkStyle || event.sourceId !== 'openmaptiles') return;
    // The style JSON is not enough: wait for a usable vector source.
    if (event.tile?.state === 'loaded') {
      networkDataReady = true;
      clearTimeout(timeout);
      reportReady();
    }
  });
  map.on('error', event => {
    if (destroyed) return;
    const message = event.error?.message ?? String(event.error ?? 'Map source error');
    container.dataset.mapLastError = message;
    sourceFailures += 1;
    const url = event.error?.url ?? '';
    const metadataFailure = event.sourceId === 'openmaptiles' && /(?:tilejson|tiles\.openfreemap\.org\/planet(?:[?\s]|$))/i.test(`${url} ${message}`);
    if (networkStyle && (metadataFailure || sourceFailures > 12)) useLocalAtlas(event.error);
  });
  map.on('webglcontextlost', () => {
    contextLost = true;
    container.dataset.mapState = 'fallback';
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    onError(new Error('The map graphics context was lost. The written journey remains available.'));
  });
  map.on('webglcontextrestored', () => {
    contextLost = false;
    lastReportedFallback = null;
    reportReady();
    schedule();
  });

  const timeout = setTimeout(() => {
    if (destroyed) return;
    abort.abort();
    if (!localReady) onError(new Error('The geographic map could not initialize. The written journey is still available.'));
    else if (networkStyle && !networkDataReady) useLocalAtlas(new Error('The detailed map source did not become ready in time.'));
    else if (!networkStyle) reportReady();
  }, 18000);

  // The local country geometry loads first. Street detail is an optional network upgrade.
  fetch('https://tiles.openfreemap.org/styles/positron', { signal: abort.signal })
    .then(response => { if (!response.ok) throw new Error(`Map style returned ${response.status}`); return response.json(); })
    .then(style => {
      if (destroyed) return;
      const apply = () => {
        if (destroyed) return;
        networkStyle = true;
        networkDataReady = false;
        geoSourceReady = false;
        sourceFailures = 0;
        // Rebuild rather than diff: successful style diffs emit styledata but
        // not style.load, leaving our route layers and readiness state stale.
        map.setStyle(styledAtlas(style), { diff: false });
      };
      if (localReady) apply(); else map.once('load', apply);
    })
    .catch(error => {
      if (destroyed || error.name === 'AbortError') return;
      networkStyle = false;
      networkDataReady = false;
      warnUpgrade('Street detail could not be enabled; using the local atlas.', error);
      container.dataset.mapState = 'fallback';
      if (localReady) reportReady();
    });

  const observer = new ResizeObserver(() => { if (!destroyed) { driveFits.clear(); lastCameraKey = ''; map.resize(); schedule(); } });
  observer.observe(container);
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
      const view = structuredClone(diagnostics);
      const route = routes.find(route => route.id === view.route);
      if (route) view.routeScreen = route.coordinates.map(point => { const q = map.project(point); return { x: q.x, y: q.y }; });
      return view;
    },
    resize() { if (!destroyed) { driveFits.clear(); lastCameraKey = ''; map.resize(); schedule(); } },
    destroy() {
      destroyed = true;
      abort.abort();
      clearTimeout(timeout);
      if (routeUpdateTimer) clearTimeout(routeUpdateTimer);
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      markerItems.forEach(item => item.marker.remove());
      traveler.remove();
      map.remove();
    },
  };
}
