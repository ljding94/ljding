#!/usr/bin/env python3
"""Build the homepage's publication data without modifying uploaded sources.

Primary metadata: file/publications/publication.bib. FrontierPhysics and NeutronGym
supplement that file from the existing CV bibliography. Stage assignment follows
Lijie's explicit grouping, independently of publication year or document type.
Conference abstracts remain in the uploaded bibliography/PDF archive but are
excluded from the homepage catalogue at the author's request.
"""
from collections import Counter
import json
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'file/publications'
BIB = SOURCE / 'publication.bib'
CV_BIB = ROOT / 'file/cv_resume/publication.bib'
OUT = ROOT / 'publications.js'
USTC = {'khan2019yourself', 'elcci2018lifted', 'wei2016trajectory'}
BROWN = {'ding2023chiral', 'ding2021deformation', 'ding2020shapes', 'lameh2020controlled'}
SUPPLEMENTS = {'you2026frontier', 'ding2026neutron'}
# Missing citation fields transcribed from the corresponding local journal PDF's
# first-page citation/footer; never replace metadata already provided in the bib.
PDF_CITATION_FIELDS = {
    'tung2025scattering': {'pages': '074106'},
    'tung2025unlocking': {'volume': '692'},
    'Lee2026alignment': {'volume': '17', 'pages': '8530'},
    'ding2026colpack': {'volume': '5', 'pages': '3694–3701'},
    'do2026binningverdict': {'volume': '329'},
}


def entries(text):
    result = []
    for match in re.finditer(r'@(\w+)\s*\{\s*([^,]+),', text):
        pos, depth = match.end(), 1
        while pos < len(text) and depth:
            if text[pos] == '{':
                depth += 1
            elif text[pos] == '}':
                depth -= 1
            pos += 1
        if depth:
            raise ValueError(f'Unbalanced bibliography entry {match[2]}')
        result.append((match[1].lower(), match[2].strip(), text[match.end():pos - 1]))
    return result


def field(body, key):
    match = re.search(r'\b' + re.escape(key) + r'\s*=\s*\{', body, re.I)
    if not match:
        return ''
    pos, depth = match.end(), 1
    while pos < len(body) and depth:
        if body[pos] == '{':
            depth += 1
        elif body[pos] == '}':
            depth -= 1
        pos += 1
    return body[match.end():pos - 1].strip()


def clean(value):
    # Decode source accent macros before removing capitalization/formatting braces.
    accents = {'c': '\u0327', 'v': '\u030c', 'u': '\u0306', 'H': '\u030b',
               "'": '\u0301', '`': '\u0300', '^': '\u0302', '"': '\u0308', '~': '\u0303', '=': '\u0304'}
    for macro, mark in accents.items():
        pattern = r'\\' + re.escape(macro) + r'\s*\{([A-Za-z])\}'
        value = re.sub(pattern, lambda m: unicodedata.normalize('NFC', m[1] + mark), value)
    value = re.sub(r'\\(?:textbf|textit|emph|textrm|mathrm)\s*\{([^{}]*)\}', r'\1', value)
    value = value.replace(r'\&', '&').replace(r'\_', '_').replace(r'\%', '%')
    value = value.replace('---', '—').replace('--', '–')
    value = value.replace('{', '').replace('}', '').replace('~', ' ')
    value = re.sub(r'\s+', ' ', value).strip()
    if '\\' in value:
        raise ValueError(f'Unconverted LaTeX: {value}')
    return unicodedata.normalize('NFC', value)


def author_list(raw):
    names = []
    for author in re.split(r'\s+and\s+', clean(raw)):
        if ',' in author:
            last, first = author.split(',', 1)
            names.append(first.strip() + ' ' + last.strip())
        else:
            names.append(author.strip())
    return ', '.join(names)


def find_pdf(key, kind):
    directory = {'journal': 'journal_articles', 'preprint': 'preprints', 'proceedings': 'conference_proceedings'}
    matches = []
    if kind in directory:
        matches.extend(sorted((SOURCE / 'pdf' / directory[kind]).glob(f'*_{key}.pdf')))
    matches.extend([SOURCE / 'pdf' / f'{key}.pdf'])
    for path in matches:
        if path.is_file():
            if not path.read_bytes().startswith(b'%PDF'):
                raise ValueError(f'Not a PDF: {path}')
            return './' + path.relative_to(ROOT).as_posix()
    return None


