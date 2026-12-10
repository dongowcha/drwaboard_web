# Twenty Nine Cake Studio — Burn Away Cake Customizer

Modular React + Tailwind CSS implementation of the Twenty Nine Cake Studio Burn Away Cake Draw Board & Customizer.

## Project Structure

```text
├── package.json
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── BurnAwayBoard.jsx
    ├── constants/
    │   └── cakeOptions.js
    ├── utils/
    │   ├── colorAndFormat.js
    │   ├── exportHelpers.js
    │   └── svgPiping.jsx
    └── components/
        ├── AddonsSection.jsx
        ├── CakeViewer.jsx
        ├── MiniColorControl.jsx
        ├── StepsAccordion.jsx
        ├── StudioHeader.jsx
        └── SwatchSidebar.jsx
```

## Quick Start

```bash
npm install
npm run dev
```

## Upload to GitHub

1. Unzip this folder on your computer.
2. Create a new empty repository on GitHub (do **not** initialize with README).
3. Either drag-and-drop all files and folders inside the unzipped directory into GitHub's web uploader, or run:
   ```bash
   git init
   git add .
   git commit -m "Initial modular BurnAwayBoard setup"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
