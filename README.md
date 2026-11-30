# AMC WAYFINDER — Smart Campus & Indoor Navigation

> **AMC WAYFINDER** is the official 3D digital twin and indoor wayfinding system for **AMC Engineering College, Bangalore**.
> Tagline: *"Find your way. Every floor. Every room."*

Built with React 18, TypeScript, Three.js (React Three Fiber), Zustand, Tailwind CSS, Framer Motion, Recharts, and Vitest. Features an architecturally styled 3D outdoor campus, a 7-floor procedural indoor building model (Ground to Sixth), unified A* pathfinding with step-free accessibility, role-based portals for students and faculty, a dedicated visitor flow, and an administrative console with 2D floorplan editing.

Live Demo URL: `https://<username>.github.io/campusnav-3d/`  
Local Dev URL: `http://localhost:5173/campusnav-3d/`

---

## 🌟 Key Features

### 1. 🌐 3D Outdoor Campus (AMC Engineering College)
- **Authentic Architectural Styling:**
  - **AMC Main Building:** Multi-storey off-white block with horizontal glass window bands, grand entrance portico, multi-tier entrance tower, and a **prominent metallic central dome** with finial spire.
  - **Admin Block:** Structured institutional facade facing the north lawn.
  - **Central Library:** Flat-roofed, multi-floor academic block.
  - **Campus Canteen:** Dining facility situated along the west landscaped green belt *(marked as missing specific field confirmation)*.
  - **Hostels & Research Block:** Boys' Hostel, Girls' Hostel, AMC-BHM Block, and Centre for Research & Innovation.
  - **AMC-IGKA Cricket Ground:** Full-size central sports ground with boundary rope, 30-yard circle, clay pitch, stumps, and sports pavilion.
  - **Natural Surroundings:** Peripheral road on the left, mature green perimeter tree belt, background lake, and faint Bangalore skyline.
  - **Floating Labels:** Crisp white labels with thin leader lines for all major landmarks.
- **Dynamic Atmosphere:** Day/Night lighting toggle, golden sun shadows, night starfield, distance fog, and 20 animated students walking along pathways.
- **Cinematic Navigation:** Cinematic fly-over intro, 2D top-down / 3D orbit view toggle, smooth building fly-to focus cards, and minimap radar with compass heading.

### 2. 🏛️ Indoor 7-Floor 3D Academic Complex
- **7 Levels (Ground to 6th Floor):** 141 verified rooms procedurally mapped with accurate architectural dimensions.
- **Vertical Core Alignment:** Central elevator running seamlessly across all 7 floors, central stairs, and corner staircases.
- **Floor Controls:** Exploded-view slider (0% to 100%), floor isolate mode, and room click-to-inspect drawers.
- **Accurate Room Classification:** Classrooms, computer labs, HOD suites (amber), faculty rooms (violet), restrooms (teal), and Floor 6 Main Seminar Hall.

### 3. 👥 Dedicated Visitor Flow & Guest Pass (`/#/visitor`)
- **Guest Registration (`/#/visitor`):** Name, validated 10-digit mobile number, purpose of visit (Admissions, Guest Lecture, Meeting Faculty, Campus Tour, Parent Visit, Vendor, etc.), and searchable destination department.
- **Visitor Dashboard (`/#/visitor/dashboard`):**
  - Personalized welcome banner with active visitor pass status.
  - Quick-navigation cards for permitted public destinations only:
    - Reception & Admissions Desk (Ground Floor)
    - Administration & Principal Office (Admin Block)
    - Central Library (Visitor Reading Wing)
    - Main Seminar Hall & Auditorium (Floor 6 East)
    - CSE / ECE / ISE Department Offices
    - Restrooms (Ground Floor Core)
    - Campus Canteen & Cafeteria
    - AMC-IGKA Cricket Ground & Sports Pavilion
  - One-click "Start Navigation" opens the indoor 3D view with turn-by-turn route pre-drawn from the Main North Entrance.
  - Integrated mobile QR code card to carry navigation on smartphones.