def build():
    uploaded = entries(BIB.read_text())
    supplement = [entry for entry in entries(CV_BIB.read_text()) if entry[1] in SUPPLEMENTS]
    records = uploaded + supplement
    abstract_block = re.search(r'\\addtocategory\{abstract\}\{(.*?)\}', (SOURCE / 'publications_list.tex').read_text(), re.S)[1]
    abstracts = set(re.findall(r'\b\w+\d{4}\w+\b', abstract_block))
    excluded = {key for _, key, _ in records if key in abstracts}
    result = []
    for entry_type, key, body in records:
        if key in abstracts:
            continue
        journal = clean(field(body, 'journal'))
        if 'arxiv' in journal.lower() or 'preprint' in field(body, 'keywords').lower():
            kind = 'preprint'
        elif entry_type == 'inproceedings':
            kind = 'proceedings'
        else:
            kind = 'journal'
        venue = journal or clean(field(body, 'booktitle'))
        # This expanded form also appears in the provided bibliography for the same journal.
        if venue == 'Phys. Rev. E':
            venue = 'Physical Review E'
        pdf = find_pdf(key, kind)
        href = re.search(r'\\href\{([^}]+)\}', field(body, 'note'))
        url = clean(field(body, 'url')) or (href[1] if href else '')
        doi = clean(field(body, 'doi'))
        if not doi and url.startswith('https://doi.org/'):
            doi = url.removeprefix('https://doi.org/')
        if doi and not url:
            url = 'https://doi.org/' + doi
        record = {
            'id': key, 'title': clean(field(body, 'title')), 'authors': author_list(field(body, 'author')),
            'venue': venue, 'year': clean(field(body, 'year')),
            'volume': clean(field(body, 'volume')), 'issue': clean(field(body, 'issue') or field(body, 'number')),
            'pages': clean(field(body, 'pages')),
        }
        for name, value in PDF_CITATION_FIELDS.get(key, {}).items():
            if not record[name]:
                record[name] = value
        if doi:
            record['doi'] = doi
        record.update(url=url, pdf=pdf, stage='ustc' if key in USTC else 'brown' if key in BROWN else 'ornl', type=kind)
        assert all(record[name] for name in ['id', 'title', 'authors', 'venue', 'year', 'url']), record
        assert 'Lijie Ding' in record['authors'], key
        assert not any(token in record['authors'] for token in ['textbf', 'et al.', '{', '}']), key
        result.append(record)
    assert len(result) == len({r['id'] for r in result}) == 38
    included_ids = {r['id'] for r in result}
    uploaded_ids = {entry[1] for entry in uploaded}
    eligible_uploaded_ids = uploaded_ids - abstracts
    assert eligible_uploaded_ids.issubset(included_ids)
    assert not included_ids.intersection(abstracts), 'Conference abstracts must remain excluded.'
    assert len(excluded) == 7, 'Expected seven archived conference abstracts.'
    assert len([r for r in result if r['pdf']]) == 38, 'Every current publication must link to an existing PDF.'
    assert Counter(r['type'] for r in result) == {'journal': 31, 'proceedings': 1, 'preprint': 6}
    assert Counter(r['stage'] for r in result) == {'ustc': 3, 'brown': 4, 'ornl': 31}
    OUT.write_text('// Local publication catalogue. Generated by work/build-publications.py.\n'
                   '// Uploaded bibliography + the CV bibliography’s FrontierPhysics / NeutronGym entries.\n'
                   '// Stage grouping follows the author’s assignment; conference abstracts are excluded.\n'
                   'export const publications = ' + json.dumps(result, ensure_ascii=False, indent=2) + ';\n')
    print(f'{len(result)} records generated; eligible uploaded source coverage: '
          f'{len(eligible_uploaded_ids & included_ids)}/{len(eligible_uploaded_ids)}; '
          f'{len(excluded)} conference abstracts excluded (uploaded sources unchanged).')
    print('Types:', dict(Counter(r['type'] for r in result)))
    print('Stages:', dict(Counter(r['stage'] for r in result)))
    print('Missing PDFs:', [r['id'] for r in result if not r['pdf']])


if __name__ == '__main__':
    build()
