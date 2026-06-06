# monblanproject

A responsive single-page profile built from a Figma mockup: a posts feed with
**Rows / Tiles** views, a **date range filter** (third-party JS datepicker), and
**Load more** pagination.

## Stack

- [Vite](https://vite.dev/) — dev server & build
- [Tailwind CSS v4](https://tailwindcss.com/) — styling
- [flatpickr](https://flatpickr.js.org/) — date picker (non-native `INPUT`)

## Getting started

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Project structure

```
index.html          # markup
src/
  main.js           # app logic (filter, view switch, load more, datepicker)
  style.css         # Tailwind theme + flatpickr/calendar styles
  data/posts.js     # mock posts data
  assets/           # logo, waves, icon sprite
```

## Deploy

Pushing to `main` builds and publishes to **GitHub Pages** via GitHub Actions
(`.github/workflows/deploy.yml`). Set Pages source to *GitHub Actions* in the
repo settings.
