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

No backend or keys needed. Submitting the form opens Gmail's compose window in
a new tab with the visitor's name, email, topic and message pre-filled; they
press Send. A "use my email app" link (mailto:) is offered as an alternative.

## SEO

At build time `vite.config.js` writes a static `index.html` for every route with
its own title, description, canonical URL, Open Graph/Twitter tags and JSON-LD
(Person + Breadcrumb), plus `sitemap.xml`, `robots.txt` and a `noindex` `404.html`.
After deploying, submit `https://sudipta-on.github.io/sitemap.xml` in
[Google Search Console](https://search.google.com/search-console).
