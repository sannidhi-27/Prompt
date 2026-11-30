import json
import math
import os

def generate_campus():
    # Load existing building.json if present to reuse the 141 real rooms and floor coordinates for Main Academic Block
    existing_building_path = os.path.join("src", "data", "building.json")
    main_rooms = {}
    main_floors = []
    main_nodes = {}
    main_edges = []
    
    if os.path.exists(existing_building_path):
        with open(existing_building_path, "r", encoding="utf-8") as f:
            old_data = json.load(f)
            main_rooms = old_data.get("rooms", {})
            main_floors = old_data.get("floors", [])
            main_nodes = old_data.get("nodes", {})
            main_edges = old_data.get("edges", [])

    # Buildings definitions in 3D Campus coordinates (meters)
    # Origin (0,0,0) is center of campus
    # Main Academic Block is situated around (0, 0, -10)
    buildings = [
        {
            "id": "main-academic-block",
            "name": "Main Academic Complex",
            "code": "MAB",
            "category": "academic",
            "description": "7-Floor primary lecture complex, engineering laboratories, and department headquarters.",
            "position": {"x": 0, "y": 14, "z": -10},
            "dimensions": {"width": 84, "height": 28, "depth": 56},
            "rotationY": 0,
            "color": "#1E293B",
            "roofColor": "#0F172A",
            "floorsCount": 7,
            "entryNodeId": "node_exit_north",
            "indoorAvailable": True,
            "departments": ["CSE", "ISE", "ECE", "Math", "Chemistry", "Physics"],
            "amenities": ["Elevators", "Restrooms", "Seminar Hall", "Laboratories"],
            "imageUrl": "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "science-research-block",
            "name": "Advanced Research Center",
            "code": "ARC",
            "category": "academic",
            "description": "Postgraduate research laboratories, AI robotics center, and nanotechnology cleanrooms.",
            "position": {"x": -85, "y": 9, "z": -30},
            "dimensions": {"width": 50, "height": 18, "depth": 40},
            "rotationY": 0.15,
            "color": "#1E3A8A",
            "roofColor": "#172554",
            "floorsCount": 4,
            "entryNodeId": "node_entry_arc",
            "indoorAvailable": False,
            "departments": ["Robotics", "BioTech", "Data Science"],
            "amenities": ["Cleanrooms", "AI Cluster", "Research Lounges"],
            "imageUrl": "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "central-library",
            "name": "Apex Central Library",
            "code": "LIB",
            "category": "library",
            "description": "3-Storey digital knowledge repository, individual study carrels, and archive collections.",
            "position": {"x": 85, "y": 8, "z": -30},
            "dimensions": {"width": 52, "height": 16, "depth": 42},
            "rotationY": -0.15,
            "color": "#065F46",
            "roofColor": "#022C22",
            "floorsCount": 3,
            "entryNodeId": "node_entry_lib",
            "indoorAvailable": False,
            "departments": ["Library Sciences"],
            "amenities": ["Digital Commons", "Cafe", "Silent Study", "Printing"],
            "imageUrl": "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "innovation-hub",
            "name": "Innovation & Incubation Hub",
            "code": "IIH",
            "category": "academic",
            "description": "Startup accelerator incubator, maker space, 3D printing lab, and VR development suites.",
            "position": {"x": -90, "y": 7, "z": 45},
            "dimensions": {"width": 44, "height": 14, "depth": 36},
            "rotationY": 0,
            "color": "#4C1D95",
            "roofColor": "#2E1065",
            "floorsCount": 3,
            "entryNodeId": "node_entry_iih",
            "indoorAvailable": False,
            "departments": ["Entrepreneurship Cell"],
            "amenities": ["Maker Studio", "Pitch Arena", "VR Pods"],
            "imageUrl": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "student-center-canteen",
            "name": "Student Center & Cafeteria",
            "code": "STC",
            "category": "amenity",
            "description": "Multi-cuisine dining hall, student union council chambers, recreational lounge, and stationery store.",
            "position": {"x": 85, "y": 6, "z": 45},
            "dimensions": {"width": 54, "height": 12, "depth": 38},
            "rotationY": 0,
            "color": "#9A3412",
            "roofColor": "#7C2D12",
            "floorsCount": 2,
            "entryNodeId": "node_entry_canteen",
            "indoorAvailable": False,
            "departments": ["Student Affairs"],
            "amenities": ["Food Court", "ATM", "Stationery", "Lounge"],
            "imageUrl": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "sports-pavilion",
            "name": "Athletics Pavilion & Gymnasium",
            "code": "SPV",
            "category": "sports",
            "description": "Indoor basketball & badminton courts, fitness center, locker rooms, and trackside grandstand.",
            "position": {"x": 0, "y": 6, "z": 95},
            "dimensions": {"width": 64, "height": 12, "depth": 34},
            "rotationY": 0,
            "color": "#15803D",
            "roofColor": "#14532D",
            "floorsCount": 2,
            "entryNodeId": "node_entry_sports",
            "indoorAvailable": False,
            "departments": ["Physical Education"],
            "amenities": ["Gymnasium", "Locker Rooms", "First Aid"],
            "imageUrl": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "admin-building",
            "name": "Administrative Headquarters",
            "code": "ADM",
            "category": "administrative",
            "description": "Offices of the Dean, Admissions Directorate, Examinations Controller, and Campus Secretariat.",
            "position": {"x": -45, "y": 7, "z": -85},
            "dimensions": {"width": 46, "height": 14, "depth": 32},
            "rotationY": 0,
            "color": "#334155",
            "roofColor": "#1E293B",
            "floorsCount": 3,
            "entryNodeId": "node_entry_admin",
            "indoorAvailable": False,
            "departments": ["Administration"],
            "amenities": ["Admissions Desk", "Cashier", "Registrar Office"],
            "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "north-gate",
            "name": "North Gate & Campus Checkpoint",
            "code": "GATE-N",
            "category": "entry",
            "description": "Primary vehicular and pedestrian access gateway, visitor registration, and transit drop-off.",
            "position": {"x": 0, "y": 3, "z": -130},
            "dimensions": {"width": 24, "height": 6, "depth": 8},
            "rotationY": 0,
            "color": "#0F172A",
            "roofColor": "#0284C7",
            "floorsCount": 1,
            "entryNodeId": "node_gate_north",
            "indoorAvailable": False,
            "departments": ["Security"],
            "amenities": ["Security Desk", "Visitor Badge Kiosk", "EV Shuttle Stop"],
            "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=600&q=80"
        }
    ]

    # Combine nodes and edges
    all_nodes = dict(main_nodes)
    all_edges = list(main_edges)
    edge_set = set()
    for e in all_edges:
        edge_set.add(tuple(sorted([e["from"], e["to"]])))

    def add_node(n_id, x, z, n_type, name, building_id=None, accessible=True, is_exit=False):
        all_nodes[n_id] = {
            "id": n_id,
            "floor": 0,
            "buildingId": building_id,
            "x": round(float(x), 2),
            "y": round(float(z), 2), # Note: outdoor 2D Y is 3D Z
            "z": 0.0,
            "type": n_type,
            "name": name,
            "accessible": accessible,
            "isExit": is_exit
        }
        return n_id

    def add_edge(n1, n2, e_type="outdoor", accessible=True):
        if n1 not in all_nodes or n2 not in all_nodes:
            return
        pair = tuple(sorted([n1, n2]))
        if pair in edge_set:
            return
        edge_set.add(pair)
        node1 = all_nodes[n1]
        node2 = all_nodes[n2]
        dx = node1["x"] - node2["x"]
        dy = node1["y"] - node2["y"]
        dist = round(math.sqrt(dx*dx + dy*dy), 2)
        all_edges.append({
            "id": f"e_{n1}_{n2}",
            "from": n1,
            "to": n2,
            "distance": max(1.0, dist),
            "isApproximate": True,
            "accessible": accessible,
            "type": e_type,
            "bidirectional": True
        })

    # Outdoor nodes
    # Gate North
    add_node("node_gate_north", 0, -125, "outdoor_gate", "Main Campus North Gate", is_exit=True)
    add_node("node_road_n1", 0, -95, "outdoor_path", "North Avenue - Segment 1")
    add_node("node_road_n2", 0, -60, "outdoor_path", "North Avenue - Central Approach")
    
    # Central Plaza Fountain
    add_node("node_plaza_center", 0, 15, "outdoor_junction", "Central Quadrangle Plaza (Fountain)")
    add_node("node_plaza_north", 0, -5, "outdoor_junction", "Main Complex North Plaza")
    add_node("node_plaza_south", 0, 45, "outdoor_junction", "Central Plaza South")
    add_node("node_plaza_west", -45, 15, "outdoor_junction", "Central Plaza West Walkway")
    add_node("node_plaza_east", 45, 15, "outdoor_junction", "Central Plaza East Walkway")
    
    # Building entry nodes
    add_node("node_entry_arc", -65, -30, "building_entry", "Advanced Research Center Entry", "science-research-block")
    add_node("node_entry_lib", 65, -30, "building_entry", "Central Library Main Portal", "central-library")
    add_node("node_entry_iih", -70, 45, "building_entry", "Innovation Hub Main Entry", "innovation-hub")
    add_node("node_entry_canteen", 65, 45, "building_entry", "Student Center & Cafeteria Entry", "student-center-canteen")
    add_node("node_entry_sports", 0, 80, "building_entry", "Sports Pavilion Entry", "sports-pavilion")
    add_node("node_entry_admin", -35, -70, "building_entry", "Admin Headquarters Entrance", "admin-building")

    # Connect outdoor spine
    add_edge("node_gate_north", "node_road_n1")
    add_edge("node_road_n1", "node_road_n2")
    add_edge("node_road_n1", "node_entry_admin")
    add_edge("node_road_n2", "node_plaza_north")
    add_edge("node_road_n2", "node_entry_arc")
    add_edge("node_road_n2", "node_entry_lib")

    # Connect Main Complex entry (node_exit_north) to outdoor plaza
    # node_exit_north is at (0, 10) in building coords, outdoor plaza is at (0, -5)
    if "node_exit_north" in all_nodes:
        add_edge("node_plaza_north", "node_exit_north", e_type="entry")

    # Connect Plaza loop
    add_edge("node_plaza_north", "node_plaza_center")
    add_edge("node_plaza_center", "node_plaza_south")
    add_edge("node_plaza_center", "node_plaza_west")
    add_edge("node_plaza_center", "node_plaza_east")

    # Connect side buildings to plaza
    add_edge("node_plaza_west", "node_entry_iih")
    add_edge("node_plaza_west", "node_entry_arc")
    add_edge("node_plaza_east", "node_entry_canteen")
    add_edge("node_plaza_east", "node_entry_lib")
    add_edge("node_plaza_south", "node_entry_sports")

    # Connect South Courtyard Exit of Main Building if present
    if "node_exit_south" in all_nodes:
        add_edge("node_exit_south", "node_plaza_center", e_type="entry")

    # Facilities
    facilities = [
        {"id": "fac-lib", "name": "Central Library", "category": "Library", "buildingId": "central-library", "nodeId": "node_entry_lib", "icon": "BookOpen", "openHours": "08:00 AM - 10:00 PM", "description": "Over 120,000 volumes, e-journals, group study rooms, and quiet zones."},
        {"id": "fac-cafe", "name": "Campus Food Court", "category": "Dining", "buildingId": "student-center-canteen", "nodeId": "node_entry_canteen", "icon": "Coffee", "openHours": "07:30 AM - 09:30 PM", "description": "Multi-vendor food court serving hot meals, bakery, and beverages."},
        {"id": "fac-gym", "name": "Fitness Gymnasium", "category": "Sports", "buildingId": "sports-pavilion", "nodeId": "node_entry_sports", "icon": "Dumbbell", "openHours": "06:00 AM - 09:00 PM", "description": "State-of-the-art cardio and weight training equipment with certified trainers."},
        {"id": "fac-atm", "name": "Campus ATM & Banking", "category": "Banking", "buildingId": "student-center-canteen", "nodeId": "node_entry_canteen", "icon": "CreditCard", "openHours": "24/7", "description": "24-hour multi-bank automated teller machine with cash deposit."},
        {"id": "fac-fountain", "name": "Central Memorial Fountain", "category": "Landmark", "nodeId": "node_plaza_center", "icon": "Droplet", "openHours": "Always Open", "description": "Iconic campus centerpiece with seating circles and evening light shows."},
        {"id": "fac-admin", "name": "Registrar & Admissions Desk", "category": "Administration", "buildingId": "admin-building", "nodeId": "node_entry_admin", "icon": "Building", "openHours": "09:00 AM - 05:00 PM", "description": "Student paperwork, transcripts, identity cards, and fee reconciliation."},
        {"id": "fac-medical", "name": "Health & Medical Center", "category": "Health", "buildingId": "main-academic-block", "nodeId": "node_exit_north", "icon": "HeartPulse", "openHours": "24/7 Emergency", "description": "On-duty doctors, nurse station, basic pharmaceuticals, and emergency triage."}
    ]

    # Seed users
    seed_users = [
        {
            "id": "user-student-1",
            "email": "student@demo.edu",
            "name": "Alex Chen",
            "role": "student",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            "department": "Computer Science & Engineering",
            "studentId": "CS-2024-042",
            "semester": "6th Semester",
            "attendancePercentage": 93.4,
            "favouriteRooms": ["224", "101", "Seminar-Hall"],
            "assignedRooms": []
        },
        {
            "id": "user-teacher-1",
            "email": "teacher@demo.edu",
            "name": "Dr. Sarah Jenkins",
            "role": "teacher",
            "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
            "department": "Electronics & Communication Eng",
            "employeeId": "FAC-ECE-108",
            "attendancePercentage": 98.0,
            "favouriteRooms": ["101", "102", "116"],
            "assignedRooms": ["101", "102", "Seminar-Hall"]
        },
        {
            "id": "user-admin-1",
            "email": "admin@demo.edu",
            "name": "Marcus Vance",
            "role": "admin",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
            "department": "Campus Operations & Facilities",
            "employeeId": "ADM-OPS-001",
            "favouriteRooms": ["001", "201", "Seminar-Hall"],
            "assignedRooms": []
        }
    ]

    # Timetables
    timetables = {
        "student": [
            {"id": "t-s1", "day": "Monday", "time": "09:00 - 10:30 AM", "subject": "Distributed Systems & Cloud", "subjectCode": "CS601", "roomNumber": "223", "buildingId": "main-academic-block", "teacher": "Prof. Alan Turing", "type": "Lecture"},
            {"id": "t-s2", "day": "Monday", "time": "11:00 - 12:30 PM", "subject": "Deep Learning & Neural Networks", "subjectCode": "CS602", "roomNumber": "224", "buildingId": "main-academic-block", "teacher": "Dr. Geoffrey Hinton", "type": "Lecture"},
            {"id": "t-s3", "day": "Monday", "time": "02:00 - 04:00 PM", "subject": "High Performance Computing Lab", "subjectCode": "CS603L", "roomNumber": "203", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Lab"},
            {"id": "t-s4", "day": "Tuesday", "time": "09:00 - 10:30 AM", "subject": "Advanced Microprocessors", "subjectCode": "EC502", "roomNumber": "102", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Lecture"},
            {"id": "t-s5", "day": "Tuesday", "time": "11:00 - 12:30 PM", "subject": "Cryptography & Quantum Security", "subjectCode": "CS604", "roomNumber": "221", "buildingId": "main-academic-block", "teacher": "Prof. Ron Rivest", "type": "Lecture"},
            {"id": "t-s6", "day": "Wednesday", "time": "10:00 - 11:30 AM", "subject": "Software Architecture Patterns", "subjectCode": "IS401", "roomNumber": "202", "buildingId": "main-academic-block", "teacher": "Dr. Martin Fowler", "type": "Lecture"},
            {"id": "t-s7", "day": "Wednesday", "time": "02:00 - 03:30 PM", "subject": "Applied Engineering Chemistry", "subjectCode": "CH101", "roomNumber": "NCL", "buildingId": "main-academic-block", "teacher": "Dr. Marie Curie", "type": "Lab"},
            {"id": "t-s8", "day": "Thursday", "time": "09:30 - 11:00 AM", "subject": "Autonomous Systems Research", "subjectCode": "ROB701", "roomNumber": "Seminar-Hall", "buildingId": "main-academic-block", "teacher": "Dean of Engineering", "type": "Seminar"},
            {"id": "t-s9", "day": "Friday", "time": "09:00 - 10:30 AM", "subject": "Electromagnetic Fields", "subjectCode": "EC403", "roomNumber": "105", "buildingId": "main-academic-block", "teacher": "Prof. J.C. Maxwell", "type": "Lecture"},
            {"id": "t-s10", "day": "Friday", "time": "02:00 - 04:00 PM", "subject": "Capstone Project Mentorship", "subjectCode": "PRJ601", "roomNumber": "301", "buildingId": "main-academic-block", "teacher": "Faculty Committee", "type": "Tutorial"}
        ],
        "teacher": [
            {"id": "t-t1", "day": "Monday", "time": "09:00 - 10:30 AM", "subject": "VLSI Circuit Design", "subjectCode": "EC501", "roomNumber": "101", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Lecture"},
            {"id": "t-t2", "day": "Monday", "time": "02:00 - 04:00 PM", "subject": "Embedded Systems Practicum", "subjectCode": "EC503L", "roomNumber": "102", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Lab"},
            {"id": "t-t3", "day": "Tuesday", "time": "09:00 - 10:30 AM", "subject": "Advanced Microprocessors", "subjectCode": "EC502", "roomNumber": "102", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Lecture"},
            {"id": "t-t4", "day": "Wednesday", "time": "11:00 - 12:30 PM", "subject": "Department Faculty Colloquium", "subjectCode": "SEM-ECE", "roomNumber": "116", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Seminar"},
            {"id": "t-t5", "day": "Thursday", "time": "02:00 - 03:30 PM", "subject": "Research Student Consultations", "subjectCode": "OFFICE", "roomNumber": "101", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Tutorial"},
            {"id": "t-t6", "day": "Friday", "time": "10:00 - 11:30 AM", "subject": "Signal Processing Seminar", "subjectCode": "EC602", "roomNumber": "Seminar-Hall", "buildingId": "main-academic-block", "teacher": "Dr. Sarah Jenkins", "type": "Seminar"}
        ]
    }

    # Notices
    notices = [
        {"id": "not-1", "title": "End-Semester Examinations Schedule Released", "category": "Exam", "date": "Nov 24, 2026", "content": "The timetable for regular and backlog theoretical examinations is now posted on student portals. Practical exams commence on Dec 02.", "author": "Examinations Controller", "urgency": "critical"},
        {"id": "not-2", "title": "Campus AI Hackathon 2026 Registrations Open", "category": "Event", "date": "Nov 22, 2026", "content": "36-hour non-stop hackathon with $15,000 in seed prizes. Organized at the Innovation Hub. Teams of 2 to 4 students.", "author": "Innovation Council", "urgency": "important"},
        {"id": "not-3", "title": "Central Library Extended Hours During Finals", "category": "Academic", "date": "Nov 20, 2026", "content": "Starting this Monday, the Central Library reading halls will remain open until 02:00 AM daily. Night shuttle service operational at North Gate.", "author": "Chief Librarian", "urgency": "normal"},
        {"id": "not-4", "title": "Annual Athletics Meet - Track & Field Trials", "category": "Sports", "date": "Nov 18, 2026", "content": "Selection trials for Inter-University sprint and relay teams at the Sports Pavilion synthetic track this Saturday at 07:00 AM.", "author": "Department of Physical Education", "urgency": "normal"}
    ]

    # Events
    events = [
        {"id": "ev-1", "title": "Apex Hackfest: AI & Robotics 2026", "date": "Dec 05, 2026", "time": "09:00 AM - 09:00 PM", "location": "Innovation Hub & Seminar Hall", "buildingId": "innovation-hub", "roomNumber": "Seminar-Hall", "category": "Technology", "description": "Grand campus hackathon bringing together over 300 engineering innovators, industry venture capitalists, and hardware mentors.", "registeredCount": 248},
        {"id": "ev-2", "title": "Keynote: Next Frontier in Quantum Algorithms", "date": "Dec 08, 2026", "time": "02:30 PM - 04:30 PM", "location": "Main Seminar Hall (Floor 6)", "buildingId": "main-academic-block", "roomNumber": "Seminar-Hall", "category": "Academic Keynote", "description": "Distinguished lecture delivered by Google Quantum AI Senior Staff Scientist, followed by interactive Q&A and networking tea.", "registeredCount": 182},
        {"id": "ev-3", "title": "Inter-Collegiate Basketball Championship", "date": "Dec 12, 2026", "time": "10:00 AM - 06:00 PM", "location": "Athletics Pavilion Indoor Court", "buildingId": "sports-pavilion", "category": "Sports", "description": "Championship final four tournament showcasing the premier collegiate teams in the metropolitan circuit.", "registeredCount": 420}
    ]

    # Campus Config Data
    config_data = {
        "metadata": {
            "campusName": "Apex Institute of Technology",
            "tagline": "Smart College Navigation & Digital Campus System",
            "code": "APEX-MAIN",
            "walkingSpeedMps": 1.2,
            "outdoorBounds": {
                "minX": -150,
                "maxX": 150,
                "minZ": -150,
                "maxZ": 150
            }
        },
        "buildings": buildings,
        "floors": main_floors,
        "rooms": main_rooms,
        "facilities": facilities,
        "departments": [
            {"id": "CSE", "name": "CSE", "fullName": "Computer Science & Engineering", "description": "Computing systems, artificial intelligence, software architecture, and cybersecurity.", "color": "#10B981", "buildingId": "main-academic-block", "floors": [2], "hodRoomNumber": "224", "hodName": "Prof. Turing", "contactEmail": "cse@apex.edu"},
            {"id": "ISE", "name": "ISE", "fullName": "Information Science & Engineering", "description": "Data analytics, cloud infrastructure, network engineering, and information systems.", "color": "#6366F1", "buildingId": "main-academic-block", "floors": [2], "hodRoomNumber": "201", "hodName": "Dr. Lovelace", "contactEmail": "ise@apex.edu"},
            {"id": "ECE", "name": "ECE", "fullName": "Electronics & Communication Engineering", "description": "VLSI design, embedded systems, wireless communications, and signal processing.", "color": "#0284C7", "buildingId": "main-academic-block", "floors": [1], "hodRoomNumber": "101", "hodName": "Dr. Sarah Jenkins", "contactEmail": "ece@apex.edu"},
            {"id": "Math", "name": "Math", "fullName": "Department of Mathematics", "description": "Pure and applied mathematics, numerical methods, linear algebra, and discrete optimization.", "color": "#EC4899", "buildingId": "main-academic-block", "floors": [1], "hodRoomNumber": "116", "hodName": "Prof. Euler", "contactEmail": "math@apex.edu"},
            {"id": "Chemistry", "name": "Chemistry", "fullName": "Department of Chemical Sciences", "description": "Organic, analytical, engineering chemistry, and materials research.", "color": "#F59E0B", "buildingId": "main-academic-block", "floors": [0], "hodRoomNumber": "001", "hodName": "Dr. Marie Curie", "contactEmail": "chem@apex.edu"},
            {"id": "Physics", "name": "Physics", "fullName": "Department of Physics & Optics", "description": "Solid state physics, optical engineering, laser mechanics, and quantum mechanics.", "color": "#8B5CF6", "buildingId": "main-academic-block", "floors": [0], "hodRoomNumber": "Physics", "hodName": "Prof. Maxwell", "contactEmail": "physics@apex.edu"}
        ],
        "nodes": all_nodes,
        "edges": all_edges,
        "timetables": timetables,
        "notices": notices,
        "events": events,
        "seedUsers": seed_users
    }

    out_file = os.path.join("src", "data", "campus.config.json")
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(config_data, f, indent=2)

    print(f"Generated {out_file} with {len(buildings)} buildings, {len(all_nodes)} nodes, {len(all_edges)} edges!")

if __name__ == "__main__":
    generate_campus()
