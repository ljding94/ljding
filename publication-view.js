// Shared, static citation markup for the journey, research dialog, and full bibliography.
export const publicationStages = [
  { id: 'ustc', label: 'USTC', description: 'Undergraduate research · 2013–2017' },
  { id: 'brown', label: 'Brown University', description: 'Doctoral research · 2017–2022' },
  { id: 'ornl', label: 'Oak Ridge National Laboratory', description: 'Research and other works' },
];
export const publicationTypes = [
  { id: 'journal', label: 'Journal articles', singular: 'Journal article' },
  { id: 'proceedings', label: 'Conference proceedings', singular: 'Conference proceeding' },
  { id: 'preprint', label: 'Preprints', singular: 'Preprint' },
  { id: 'abstract', label: 'Conference abstracts', singular: 'Conference abstract' },
];
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
export function sortPublications(items) {
  return [...items].sort((a, b) => Number(b.year) - Number(a.year) || a.title.localeCompare(b.title));
}
export function publicationCard(paper) {
  const type = publicationTypes.find(type => type.id === paper.type);
  const authors = escape(paper.authors).replace(/\bLijie Ding\b/g, '<strong>Lijie Ding</strong>');
  const volume = paper.volume ? `, ${escape(paper.volume)}${paper.issue ? `(${escape(paper.issue)})` : ''}` : '';
  const pages = paper.pages ? `${paper.volume ? ':' : ', '}${escape(paper.pages).replace(/--?/g, '–')}` : '';
  const venue = `${escape(paper.venue)}${volume}${pages}, ${escape(paper.year)}.`;
  const pdfLabel = paper.type === 'abstract' ? 'Abstract PDF' : 'PDF';
  const urlLabel = paper.doi ? `DOI: ${paper.doi}` : paper.url?.includes('arxiv.org') ? 'arXiv' : paper.url?.includes('openreview.net') ? 'OpenReview' : 'Meeting abstract';
  return `<article class="publication-card" data-publication-id="${escape(paper.id)}" data-publication-stage="${escape(paper.stage)}"><p class="publication-kind">${escape(type?.singular || 'Publication')} · ${escape(paper.year)}</p><h4 class="publication-title">${paper.url ? `<a href="${escape(paper.url)}" target="_blank" rel="noopener noreferrer">${escape(paper.title)}</a>` : escape(paper.title)}</h4><p class="publication-authors">${authors}.</p><p class="publication-venue">${venue}</p><div class="publication-links">${paper.pdf ? `<a class="publication-pdf" href="${escape(paper.pdf)}" target="_blank" rel="noopener noreferrer" aria-label="${pdfLabel}: ${escape(paper.title)}">${pdfLabel} <span aria-hidden="true">↗</span></a>` : ''}${paper.url ? `<a class="publication-source" href="${escape(paper.url)}" target="_blank" rel="noopener noreferrer">${escape(urlLabel)} <span aria-hidden="true">↗</span></a>` : ''}</div></article>`;
}
export function publicationGroups(items) {
  return publicationTypes.map(type => {
    const group = sortPublications(items.filter(paper => paper.type === type.id));
    return group.length ? `<section class="publication-type-group" data-publication-type="${type.id}"><h4 class="publication-type-heading">${type.label} <span>${group.length}</span></h4>${group.map(publicationCard).join('')}</section>` : '';
  }).join('');
}
export function stageCatalog(items, stage = null) {
  return publicationStages.filter(group => !stage || group.id === stage).map(group => {
    const entries = items.filter(paper => paper.stage === group.id);
    return `<section class="publication-stage-group" id="publications-${group.id}"><h3 class="publication-stage-heading">${group.label}<span>${entries.length} works</span></h3><p class="publication-stage-description">${group.description}</p>${publicationGroups(entries)}</section>`;
  }).join('');
}
