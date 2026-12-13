# Nikola Tvetanov

[English](https://xenotation.github.io/nikola-tvetanov/) · [Български](https://xenotation.github.io/nikola-tvetanov/bg/) · [Demo editor](https://xenotation.github.io/nikola-tvetanov/admin/)

A bilingual Hugo portfolio with a chronological painting index, exhibition pages, a dark view and PhotoSwipe 5.4.4. The bundled paintings are generated examples. All exhibition details, work titles, dates, sizes and materials are illustrative.

## Editing

On the hosted demo choose **Login** if prompted. No credentials are needed. Decap’s **Publish now** saves to the current tab. **Download edited Hugo ZIP** exports the project before you leave or reload. The demo has no GitHub credentials. A repository maintainer can review the exported changes and commit them to main to publish.

For direct edits on disk, use Hugo 0.145.0 and Node.js 20 or later. From the project root run each command in its own terminal.

1. `hugo server --baseURL http://localhost:1313/`
2. `npx decap-server@3.12.0`

Open [Decap](http://localhost:1313/admin/) and [the site](http://localhost:1313/). Keep the editing proxy on loopback. Review the changed files with Git before pushing. The production config in `static/admin/config.yml` can also be used with an authenticated Git Gateway on a host that supports it.

- **Series and exhibitions** stores paired English and Bulgarian files. Add a title in both languages and a year. Enter the opening date to include an exhibition in the index. Leave dates empty for a series.
- **Paintings** stores separate titles, descriptions, techniques, sizes and notes per language. The image, year, sort order and optional exhibition or series are shared. Use JPEG, PNG or WebP. Smaller order numbers come first. Leave the project blank for a standalone work.
- **Artist and settings** contains the two profiles and their search descriptions. **Site settings** controls the wordmark, lettering, default theme, grid or list view, accent colour, contacts, sharing and profile images, site verification and indexing. Visitors’ theme and layout choices take precedence over the defaults.
- Interface translations live in `i18n/`. Keep matching filenames before the language suffix on both sides, for example `red-collar.en.md` and `red-collar.bg.md`.

## Exhibition pages

In **Series and exhibitions**, enter both complete titles. Choose a short, unique URL key such as `after-hours` and keep it stable after publication. An optional **Short gallery label** keeps the painting index compact.

- Enter the venue, city, country, optional address and link. Add the curator names and one entry for each collaborator and role. Empty fields disappear from the page.
- In the English panel, use **Exhibition images** for installation views and details. Reorder them here for both languages. Provide descriptions in both languages and optional captions and photo credits. Linked paintings follow these views automatically.
- The page supports a single-image viewer, a thumbnail strip, an overview and a lightbox. Works can still be linked directly using the exhibition URL and a painting fragment such as `#hounds`.
- Enter the main exhibition text, optional heading and byline in each language. Use **Additional texts** for separate essays or statements, each with its own heading, optional author and full Markdown body. Use subheadings inside the body.
- The After Hours exhibition, credited names, texts and generated installation views are demonstration material.

## Publishing

Pushing to main builds and tests the demo, then deploys it to GitHub Pages through Actions. To reproduce it on Linux with Hugo, zip, curl and Python 3, run

```sh
sh preview/build.sh https://xenotation.github.io/nikola-tvetanov/
python3 tests/check.py https://xenotation.github.io/nikola-tvetanov/
```

For a standalone production build, use `hugo --minify --cleanDestinationDir --baseURL https://your-domain.example/` and publish `dist/`. This omits the demo editor and downloadable project. Configure authenticated editing on the final host. The Netlify example uses its URL environment variable.

Replace the sample content and remove unused sample images before launch. Turn off **Sample content** and enable **Allow indexing** only on the canonical deployment. The sample flag always overrides indexing. Check both profiles and the image descriptions. Submit the production `sitemap.xml` to search engines. Robots directives on a project subpath are carried in page metadata. Only a file at the origin root controls site-wide crawling.

## Credits

The site serves EB Garamond, IBM Plex Mono, UnifrakturCook and PhotoSwipe locally. Licenses are bundled alongside them. The demo build checks the Decap CMS and fflate downloads against pinned SHA-256 values.
