# Sudipta Majumder — Portfolio

Live: [https://sudipta-on.github.io/](https://sudipta-on.github.io/) · Collaboration: sudiptam.iitkgp.phy@gmail.com

React 19 + Vite, three.js (react-three-fiber) for 3D, framer-motion for animation.
Dark/light theme (toggle in the footer), mobile-first, pre-rendered SEO per route.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run images` | Generate gallery thumbnails, social card & icons (macOS `sips`) |
| `npm run build` | Production build (runs `images` first) |
| `npm run preview` | Serve the production build locally |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages |

## Editing content

- **Profile, links, SEO titles/descriptions:** `src/data/site.js`
- **Education, experience, publications, games:** `src/data/content.js`
- **Gallery:** put the photo in `public/images/<year>/`, add an entry to
  `src/data/galleryPhotos.js`, then run `npm run images`.
- **Hide/show a page in the menu & sitemap:** `nav: true|false` in `ROUTES` (`site.js`).

## Contact form

Messages go to a small Google Apps Script web app that runs under your own
Google account: it emails you (Reply-To set to the visitor) and logs every
message to a Google Sheet. Setup steps are at the top of
[`scripts/contact-form.gs`](scripts/contact-form.gs); then put the web app URL
in `.env.local` (git-ignored) and rebuild:

```
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/…/exec
```

Web3Forms (`VITE_WEB3FORMS_KEY`) or any JSON endpoint (`VITE_CONTACT_ENDPOINT`)
also work. With none set, the form opens the visitor's email app instead.

## SEO

At build time `vite.config.js` writes a static `index.html` for every route with
its own title, description, canonical URL, Open Graph/Twitter tags and JSON-LD
(Person + Breadcrumb), plus `sitemap.xml`, `robots.txt` and a `noindex` `404.html`.
After deploying, submit `https://sudipta-on.github.io/sitemap.xml` in
[Google Search Console](https://search.google.com/search-console).
