# CampusNav 3D — College Indoor Navigation System

> Complete, working indoor navigation radar for our 7-floor college Engineering & Science complex (Ground to Sixth). Procedural 3D building generation, A* indoor pathfinding, accessible step-free routing, QR door scanning, Tesseract.js sign OCR, Web Speech voice navigation, and PWA offline capability.

Live URL: `https://<username>.github.io/campusnav-3d/`

---

## 🏛️ Building Architecture

The building model is stored in [`src/data/building.json`](src/data/building.json) with strict validation conforming to college architectural plans:
- **7 Levels:** Ground Floor (Level 0) through Sixth Floor (Level 6).
- **Core:** Identical $(X, Y)$ vertical alignment across all floors:
  - Central Lift: Operational across all levels (0 to 6).
  - Central Core Stairs: Operational across floors 0 to 5.
  - Corner Staircases: South-West and South-East corner stair towers across floors 0 to 5.
- **Corridor Layout:** Open U-shaped corridor on every level (North corridor, West column corridor, East column corridor) with an open central courtyard.
- **Ground Floor Exits:** North Main Entrance, South Courtyard Exit, West Fire Exit, and East Fire Exit.
- **Data Integrity:** Items requiring on-site confirmation are marked with `verified: false` and explicit `confirmReason` annotations (e.g. 002 duplicate, 011 duplicate, 103 duplicate, 313 missing, 413-418 survey confirm, 509-510 left end confirm, 517-518 duplicate, 608 missing, 6th floor east 3rd bathroom confirm).
- **Floor 6 Layout:** Toilets provided on both West (Ladies and Gents) and East wings (Gents, Ladies, auxiliary), Main Seminar Hall, and Core Lift.

---

## 🚀 Tech Stack

- **Framework:** React 18 + TypeScript + Vite + Tailwind CSS
- **3D Engine:** React Three Fiber (`@react-three/fiber`), Three.js, `@react-three/drei`
- **Routing & State:** `react-router-dom` (HashRouter for GitHub Pages) + Zustand
- **Animations:** Framer Motion (sketch-to-hologram self-drawing vector blueprint)
- **Search & Pathfinding:** A* Graph search (Dijkstra multi-floor) + `fuse.js` fuzzy search
- **Perception & Sensors:** `html5-qrcode` (Door QR codes) + `tesseract.js` (Placard OCR) + Web Speech API (Voice commands & voice guidance)
- **Unit Testing:** Vitest

---

## 🛠️ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Development Server
```bash
npm run dev
```
Open [http://localhost:5173/campusnav-3d/](http://localhost:5173/campusnav-3d/) in your browser.

### 3. Run Unit Tests (Vitest)
```bash
npm test
```
Runs 5 automated verification test suites:
1. Every room reachable from Ground floor main entrance
2. Accessible mode never uses stairs across all floors
3. Blocked edge re-routes around obstacles
4. Floor 6 has toilets on both sides (West and East)
5. Fuzzy search works for numbers, names, departments, and aliases

### 4. Build for Production
```bash
npm run build
```
Generates production bundle in `./dist` configured with `base: '/campusnav-3d/'`.

---

## 🌐 Deploy to GitHub Pages

The repository contains an automated GitHub Actions deployment workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

To deploy:
1. Push your changes to the `main` branch:
   ```bash
   git add .
   git commit -m "Deploy CampusNav 3D"
   git push origin main
   ```
2. In your GitHub repository:
   - Go to **Settings** > **Pages**.
   - Under **Build and deployment** > **Source**, select **GitHub Actions**.
3. The workflow will automatically test, build, and deploy the application.

---

## 🎨 Design Philosophy: "Sketch to Hologram"

- **Palette:** Midnight Navy (`#050B1F`) background, Electric Cyan (`#22D3EE`) navigation route trails, Amber (`#F59E0B`) for HOD suites, Violet (`#8B5CF6`) for staff rooms, Green (`#10B981`) for labs, and Teal (`#14B8A6`) for washrooms.
- **Typography:** Space Grotesk (headings), Inter (body), JetBrains Mono (room numbers & telemetry).
- **Glassmorphism:** Subtle blueprint border cards with backdrop blur.
- **Universal Shortcut:** Press `Ctrl+K` or `Cmd+K` anywhere to launch the global command palette.
