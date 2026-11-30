# CampusNav 3D — Customization Guide

This guide explains how to customize **CampusNav 3D** for any college or university campus, replacing the default dataset (*Apex Institute of Technology*) with real campus layout data, buildings, rooms, and walkable graphs.

---

## 1. Quick Customization via the Admin UI (No Code Required)

CampusNav features a built-in interactive **Admin Console** at `/#/admin`:

1. **Log In**:
   - Navigate to `/#/admin/login` or `/#/admin`.
   - Use the root demo key `campusnav2026` or log in with `admin@demo.edu` (password: `admin123`).
2. **2D Floor-Plan Editor**:
   - Click the **2D Floor Editor** tab.
   - Select any floor (Levels 0 through 6).
   - Drag and drop walkable corridor/door nodes directly on the blueprint to match your building's hallways.
   - Click **Connect Edge** to link two nodes with a walkable path.
   - Click any edge to toggle a simulated corridor closure (e.g. maintenance work).
3. **Rooms & Infrastructure CRUD**:
   - Click the **Rooms CRUD** tab to view, search, edit, or add rooms.
   - Edit room numbers, departments, occupants, room types, and toggle the `[CONFIRM]` survey status.
4. **Export & Backup**:
   - Go to the **JSON Config Backup** tab.
   - Click **Download campus.config.json** to save your updated campus data.

---

## 2. Configuration File Structure (`src/data/campus.config.json`)

All campus and building data is driven by a single type-safe configuration file: `src/data/campus.config.json`, validated at runtime against `src/data/schema.ts`.

### Top-Level Schema Keys

```json
{
  "metadata": {
    "campusName": "Apex Institute of Technology",
    "campusCode": "AIT",
    "academicYear": "2026-2027",
    "version": "2.0.0",
    "walkSpeedMps": 1.2,
    "lastSurveyed": "2026-11-23"
  },
  "buildings": [ ... ],
  "floors": [ ... ],
  "rooms": { ... },
  "facilities": [ ... ],
  "departments": [ ... ],
  "nodes": { ... },
  "edges": [ ... ],
  "timetables": { "student": [ ... ], "teacher": [ ... ] },
  "notices": [ ... ],
  "events": [ ... ],
  "seedUsers": [ ... ]
}
```

---

## 3. Customizing Buildings & 3D Outdoor Layout

Each building in `buildings` has 3D world coordinates and dimensions:

```json
{
  "id": "main-academic-block",
  "name": "Main Academic Block (MAB)",
  "code": "MAB",
  "category": "academic",
  "description": "7-floor central academic complex housing CSE, ISE, ECE, Mathematics, Chemistry, and Physics.",
  "position": { "x": 0, "y": 14, "z": -10 },
  "dimensions": { "width": 80, "height": 28, "depth": 40 },
  "rotationY": 0,
  "color": "#1E293B",
  "roofColor": "#0F172A",
  "floorsCount": 7,
  "entryNodeId": "node_exit_north",
  "indoorAvailable": true,
  "departments": ["CSE", "ISE", "ECE", "Chemistry", "Physics", "Mathematics"],
  "amenities": ["Elevator", "Restrooms", "Seminar Hall", "Laboratories"]
}
```

- **Coordinates**:
  - `position.x`: East (+) / West (-) position in meters.
  - `position.y`: Center elevation height in meters ($height / 2$).
  - `position.z`: North (-) / South (+) position in meters.

---

## 4. Customizing Indoor Rooms

Rooms are indexed under `rooms` by unique identifier:

```json
"room_224_f2_3_col": {
  "id": "room_224_f2_3_col",
  "number": "224",
  "name": "HOD CSE (Room 224)",
  "floor": 2,
  "type": "hod",
  "department": "CSE",
  "doorNodeId": "door_room_224_f2_3_col",
  "bounds": { "x": 34, "y": -14.25, "width": 5.5, "depth": 6.9 },
  "verified": true,
  "confirmReason": null,
  "aliases": ["224", "HOD CSE", "cse hod", "head cse", "computer science hod"],
  "description": "HOD CSE (Room 224) on Floor 2",
  "accessible": true,
  "occupant": "Head of CSE Dept"
}
```

- **Survey Flags**: Set `"verified": false` and `"confirmReason": "Field verification pending"` for any room whose number or occupant is unverified. CampusNav automatically flags these with `[CONFIRM]` across the UI.
- **Room Types**: `'classroom' | 'lab' | 'office' | 'hod' | 'staff' | 'library' | 'restroom' | 'washroom' | 'seminar' | 'canteen' | 'atm' | 'facility' | 'stairs' | 'lift' | 'exit'`.

---

## 5. Walkable Navigation Graph (Nodes & Edges)

The unified A* graph connects outdoor avenues to indoor corridors:

### Nodes (`nodes`)
```json
"node_gate_north": {
  "id": "node_gate_north",
  "floor": 0,
  "x": 0,
  "y": -125,
  "type": "outdoor",
  "name": "Main Campus North Gate"
}
```
*Note: In 2D node coordinates, `y` maps to the 3D `z` coordinate in Three.js world space.*

### Edges (`edges`)
```json
{
  "id": "e_node_gate_north_node_road_n1",
  "from": "node_gate_north",
  "to": "node_road_n1",
  "distance": 30.0,
  "isApproximate": true,
  "accessible": true,
  "type": "outdoor",
  "bidirectional": true
}
```

- **Types**: `'corridor' | 'stairs' | 'lift' | 'outdoor' | 'entry' | 'exit'`.
- **Accessible Routing**: Edges with `"type": "stairs"` or `"accessible": false` are automatically excluded when visitors choose **Accessible (No Stairs)** mode.

---

## 6. Authentication & Roles

Demo accounts are configured under `seedUsers`:

| Role | Email | Password | Initial Dashboard |
| :--- | :--- | :--- | :--- |
| **Student** | `student@demo.edu` | `student123` | `/#/student/dashboard` |
| **Faculty / HOD** | `teacher@demo.edu` | `teacher123` | `/#/teacher/dashboard` |
| **Campus Admin** | `admin@demo.edu` | `admin123` | `/#/admin` |

The service layer in `src/services/authService.ts` and `src/services/campusDataService.ts` is modular and ready for plug-and-play integration with Firebase Auth or Supabase.

---

## 7. Running & Deploying

- **Run Dev Server**:
  ```bash
  npm run dev
  ```
- **Execute Unit Tests**:
  ```bash
  npm test
  ```
- **Build for Production**:
  ```bash
  npm run build
  ```
- **Deploy to GitHub Pages**:
  The project includes `.github/workflows/deploy.yml` configured to build and publish the `dist` folder automatically upon pushing to the `main` or `master` branch.
