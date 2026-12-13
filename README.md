# Atelier Books — Coffee-table book creator

A static website that lets a visitor select photographs, add a title and story, and view them in a two-page editorial book layout.

## Files

- `index.html` — page structure and upload form
- `styles.css` — visual design and responsive layouts
- `app.js` — photo previews, book generation, page navigation and full-screen mode

## Run locally

You can open `index.html` directly in a modern browser. For a local development server, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a new repository on GitHub.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. GitHub will show the website URL in the Pages settings.

## Important notes

- This is a front-end prototype. Photos are read in the browser and are not sent to a server.
- Photos remain in the current page session; refreshing or closing the page clears the in-memory collection.
- This version does not provide user accounts, permanent cloud storage, a public upload gallery, or PDF export.
- The page-turn interaction uses a lightweight transition between two-page spreads. It is not a full 3D page-curl simulation.
- Google Fonts are loaded from Google Fonts when the visitor is online. System serif/sans-serif fallbacks are included.
