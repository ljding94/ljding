import { writeFile } from 'node:fs/promises';
import { publications } from '../publications.js';
import { publicationStages, stageCatalog } from '../publication-view.js';
const navigation = publicationStages.map(stage => `<a href="#publications-${stage.id}">${stage.label} · ${publications.filter(p => p.stage === stage.id).length}</a>`).join('');
const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="theme-color" content="#fffffe"><meta name="description" content="Lijie Ding’s complete bibliography, grouped by research stage, with full citations and local PDFs."><title>Publications — Lijie Ding</title><link rel="icon" href="./file/compass.svg" type="image/svg+xml"><link rel="stylesheet" href="./style.css?v=resize-1"></head>
<body><main class="publication-page"><header class="publication-page-header"><a href="./index.html">← Back to the journey</a><h1>Research, in detail.</h1><p>Lijie Ding’s full bibliography: ${publications.length} works, grouped by research stage and ordered from early to recent. Each entry includes its authors, publication details, source link, and a local PDF.</p><nav class="publication-page-nav" aria-label="Research stages">${navigation}</nav></header>${stageCatalog(publications)}<footer><a href="./index.html">← Back to Lijie’s journey</a></footer></main></body>
</html>
`;
await writeFile(new URL('../publications.html', import.meta.url), html);
console.log(`Generated publications.html: ${publications.length} full citations and ${publications.filter(p=>p.pdf).length} PDF links.`);
