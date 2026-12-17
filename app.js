import { journeyStops as stops, projects } from './content.js?v=cpho-1';
import { placePhotos } from './place-photos.js?v=cpho-1';
import { publications } from './publications.js?v=catalog-1';
import { publicationStages, publicationGroups, stageCatalog } from './publication-view.js?v=catalog-1';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const external = (url, label, className = 'text-link') => `<a class="${className}" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}${icon('external')}</a>`;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motionQuery.matches;
let map = null;
let activeIndex = -1;
let frame = null;
let anchors = [];
let holds = [];
let returnFocus = null;
let modalReturnHash = '#intro';
let closingFromNavigation = false;
let userNavigated = false;
const initialDestination = location.hash.slice(1);
for (const eventName of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
  window.addEventListener(eventName, () => { userNavigated = true; }, { once: true, passive: true });
}
const dialog = $('#story-dialog');
const modalIDs = new Set(['research', 'research-ustc', 'research-brown', 'research-ornl', 'projects', 'about', ...Object.keys(placePhotos).map(id => `photo-${id}`)]);
const stopIndex = new Map(stops.map((stop, i) => [stop.id, i]));

function projectEntry(project) {
  return `<article class="project-entry"><span class="project-symbol">${icon(project.icon)}</span><div><div class="project-top"><a class="project-name" href="${project.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(project.name)}</a><span class="project-category">${escapeHTML(project.category)}</span></div><p class="project-description">${escapeHTML(project.description)}</p><div class="project-links">${external(project.url, 'Explore', '')}${external(project.source, 'Source', '')}</div></div></article>`;
}
function inlineWork(stop) {
  const stagePapers = stop.researchStage === false ? [] : publications.filter(paper => paper.stage === (stop.researchStage || stop.id));
  const selectedProjects = (stop.projects || []).map(id => projects.find(p => p.id === id)).filter(Boolean);
  const facts = stop.facts?.length ? `<ul class="step-facts">${stop.facts.map(f => `<li>${escapeHTML(f)}</li>`).join('')}</ul>` : '';
  let research = '';
  if (stagePapers.length) {
    research = `<section class="stage-research" aria-label="${escapeHTML(stop.label)} publications"><h3 class="stage-research-heading">Research & publications <span>${stagePapers.length}</span></h3>${publicationGroups(stagePapers)}</section>`;
  }
  const apps = selectedProjects.length ? `<div class="inline-work">${selectedProjects.map(p => `<a class="inline-work-link" href="${p.url}" target="_blank" rel="noopener noreferrer"><span class="work-type">${escapeHTML(p.category)}</span><span class="work-name">${escapeHTML(p.name)}</span>${icon('external')}</a>`).join('')}</div>` : '';
  return facts + research + apps;
}
function actions(stop) {
  if (stop.researchStage === 'ustc') return '<button class="text-link" data-open="research-ustc">USTC publication list '+icon('arrow')+'</button>'+external('./file/cv_resume/cv_lding.pdf', 'The full CV');
  if (stop.id === 'brown') return '<button class="text-link" data-open="research-brown">Brown publication list '+icon('arrow')+'</button>';
  if (stop.id === 'ornl') return '<button class="text-link" data-open="research-ornl">All research & publications '+icon('arrow')+'</button>';
  if (stop.id === 'playground') return '<button class="text-link" data-open="projects">All 8 apps '+icon('arrow')+'</button>'+external('https://www.youtube.com/@ljding0','Find me on YouTube');
  if (stop.id === 'horizon') return '<button class="primary-button" data-open="projects">Explore what I make '+icon('arrow')+'</button>';
  return '';
}
function photoCredit(photo) {
  const license = photo.license === 'Source website' ? 'Rights retained by publisher' : photo.licenseUrl ? external(photo.licenseUrl, photo.license, '') : escapeHTML(photo.license);
  return `<span class="photo-credit">${external(photo.sourceUrl, `${photo.license === 'Source website' ? 'Source' : 'Photo'}: ${photo.author}`, '')} · ${license} · ${escapeHTML(photo.changesLabel || 'WebP copy')}</span>`;
}
function photoInfo(photo, id) {
  return `<div class="photo-info"><button class="photo-info-toggle" type="button" aria-label="Photo caption and credits" aria-expanded="false" aria-controls="photo-info-${escapeHTML(id)}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></svg></button><div class="photo-info-panel" id="photo-info-${escapeHTML(id)}" hidden><p>${escapeHTML(photo.caption)}</p>${photoCredit(photo)}</div></div>`;
}
function setupPhotoInfo(root) {
  root.querySelectorAll('.photo-info').forEach(info => {
    const button = info.querySelector('.photo-info-toggle');
    const panel = info.querySelector('.photo-info-panel');
    let pinned = false;
    const show = visible => { panel.hidden = !visible; button.setAttribute('aria-expanded', String(visible)); info.dataset.open = String(visible); };
    info.addEventListener('mouseenter', () => show(true));
    info.addEventListener('mouseleave', () => { if (!pinned && !info.contains(document.activeElement)) show(false); });
    info.addEventListener('focusin', () => show(true));
    info.addEventListener('focusout', () => queueMicrotask(() => { if (!pinned && !info.contains(document.activeElement) && !info.matches(':hover')) show(false); }));
    button.addEventListener('click', () => { pinned = !pinned; show(pinned); });
    info.addEventListener('photo-info-close', () => { pinned = false; show(false); });
    info.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); event.stopPropagation(); pinned = false; button.focus({ preventScroll: true }); show(false); }
    });
  });
}
function placePhoto(stop) {
  const photo = placePhotos[stop.id];
  if (!photo) return '';
  return `<figure class="place-photo"><div class="photo-frame"><button class="place-photo-open" type="button" data-open="photo-${escapeHTML(stop.id)}" aria-label="Enlarge photo: ${escapeHTML(photo.caption)}"><img src="${escapeHTML(photo.path)}" width="${photo.width}" height="${photo.height}" alt="${escapeHTML(photo.alt)}" loading="lazy" decoding="async" style="${photo.position ? `object-position:${escapeHTML(photo.position)};` : ''}${photo.preserveFrame ? `aspect-ratio:${photo.width}/${photo.height};` : ''}"><span class="photo-enlarge" aria-hidden="true">${icon('external')}</span></button>${photoInfo(photo, stop.id)}</div></figure>`;
}
const majorStops = stops.filter(stop => !stop.period || stop.period === stop.id);
function renderStep(stop, i) {
  const chapterNumber = majorStops.findIndex(chapter => chapter.id === (stop.period || stop.id));
  if (stop.type === 'intro') return `<section class="journey-step step-hero" id="${stop.id}" data-period="${stop.period || ''}" data-id="${stop.id}" data-index="${i}" aria-labelledby="title-${stop.id}"><div class="story-card hero-card"><h1 class="hero-title" id="title-${stop.id}">Life is an<br><em>adventure.</em></h1><p class="hero-description">I’m Lijie — exploring physics, code, and the places in between.</p><div class="hero-actions"><button class="primary-button" data-jump="hefei">Follow the journey ${icon('arrow')}</button><a class="text-link" href="#ornl" data-jump="ornl">What I’m doing now ${icon('external')}</a></div></div></section>`;
  const travel = stop.type === 'travel';
  const endpoints = stop.id === 'flight' ? ['Hefei', 'Providence'] : stop.id === 'drive-nyc' ? ['Providence', 'Goldman Sachs, NYC'] : ['Goldman Sachs, NYC', 'Oak Ridge National Laboratory'];
  return `<section class="journey-step ${travel ? 'step-travel' : ''} ${stop.interlude ? 'step-interlude' : ''} ${stop.type === 'outro' ? 'step-outro' : ''} step-${stop.id}" id="${stop.id}" data-period="${stop.period || ''}" data-id="${stop.id}" data-index="${i}" aria-labelledby="title-${stop.id}"><div class="story-card"><p class="step-eyebrow"><span class="step-number">${String(chapterNumber).padStart(2, '0')} / ${String(majorStops.length - 1).padStart(2, '0')}</span><span>${escapeHTML((stop.eyebrow || stop.type).replace(/^\d+\s*\/\s*/, ''))}</span></p><p class="step-location">${icon('pin')}<span>${escapeHTML(stop.label)}</span><span class="step-date">${escapeHTML(stop.date)}</span></p><h2 class="step-title" id="title-${stop.id}">${escapeHTML(stop.title)}</h2>${placePhoto(stop)}${travel ? `<div class="travel-route"><span>${endpoints[0]}</span><span class="travel-line">${icon(stop.id === 'flight' ? 'plane' : 'car')}</span><span>${endpoints[1]}</span></div>` : ''}<p class="step-copy">${escapeHTML(stop.body)}</p>${stop.secondary ? `<p class="step-secondary">${escapeHTML(stop.secondary)}</p>` : ''}<div class="step-details">${inlineWork(stop)}</div><div class="step-actions">${actions(stop)}</div></div></section>`;
}
$('#journey-steps').innerHTML = stops.map(renderStep).join('');
setupPhotoInfo($('#journey-steps'));
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.photo-info')) document.querySelectorAll('.photo-info[data-open="true"]').forEach(info => info.dispatchEvent(new Event('photo-info-close')));
});
const sections = [...document.querySelectorAll('.journey-step')];
const navStops = ['intro', 'hefei', 'ustc', 'brown', 'finance', 'ornl', 'playground', 'horizon'];
$('#chapter-nav').innerHTML = navStops.map(id => {
  const stop = stops[stopIndex.get(id)];
  return `<li><a class="chapter-dot" href="#${id}" data-jump="${id}" aria-label="${escapeHTML(stop.label)}"><span class="chapter-dot-marker"></span><span class="chapter-dot-label">${escapeHTML(stop.label)}</span></a></li>`;
}).join('');
const progressBar = $('#journey-progress');
progressBar.setAttribute('role', 'progressbar');
progressBar.setAttribute('aria-label', 'Journey progress');
progressBar.setAttribute('aria-valuemin', '0');
progressBar.setAttribute('aria-valuemax', '100');

