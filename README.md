# ljding.app

Minimal import of [Lijie Ding's original homepage](https://github.com/ljding94/ljding94.github.io), based on commit `f1d18cfce4185e9ca2ca77057d9e1165c7f49fc2`.

## Files

- `index.html` — homepage content, personal links, all seven original app links with descriptions and GitHub sources, and CDN imports.
- `style.css` — small layout and tagline styles; navigation wraps on narrow screens.
- `file/cv_resume/` — current CV and résumé PDFs, LaTeX sources, bibliography, headshot, and original build script.

The original Darkly theme is imported from Bootswatch 4.4.1 on jsDelivr. The original typewriter script (by Vipul Mirajkar) is imported from the old repository through jsDelivr, pinned to the source commit. Both imports use integrity hashes. An internet connection is needed for the theme, its Google font, and the animation; the first topic remains visible without JavaScript.

The CV links to `file/cv_resume/cv_lding.pdf` in this project. The résumé is available at `file/cv_resume/resume_lding.pdf`. These files are deployed with the website; replace the PDFs here when updating them. Editing the LaTeX sources alone does not rebuild the PDFs during deployment. Future changes in the old repository are not automatically imported.

Archived résumés, LaTeX build artifacts, system files, notes, vendored libraries, source maps, package dependencies, and website build tools are omitted. The old page's missing `custom.css` reference and unused Bootstrap JavaScript are omitted.

## Local preview

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000).

## Deployment

Serve this directory with any static host; no build step is required.
