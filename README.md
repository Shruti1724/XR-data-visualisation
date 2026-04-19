# XR Data Visualisation

An immersive India air-quality experience built with React + Vite for the landing and navigation layer, and A-Frame/WebXR for the interactive 3D scene.

## What this project includes

- Video-based landing page with animated hero copy
- Dedicated `Cities` and `Insights` pages
- Preserved WebXR scene at `/xr/index.html`
- AQI dataset exposed at `/assets/data/pollution.csv`

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- A-Frame (for the XR scene in `public/xr/`)
- Python + pandas (optional data preparation script)

## Project structure

```text
.
|- public/
|  |- assets/data/pollution.csv
|  |- xr/index.html
|  |- xr/main.js
|- src/
|  |- components/
|  |  |- AnimatedHeading.tsx
|  |  |- FadeIn.tsx
|  |  |- NavBar.tsx
|  |- pages/
|  |  |- HomePage.tsx
|  |  |- CitiesPage.tsx
|  |  |- InsightsPage.tsx
|  |- App.tsx
|  |- index.css
|  |- main.tsx
|- clean.py
|- pollution_raw.csv
|- index.html
|- package.json
```

## Local development

1. Install dependencies:

```bash
npm install
```

2. Start dev server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

4. Preview production build:

```bash
npm run preview
```

## Routes

- `/` -> Landing page
- `/cities` -> Cities overview
- `/insights` -> Insights page
- `/xr/index.html` -> WebXR scene
- `/assets/data/pollution.csv` -> Dataset file

## Refreshing the dataset

If you want to regenerate the lightweight AQI sample from `pollution_raw.csv`:

```bash
python clean.py
```

The script writes to `public/assets/data/pollution.csv`.
