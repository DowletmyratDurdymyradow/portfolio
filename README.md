# Dowletmyrat Durdymyradow — Interactive Portfolio

Trilingual interactive developer portfolio available in Russian, English, and Turkmen, with browser-persisted language selection.

[Open the live portfolio](https://dowletmyrat.web.app/)

![Futuristic helmet from the portfolio’s opening scene](assets/cinema/visor.webp)

## Interactive Features

- **Home Scene & Showreel** — Hold the button on the helmet to unlock a hidden scene, or start the **Showreel** mode to cycle through every section in 24 seconds. Audio remains off until enabled manually.
- **SERRA Mini-Challenge** — Navigate through 10 gates using mouse, arrow keys, or on-screen controls.
- **Baraka Showcase** — Rotate the interactive globe and launch a delivery simulation.
- **TÄZETECH Cover Builder** — Assemble a custom cover composition and export it as a `1080 × 1920` PNG.

## Running, Building, and Testing

```bash
npm ci
npm run build
npm start
```

The local server serves the app at `http://127.0.0.1:5173/`.

- `npm run build` outputs the static site bundle into `dist/` (deployed to Firebase Hosting) and generates a standalone `Portfolio.html` file that opens directly in a browser without a local server.
- Run the automated browser test suite in Chrome:

```bash
npm test
```

## Content & Project Structure

- [`index.html`](./index.html) and [`src/main.js`](./src/main.js) — Russian copy and core application logic
- [`src/main.js`](./src/main.js) — English copy
- [`src/turkmen.js`](./src/turkmen.js) — Turkmen copy
- [`src/gallery.js`](./src/gallery.js) — Project descriptions and frame captions
- [`ARTWORK.md`](./ARTWORK.md) — Provenance notes for visual assets

[Документация на русском](README.ru.md)