### 4. 📱 "Scan to Explore AMC Campus" QR Code Card
- Powered by `qrcode.react` (`QRCodeCanvas`).
- Dynamically reads `VITE_PUBLIC_URL` or deployed URL (never fallback to localhost for mobile scanning).
- **Download Branded PNG:** Renders a high-resolution 400×480 px PNG with "AMC WAYFINDER" header, tagline, and scan frame.
- **Copy Link Button:** 1-click clipboard copy with instant visual checkmark feedback.

### 5. 🗺️ Unified A* Pathfinding
- **Outdoor-to-Indoor Continuity:** Seamless routing from campus gates directly to any room across all 7 indoor floors.
- **Step-Free Accessible Mode:** Strict elevator-only routing (excludes staircases) for wheelchair users and visitors with mobility assistance.
- **Turn-by-Turn Directions:** Step directions with walking pace estimation (1.2 m/s standard walk) and Web Speech API voice guidance.
- **Dynamic Obstacle Avoidance:** Interactive corridor blocks with real-time A* path recalculation.

### 6. 🎓 Role-Based Academic Portals & Admin Suite
- **Student Portal (`/#/student/dashboard`):** Weekly timetable grid with "Navigate to Class" button on every slot, attendance analytics, upcoming events, and circulars.
- **Faculty / HOD Portal (`/#/teacher/dashboard`):** Teaching timetable, assigned laboratories, cabin route shortcut (Room 224), and department notices.
- **Admin Console (`/#/admin`):**
  - **Recharts Analytics:** Real-time routing traffic, popular destinations bar charts, and peak hour trends.
  - **2D Floor-Plan Editor:** Interactive canvas to drag/drop nodes, connect walkable edges, and toggle corridor blockades.
  - **Rooms CRUD:** Searchable, filterable room database management with add, edit, and delete modals.
  - **JSON Config Backup & Restore:** One-click export and Zod-validated schema import with instant rollback.

---

## 🔑 Demo Credentials

| Role | Email | Password | Direct Portal Route |
| :--- | :--- | :--- | :--- |
| **Guest / Visitor** | *No login needed* | *Instant Pass* | `/#/visitor` |
| **Student** | `student@demo.edu` | `password123` | `/#/student/dashboard` |
| **Faculty / HOD** | `teacher@demo.edu` | `password123` | `/#/teacher/dashboard` |
| **Campus Admin** | `admin@demo.edu` | `password123` | `/#/admin` |
| **Admin Key Gate** | — | `campusnav2026` | `/#/admin` |

---

## 🚀 Tech Stack

- **Framework:** React 18 + TypeScript (strict mode) + Vite + Tailwind CSS
- **3D Graphics:** Three.js via React Three Fiber (`@react-three/fiber`), `@react-three/drei`, `@react-three/postprocessing`
- **Animation & Motion:** Framer Motion + GSAP (3D camera fly-to moves)
- **State Management:** Zustand (with local persistence)
- **Routing:** `react-router-dom` (HashRouter for GitHub Pages static hosting)
- **Forms & Validation:** `react-hook-form` + `@hookform/resolvers` + Zod
- **QR Codes & Perception:** `qrcode.react` + `html5-qrcode` + `tesseract.js` + Web Speech API
- **Data Visualization:** Recharts
- **Search Engine:** `fuse.js`
- **Unit & Graph Testing:** Vitest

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

### 3. Run Automated Tests
```bash
npm test
```
All 7 Vitest suites verify:
1. Every room reachable from Ground floor main entrance
2. Accessible mode never uses stairs across all floors
3. Blocked edge re-routes around obstacles
4. Floor 6 has toilets on both sides (West and East)
5. Fuzzy search works for numbers, names, departments, and aliases
6. Outdoor North Gate connects to Indoor multi-floor routes
7. Seed accounts authenticate correctly with proper roles

### 4. Build for Production
```bash
npm run build
```
Generates a static, deployment-ready bundle in `./dist` for GitHub Pages.

---

## 🛡️ Protected Areas Notice
In accordance with the system specification:
- The indoor 3D model of the Main Academic Block (`BuildingScene.tsx`, `FloorMesh.tsx`, `RoomMesh.tsx`, `CoreMesh.tsx`, `building.json`, `graph.ts`, `router.ts`) is FINAL and strictly protected.
- All exterior enhancements, visitor flows, and QR features are built modularly around the core navigation engine with zero regression.