function measure() {
  const mobile = innerWidth <= 760;
  const measurements = sections.map(section => {
    const top = section.getBoundingClientRect().top + scrollY;
    const card = section.querySelector('.story-card');
    const cardTop = card.getBoundingClientRect().top + scrollY;
    const arrive = Math.max(0, Math.min(top + section.offsetHeight * .45 - innerHeight * .48, cardTop - innerHeight * (mobile ? (section.dataset.period ? .65 : .55) : .22)));
    const hold = Math.max(arrive, cardTop + card.offsetHeight - innerHeight * (mobile ? .75 : .68));
    return { arrive, hold };
  });
  anchors = measurements.map(item => item.arrive);
  holds = measurements.map(item => item.hold);
  sections.forEach((section, i) => {
    section.dataset.scrollStart = anchors[i];
    section.dataset.scrollEnd = holds[i];
  });
  schedule();
}
function updateJourney() {
  frame = null;
  if (!anchors.length) return;
  const y = scrollY;
  let from = 0;
  while (from < anchors.length - 1 && y >= anchors[from + 1]) from++;
  const next = Math.min(from + 1, stops.length - 1);
  const t = next === from ? 0 : Math.max(0, Math.min(1, (y - holds[from]) / Math.max(1, anchors[next] - holds[from])));
  const position = Math.min(stops.length - 1, from + t);
  const index = Math.min(stops.length - 1, Math.round(position));
  const stop = stops[index];
  const ratio = position / (stops.length - 1);
  progressBar.style.width = `${ratio * 100}%`;
  progressBar.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
  document.documentElement.style.setProperty('--journey-progress', ratio);
  if (index !== activeIndex) {
    activeIndex = index;
    document.body.dataset.scene = stop.id;
    document.body.dataset.mode = stop.type;
    sections.forEach((section, n) => {
      section.classList.toggle('is-active', n === index);
      section.classList.toggle('is-past', n < index);
    });
    const navIndex = [...navStops].reverse().find(id => stopIndex.get(id) <= index) || 'intro';
    document.querySelectorAll('#chapter-nav [data-jump]').forEach(link => {
      if (link.dataset.jump === navIndex) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
    });
    const period = stops[stopIndex.get(stop.period)];
    const periodContext = $('#period-context');
    periodContext.hidden = !period;
    document.body.dataset.period = period?.id || '';
    if (period) {
      $('#period-name').innerHTML = `${escapeHTML(period.label)}${period.periodKind ? `<span class="period-kind"> · ${escapeHTML(period.periodKind)}</span>` : ''}`;
      $('#period-dates').textContent = period.date;
      $('#period-events').innerHTML = stops.filter(item => item.period === period.id && item.periodNav !== false).map(item => `<a href="#${item.id}" data-jump="${item.id}"${item.id === (stop.periodEvent || stop.id) ? ' aria-current="step"' : ''}>${escapeHTML(item.eventLabel || item.label)}</a>`).join('');
      const activeEvent = $('#period-events [aria-current]');
      if (activeEvent) $('#period-events').scrollLeft = activeEvent.offsetLeft - $('#period-events').offsetLeft - ($('#period-events').clientWidth - activeEvent.offsetWidth) / 2;
    }
    $('#travel-label').textContent = stop.type === 'travel' ? (stop.route?.mode === 'flight' ? 'ACROSS THE WORLD' : 'ON THE ROAD') : stop.id === 'intro' ? 'A STORY TOLD IN PLACES' : stop.date;
  }
  map?.setProgress(reducedMotion ? index : position, { reducedMotion });
}
function schedule() { if (frame === null) frame = requestAnimationFrame(updateJourney); }
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', measure, { passive: true });
new ResizeObserver(() => document.documentElement.style.setProperty('--period-top', `${$('.site-header').getBoundingClientRect().bottom + 14}px`)).observe($('.site-header'));
new ResizeObserver(measure).observe($('#journey-steps'));
document.fonts?.ready.then(() => {
  measure();
  if (!userNavigated && stopIndex.has(initialDestination) && location.hash === '#' + initialDestination) {
    jumpTo(initialDestination, { updateHash: false, instant: true, focus: false });
  }
});
measure();
function jumpTo(id, { updateHash = true, instant = false, focus = true } = {}) {
  const i = stopIndex.get(id);
  if (i === undefined) return;
  if (dialog.open) { closingFromNavigation = true; dialog.close(); }
  measure();
  if (updateHash && location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
  window.scrollTo({ top: anchors[i], behavior: reducedMotion || instant ? 'instant' : 'smooth' });
  if (focus) {
    userNavigated = true;
    const heading = sections[i].querySelector('h1, h2');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

function renderModal(id) {
  const category = $('#story-category');
  const content = $('#story-content');
  $('#story-pagination').replaceChildren();
  dialog.classList.toggle('photo-dialog', id.startsWith('photo-'));
  if (id.startsWith('photo-')) {
    const stopId = id.slice('photo-'.length);
    const photo = placePhotos[stopId];
    const stop = stops.find(stop => stop.id === stopId);
    category.textContent = 'A PLACE ALONG THE WAY';
    content.innerHTML = `<h2 id="story-title" class="story-title">${escapeHTML(stop.label)}</h2><figure class="photo-view"><div class="photo-frame"><img src="${escapeHTML(photo.path)}" width="${photo.width}" height="${photo.height}" alt="${escapeHTML(photo.alt)}">${photoInfo(photo, 'viewer-' + stopId)}</div></figure>`;
  } else if (id === 'projects') {
    category.textContent = 'APPS / TOOLS, LEARNING & PLAY';
    content.innerHTML = `<h2 id="story-title" class="story-title">Made along the way.</h2><p class="story-body">A collection of useful tools, learning spaces, and things made just for the fun of it.</p>${projects.map(projectEntry).join('')}`;
  } else if (id.startsWith('research')) {
    const stage = id.startsWith('research-') ? id.slice('research-'.length) : null;
    const entries = stage ? publications.filter(paper => paper.stage === stage) : publications;
    const stageInfo = publicationStages.find(group => group.id === stage);
    category.textContent = `RESEARCH / ${entries.length} WORKS`;
    const filters = [{ id: null, label: `All ${publications.length}` }, ...publicationStages.map(group => ({ id: group.id, label: `${group.id === 'ornl' ? 'ORNL' : group.id === 'brown' ? 'Brown' : 'USTC'} ${publications.filter(paper => paper.stage === group.id).length}` }))];
    content.innerHTML = `<h2 id="story-title" class="story-title">${stageInfo ? escapeHTML(stageInfo.label) : 'Research, in detail.'}</h2><p class="story-body">Full citations, publication links, and local PDFs. Works are listed from early to recent, with their publication type shown on each entry.</p><nav class="publication-filters" aria-label="Publication stages">${filters.map(filter => `<button data-open="research${filter.id ? '-'+filter.id : ''}" aria-pressed="${filter.id === stage}">${filter.label}</button>`).join('')}</nav><div class="publication-catalog">${stage ? publicationGroups(entries) : stageCatalog(entries)}</div><div class="publication-catalog-footer"><a class="text-link" href="./publications.html" target="_blank" rel="noopener noreferrer">Open the full bibliography ${icon('external')}</a>${external('https://scholar.google.com/citations?user=i-U0wBsAAAAJ&sortby=pubdate', 'Google Scholar')}</div>`;
  } else if (id === 'about') {
    category.textContent = 'THE PERSON BEHIND THE JOURNEY';
    content.innerHTML = `<img class="about-photo" src="./file/photo.jpg" width="80" height="80" alt="Lijie Ding"><h2 id="story-title" class="story-title">Hi, I’m Lijie.</h2><p class="story-body">From growing up in Hefei to studying physics at USTC and Brown, working in quantitative finance, and researching at Oak Ridge National Laboratory—this is a little geography of my life.</p><p class="story-body">My work connects soft matter, scientific computing, scattering, machine learning, and agentic AI. Along the way, I make small apps and leave room for music and play.</p><p class="handwritten">be useful &amp; interesting.</p><nav class="about-links" aria-label="Profile links">${external('./file/cv_resume/cv_lding.pdf','CV','')}${external('https://orcid.org/0000-0002-2745-4606','ORCiD','')}${external('https://scholar.google.com/citations?user=i-U0wBsAAAAJ','Scholar','')}${external('https://github.com/ljding94','GitHub','')}${external('https://www.youtube.com/@ljding0','YouTube','')}</nav>`;
  }
}
function openModal(id, updateHash = true) {
  if (!modalIDs.has(id)) return;
  if (!dialog.open) {
    returnFocus = document.activeElement;
    modalReturnHash = '#' + stops[Math.max(0, activeIndex)].id;
  }
  renderModal(id);
  setupPhotoInfo($('#story-content'));
  if (updateHash && location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#close-dialog').focus({ preventScroll: true });
}
dialog.addEventListener('close', () => {
  if (!closingFromNavigation) history.replaceState(null, '', location.pathname + location.search + modalReturnHash);
  closingFromNavigation = false;
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
document.addEventListener('click', event => {
  const jump = event.target.closest('[data-jump]');
  const open = event.target.closest('[data-open]');
  if (jump) { event.preventDefault(); jumpTo(jump.dataset.jump); }
  else if (open) { event.preventDefault(); openModal(open.dataset.open); }
  if (event.target.closest('#close-dialog, [data-close]')) dialog.close();
});
function restoreLocation() {
  const id = location.hash.slice(1);
  if (modalIDs.has(id)) openModal(id, false);
  else if (stopIndex.has(id)) jumpTo(id, { updateHash: false, instant: true, focus: false });
  else if (dialog.open) { closingFromNavigation = true; dialog.close(); }
}
window.addEventListener('popstate', restoreLocation);
function updateMotion() {
  document.body.classList.toggle('reduce-motion', reducedMotion);
  schedule();
}
motionQuery.addEventListener('change', event => { reducedMotion = event.matches; updateMotion(); });
updateMotion();
// Keep text and direct links available even if WebGL or the mapping module fails.
import('./world.js?v=cpho-1').then(({ createWorld }) => {
  map = createWorld({
    container: $('#scene'), stops,
    onReady: ({ fallback = false, local = false } = {}) => {
      document.body.classList.remove('map-unavailable');
      document.body.classList.add('map-ready');
      document.body.classList.toggle('map-local', fallback);
      document.body.classList.toggle('map-prebuilt', local);
      $('#map-status').textContent = fallback ? 'World overview · street detail unavailable' : '';
      schedule();
    },
    onError: () => {
      document.body.classList.remove('map-ready');
      document.body.classList.add('map-unavailable');
      $('#map-status').textContent = 'The map is unavailable. Your journey continues below.';
    },
  });
  schedule();
}).catch(error => {
  console.warn('The geographic atlas could not start; the written journey is still available.', error);
  document.body.classList.add('map-unavailable');
  $('#map-status').textContent = 'The map is unavailable. Your journey continues below.';
});
requestAnimationFrame(() => { measure(); restoreLocation(); schedule(); });
window.addEventListener('pageshow', schedule);
