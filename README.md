# Nikola Tvetanov

[English](https://xenotation.github.io/nikola-tvetanov/) · [Български](https://xenotation.github.io/nikola-tvetanov/bg/) · [Demo editor](https://xenotation.github.io/nikola-tvetanov/admin/)

A bilingual Hugo portfolio with a chronological painting index, exhibition pages, a dark view and PhotoSwipe 5.4.4. The bundled paintings are generated examples. All exhibition details, work titles, dates, sizes and materials are illustrative.

## Comparing the designs

The archive stays at the main address. Each design reads the same paintings and exhibitions. The language switch keeps the selected design and painting in the viewer.

- [Wall](https://xenotation.github.io/nikola-tvetanov/wall/) hangs works at different sizes around each year and series. Select a painting to visit its exhibition or the plus sign to zoom.
- [Diptych](https://xenotation.github.io/nikola-tvetanov/diptych/) pairs a canvas with a sharp enlarged detail. Move over the detail to pan or select it to zoom further. Select the painting for the lightbox. Move between works using the thumbnails, previous and next buttons or keyboard.
- [Register](https://xenotation.github.io/nikola-tvetanov/register/) puts a searchable list beside a large preview. Hover or tab through the list. Search by title, medium, dimensions or year. The lightbox follows the filtered set.

In **Artist and settings → Site settings**, select **Homepage design** and optionally **Opening painting in Diptych**. The automatic background is dark for Register and light elsewhere. Turn off **Show design switcher** to remove the comparison links. The other designs remain reachable by URL. The canonical URL for each language stays the same.

The home page templates are in `layouts/partials/designs/`. Shared styles are in `static/style.css`, and the three alternatives are in `static/designs.css`. Both build paths keep the HTML and CSS unminified.

## Editing

Artwork uploads are limited to 1.5 MB (1,500,000 bytes) per file. Compress larger originals before uploading.

On [Netlify](https://nikola-tvetanov.netlify.app/admin/), use an invited Netlify Identity account. Keep registration invite-only. Git Gateway writes to main and Netlify rebuilds the site. Check the production deploy before closing the editor.

On GitHub Pages only, sign in at **/admin/** with the preview credentials. If Decap then shows **Login**, select it to enter the local editing session. The hosted preview uses an encrypted project archive. The repository and artworks remain public. This login does not authenticate with GitHub.

To rotate the preview credentials, run `node preview/seal.mjs setup ../new-login.txt`, store the resulting login securely outside the repository and commit only the updated `preview/editor-key.json`. Redeploy both previews. Old credentials can still open previous snapshots.

In the GitHub Pages demo, **Publish now** saves to the current tab. **Download edited Hugo ZIP** exports the project before you leave or reload. The demo has no GitHub credentials. A repository maintainer can review the exported changes and commit them to main to publish.

For direct edits on disk, use Hugo 0.145.0 and Node.js 20 or later. From the project root run each command in its own terminal.

1. `hugo server --baseURL http://localhost:1313/`
2. `npx decap-server@3.12.0`

Open [Decap](http://localhost:1313/admin/) and [the site](http://localhost:1313/). Keep the editing proxy on loopback. Review the changed files with Git before pushing. The production config in `static/admin/config.yml` can also be used with an authenticated Git Gateway on a host that supports it.

- **Series and exhibitions** stores paired English and Bulgarian files. Add a title in both languages and a year. Enter the opening date to include an exhibition in the index. Leave dates empty for a series.
- **Paintings** stores separate titles, descriptions, techniques, sizes and notes per language. The image, year, sort order and optional exhibition or series are shared. Use JPEG, PNG or WebP. Smaller order numbers come first. Leave the project blank for a standalone work.
- **Artist and settings** contains the language profiles. Edit each artist name, menu labels, copyright notice and search descriptions here. The notice accepts `{year}` and `{artist}`. **Site settings** controls lettering, default theme, grid or list view, accent colour, contacts, sharing and profile images, site verification and indexing. Visitors can override the background per design and switch between grid and list within Archive.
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

For a standalone production build, use `hugo --cleanDestinationDir --baseURL https://your-domain.example/` and publish `dist/`. This omits the demo editor and downloadable project. Configure authenticated editing on the final host. Netlify uses the production build in netlify.toml. Connect the main branch and enable invite-only Identity and Git Gateway before using the editor.

Replace the sample content and remove unused sample images before launch. Turn off **Sample content** and enable **Allow indexing** only on the canonical deployment. The sample flag always overrides indexing. Check both profiles and the image descriptions. Submit the production `sitemap.xml` to search engines. Robots directives on a project subpath are carried in page metadata. Only a file at the origin root controls site-wide crawling.

## Credits

The site serves EB Garamond, IBM Plex Mono, Unbounded Light, UnifrakturCook and PhotoSwipe locally. Licenses are bundled alongside them. The demo build checks the Decap CMS and fflate downloads against pinned SHA-256 values.
