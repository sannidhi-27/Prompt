import json
import math
import os

def create_building():
    # Base configuration
    # Coordinates in meters
    # North edge Y = 22
    # North corridor Y = 16 (from X = -28 to X = 28)
    # West corridor X = -28 (from Y = 16 to Y = -22)
    # East corridor X = 28 (from Y = 16 to Y = -22)
    # Core: Lift at (0, 14), Core Stairs at (0, 20)
    # Bottom-left corner stairs at (-28, -22)
    # Bottom-right corner stairs at (28, -22)
    
    floors_meta = [
        {"floor": 0, "name": "Ground Floor", "shortName": "G", "description": "Administrative & First Year Labs (Chemistry, Physics)", "elevation": 0.0},
        {"floor": 1, "name": "First Floor", "shortName": "1", "description": "Electronics & Communication Eng (ECE), Mathematics", "elevation": 4.0},
        {"floor": 2, "name": "Second Floor", "shortName": "2", "description": "Information Science & Eng (ISE), Computer Science (CSE)", "elevation": 8.0},
        {"floor": 3, "name": "Third Floor", "shortName": "3", "description": "Classrooms & Faculty Offices (301-320)", "elevation": 12.0},
        {"floor": 4, "name": "Fourth Floor", "shortName": "4", "description": "Advanced Lecture Halls & Staff Rooms", "elevation": 16.0},
        {"floor": 5, "name": "Fifth Floor", "shortName": "5", "description": "Upper Division Classrooms & Research Labs", "elevation": 20.0},
        {"floor": 6, "name": "Sixth Floor", "shortName": "6", "description": "Main Seminar Hall & Executive Classrooms", "elevation": 24.0},
    ]

    for f in floors_meta:
        f["bounds"] = {"minX": -36, "maxX": 36, "minY": -26, "maxY": 26}

    departments = [
        {"id": "ECE", "name": "ECE", "fullName": "Electronics & Communication Engineering", "description": "Department of ECE laboratories, faculty rooms and classrooms", "color": "#38BDF8", "floors": [1], "hodRoomNumber": "101"},
        {"id": "ISE", "name": "ISE", "fullName": "Information Science & Engineering", "description": "Department of ISE labs, research cells and staff rooms", "color": "#818CF8", "floors": [2], "hodRoomNumber": "201"},
        {"id": "CSE", "name": "CSE", "fullName": "Computer Science & Engineering", "description": "Department of CSE computing centers, AI labs and offices", "color": "#34D399", "floors": [2], "hodRoomNumber": "224"},
        {"id": "Math", "name": "Math", "fullName": "Department of Mathematics", "description": "Mathematics faculty offices and tutoring center", "color": "#F472B6", "floors": [1], "hodRoomNumber": "116"},
        {"id": "Chemistry", "name": "Chemistry", "fullName": "Department of Chemistry", "description": "Chemical Sciences & Engineering Chemistry research labs", "color": "#FBBF24", "floors": [0], "hodRoomNumber": "001"},
        {"id": "Physics", "name": "Physics", "fullName": "Department of Physics", "description": "Engineering Physics labs and optics research center", "color": "#A78BFA", "floors": [0], "hodRoomNumber": "Physics"},
        {"id": "Administration", "name": "Administration", "fullName": "College Administration", "description": "Executive offices, seminar halls and principal facilities", "color": "#FB7185", "floors": [0, 6]},
        {"id": "General", "name": "General", "fullName": "General Campus Facilities", "description": "Restrooms, vertical transit, and common student areas", "color": "#94A3B8", "floors": [0, 1, 2, 3, 4, 5, 6]}
    ]

    rooms = {}
    nodes = {}
    edges = []
    edge_set = set()

    def add_node(node_id, floor, x, y, n_type, name=None, room_id=None, is_exit=False, accessible=True):
        nodes[node_id] = {
            "id": node_id,
            "floor": floor,
            "x": round(float(x), 2),
            "y": round(float(y), 2),
            "type": n_type,
            "name": name or node_id,
            "roomId": room_id,
            "isExit": is_exit,
            "accessible": accessible
        }
        return node_id

    def add_edge(n1, n2, e_type="corridor", accessible=True, custom_dist=None):
        if n1 not in nodes or n2 not in nodes:
            raise ValueError(f"Missing node for edge: {n1} - {n2}")
        pair_key = tuple(sorted([n1, n2]))
        if pair_key in edge_set:
            return
        edge_set.add(pair_key)
        
        node1 = nodes[n1]
        node2 = nodes[n2]
        if custom_dist is not None:
            dist = custom_dist
        else:
            dx = node1["x"] - node2["x"]
            dy = node1["y"] - node2["y"]
            dz = (node1["floor"] - node2["floor"]) * 4.0
            dist = round(math.sqrt(dx*dx + dy*dy + dz*dz), 2)
            
        edge_id = f"e_{n1}_{n2}"
        edges.append({
            "id": edge_id,
            "from": n1,
            "to": n2,
            "distance": max(1.0, dist),
            "isApproximate": True,
            "accessible": accessible,
            "type": e_type,
            "bidirectional": True
        })

    def add_room(r_id, number, name, floor, r_type, door_node_id, bounds, 
                 dept="General", verified=True, confirm_reason=None, aliases=None,
                 description=None, accessible=True, occupant=None):
        rooms[r_id] = {
            "id": r_id,
            "number": number,
            "name": name,
            "floor": floor,
            "type": r_type,
            "department": dept,
            "doorNodeId": door_node_id,
            "bounds": bounds,
            "verified": verified,
            "confirmReason": confirm_reason,
            "aliases": aliases or [number, name],
            "description": description or f"{name} on Floor {floor}",
            "accessible": accessible,
            "occupant": occupant
        }
        return r_id

    # Common vertical core nodes across floors
    # Lift: at (0, 14) on all floors 0 to 6
    for f in range(7):
        add_node(f"node_lift_f{f}", f, 0, 14, "lift", f"Central Lift (Floor {f})", accessible=True)

    # Connect lift across floors vertically
    for f in range(6):
        add_edge(f"node_lift_f{f}", f"node_lift_f{f+1}", e_type="lift", accessible=True, custom_dist=4.0)

    # Core stairs: at (0, 20) on floors 0 to 5
    for f in range(6):
        add_node(f"node_stairs_core_f{f}", f, 0, 20, "stairs", f"Central Core Stairs (Floor {f})", accessible=False)

    # Connect core stairs vertically
    for f in range(5):
        add_edge(f"node_stairs_core_f{f}", f"node_stairs_core_f{f+1}", e_type="stairs", accessible=False, custom_dist=5.5)

    # Bottom-left corner stairs: at (-28, -22) on floors 0 to 5
    for f in range(6):
        add_node(f"node_stairs_bl_f{f}", f, -28, -22, "stairs", f"South-West Stairs (Floor {f})", accessible=False)

    for f in range(5):
        add_edge(f"node_stairs_bl_f{f}", f"node_stairs_bl_f{f+1}", e_type="stairs", accessible=False, custom_dist=5.5)

    # Bottom-right corner stairs: at (28, -22) on floors 0 to 5
    for f in range(6):
        add_node(f"node_stairs_br_f{f}", f, 28, -22, "stairs", f"South-East Stairs (Floor {f})", accessible=False)

    for f in range(5):
        add_edge(f"node_stairs_br_f{f}", f"node_stairs_br_f{f+1}", e_type="stairs", accessible=False, custom_dist=5.5)

    # Build floor by floor corridor nodes and rooms
    for f in range(7):
        # North corridor nodes along Y = 16:
        # Junction West-North: (-28, 16)
        # Top-left corridor nodes: (-22, 16), (-16, 16), (-10, 16), (-4, 16)
        # Central core junction: (0, 16)
        # Top-right corridor nodes: (4, 16), (10, 16), (16, 16), (22, 16)
        # Junction East-North: (28, 16)
        
        jn_nw = add_node(f"node_corridor_nw_f{f}", f, -28, 16, "junction", f"North-West Junction F{f}")
        c_tl1 = add_node(f"node_corridor_tl1_f{f}", f, -22, 16, "corridor")
        c_tl2 = add_node(f"node_corridor_tl2_f{f}", f, -16, 16, "corridor")
        c_tl3 = add_node(f"node_corridor_tl3_f{f}", f, -10, 16, "corridor")
        c_tl4 = add_node(f"node_corridor_tl4_f{f}", f, -4, 16, "corridor")
        
        jn_core = add_node(f"node_corridor_core_f{f}", f, 0, 16, "junction", f"Central Core Lobby F{f}")
        
        c_tr1 = add_node(f"node_corridor_tr1_f{f}", f, 4, 16, "corridor")
        c_tr2 = add_node(f"node_corridor_tr2_f{f}", f, 10, 16, "corridor")
        c_tr3 = add_node(f"node_corridor_tr3_f{f}", f, 16, 16, "corridor")
        c_tr4 = add_node(f"node_corridor_tr4_f{f}", f, 22, 16, "corridor")
        jn_ne = add_node(f"node_corridor_ne_f{f}", f, 28, 16, "junction", f"North-East Junction F{f}")
        
        # Link north corridor segments
        add_edge(jn_nw, c_tl1)
        add_edge(c_tl1, c_tl2)
        add_edge(c_tl2, c_tl3)
        add_edge(c_tl3, c_tl4)
        add_edge(c_tl4, jn_core)
        add_edge(jn_core, c_tr1)
        add_edge(c_tr1, c_tr2)
        add_edge(c_tr2, c_tr3)
        add_edge(c_tr3, c_tr4)
        add_edge(c_tr4, jn_ne)
        
        # Connect lift to central core lobby on every floor
        add_edge(jn_core, f"node_lift_f{f}", e_type="corridor", accessible=True)
        
        # Connect core stairs to central core lobby on floors 0-5
        if f <= 5:
            add_edge(jn_core, f"node_stairs_core_f{f}", e_type="corridor", accessible=True)

        # West corridor nodes along X = -28:
        c_w1 = add_node(f"node_corridor_w1_f{f}", f, -28, 8, "corridor")
        c_w2 = add_node(f"node_corridor_w2_f{f}", f, -28, 0, "corridor")
        c_w3 = add_node(f"node_corridor_w3_f{f}", f, -28, -8, "corridor")
        c_w4 = add_node(f"node_corridor_w4_f{f}", f, -28, -16, "corridor")
        
        add_edge(jn_nw, c_w1)
        add_edge(c_w1, c_w2)
        add_edge(c_w2, c_w3)
        add_edge(c_w3, c_w4)
        
        if f <= 5:
            add_edge(c_w4, f"node_stairs_bl_f{f}", e_type="corridor", accessible=True)

        # East corridor nodes along X = 28:
        c_e1 = add_node(f"node_corridor_e1_f{f}", f, 28, 8, "corridor")
        c_e2 = add_node(f"node_corridor_e2_f{f}", f, 28, 0, "corridor")
        c_e3 = add_node(f"node_corridor_e3_f{f}", f, 28, -8, "corridor")
        c_e4 = add_node(f"node_corridor_e4_f{f}", f, 28, -16, "corridor")
        
        add_edge(jn_ne, c_e1)
        add_edge(c_e1, c_e2)
        add_edge(c_e2, c_e3)
        add_edge(c_e3, c_e4)
        
        if f <= 5:
            add_edge(c_e4, f"node_stairs_br_f{f}", e_type="corridor", accessible=True)

    # GROUND FLOOR EXITS & SPECIAL NODES (Floor 0)
    # Main North entrance
    exit_north = add_node("node_exit_north", 0, 0, 10, "exit", "Main North Entrance / Exit", is_exit=True, accessible=True)
    add_edge("node_corridor_core_f0", exit_north, e_type="exit")
    
    # South courtyard exit
    exit_south = add_node("node_exit_south", 0, 0, -22, "exit", "South Courtyard Exit", is_exit=True, accessible=True)
    c_south_cross_w = add_node("node_south_cross_w", 0, -14, -22, "corridor")
    c_south_cross_e = add_node("node_south_cross_e", 0, 14, -22, "corridor")
    add_edge("node_stairs_bl_f0", c_south_cross_w)
    add_edge(c_south_cross_w, exit_south)
    add_edge(exit_south, c_south_cross_e)
    add_edge(c_south_cross_e, "node_stairs_br_f0")
    
    # West & East Emergency Exits
    exit_west = add_node("node_exit_west", 0, -32, -22, "exit", "West Emergency Exit", is_exit=True, accessible=True)
    add_edge("node_stairs_bl_f0", exit_west, e_type="exit")
    exit_east = add_node("node_exit_east", 0, 32, -22, "exit", "East Emergency Exit", is_exit=True, accessible=True)
    add_edge("node_stairs_br_f0", exit_east, e_type="exit")

    # Add Exit Rooms for discovery / navigation
    add_room("room-exit-north", "Exit-Main", "Main North Entrance / Exit", 0, "exit", exit_north, 
             {"x": 0, "y": 8, "width": 6, "depth": 3}, dept="General",
             aliases=["main entrance", "front gate", "north exit", "exit", "entrance", "ground exit"])
    add_room("room-exit-south", "Exit-South", "South Courtyard Exit", 0, "exit", exit_south,
             {"x": 0, "y": -24, "width": 6, "depth": 3}, dept="General",
             aliases=["courtyard exit", "south exit", "ground exit south"])
    add_room("room-exit-west", "Exit-West", "West Emergency Exit", 0, "exit", exit_west,
             {"x": -34, "y": -22, "width": 4, "depth": 3}, dept="General",
             aliases=["west exit", "emergency exit west", "fire exit west"])
    add_room("room-exit-east", "Exit-East", "East Emergency Exit", 0, "exit", exit_east,
             {"x": 34, "y": -22, "width": 4, "depth": 3}, dept="General",
             aliases=["east exit", "emergency exit east", "fire exit east"])

    # Helper function to place top rooms
    # top-left rooms occupy X between -28 and -2, centered along Y = 22
    # top-right rooms occupy X between 2 and 28, centered along Y = 22
    def layout_top_rooms(floor, left_room_specs, right_room_specs):
        # left_room_specs: list of dicts {num, name, type, dept, verified, confirm_reason, aliases, occupant}
        n_left = len(left_room_specs)
        w_left = 24.0 / max(1, n_left)
        for i, spec in enumerate(left_room_specs):
            rx = -26.0 + (i + 0.5) * w_left
            ry = 22.0
            r_id = f"room_{spec['num'].lower().replace(' ', '_')}_f{floor}_{i}"
            d_node_id = add_node(f"door_{r_id}", floor, rx, 17.5, "door", f"Door to {spec['name']}")
            # connect door to nearest corridor node
            # find closest among node_corridor_tl1..4, jn_nw, jn_core
            c_candidates = [f"node_corridor_nw_f{floor}", f"node_corridor_tl1_f{floor}", 
                            f"node_corridor_tl2_f{floor}", f"node_corridor_tl3_f{floor}", 
                            f"node_corridor_tl4_f{floor}", f"node_corridor_core_f{floor}"]
            closest_c = min(c_candidates, key=lambda cid: abs(nodes[cid]["x"] - rx))
            add_edge(d_node_id, closest_c, e_type="door")
            
            add_room(
                r_id=r_id,
                number=spec["num"],
                name=spec["name"],
                floor=floor,
                r_type=spec.get("type", "classroom"),
                door_node_id=d_node_id,
                bounds={"x": round(rx, 2), "y": round(ry, 2), "width": round(w_left - 0.4, 2), "depth": 5.0},
                dept=spec.get("dept", "General"),
                verified=spec.get("verified", True),
                confirm_reason=spec.get("confirm_reason"),
                aliases=spec.get("aliases", [spec["num"], spec["name"]]),
                description=spec.get("description"),
                occupant=spec.get("occupant")
            )

        n_right = len(right_room_specs)
        w_right = 24.0 / max(1, n_right)
        for i, spec in enumerate(right_room_specs):
            rx = 2.0 + (i + 0.5) * w_right
            ry = 22.0
            r_id = f"room_{spec['num'].lower().replace(' ', '_')}_f{floor}_{i}"
            d_node_id = add_node(f"door_{r_id}", floor, rx, 17.5, "door", f"Door to {spec['name']}")
            c_candidates = [f"node_corridor_core_f{floor}", f"node_corridor_tr1_f{floor}", 
                            f"node_corridor_tr2_f{floor}", f"node_corridor_tr3_f{floor}", 
                            f"node_corridor_tr4_f{floor}", f"node_corridor_ne_f{floor}"]
            closest_c = min(c_candidates, key=lambda cid: abs(nodes[cid]["x"] - rx))
            add_edge(d_node_id, closest_c, e_type="door")
            
            add_room(
                r_id=r_id,
                number=spec["num"],
                name=spec["name"],
                floor=floor,
                r_type=spec.get("type", "classroom"),
                door_node_id=d_node_id,
                bounds={"x": round(rx, 2), "y": round(ry, 2), "width": round(w_right - 0.4, 2), "depth": 5.0},
                dept=spec.get("dept", "General"),
                verified=spec.get("verified", True),
                confirm_reason=spec.get("confirm_reason"),
                aliases=spec.get("aliases", [spec["num"], spec["name"]]),
                description=spec.get("description"),
                occupant=spec.get("occupant")
            )

    def layout_column_rooms(floor, left_col_specs, right_col_specs):
        n_left = len(left_col_specs)
        h_left = 30.0 / max(1, n_left)
        for i, spec in enumerate(left_col_specs):
            rx = -34.0
            ry = 12.0 - (i + 0.5) * h_left
            r_id = f"room_{spec['num'].lower().replace(' ', '_')}_f{floor}_{i}_col"
            d_node_id = add_node(f"door_{r_id}", floor, -29.5, ry, "door", f"Door to {spec['name']}")
            w_candidates = [f"node_corridor_nw_f{floor}", f"node_corridor_w1_f{floor}", 
                            f"node_corridor_w2_f{floor}", f"node_corridor_w3_f{floor}", 
                            f"node_corridor_w4_f{floor}"]
            if floor <= 5:
                w_candidates.append(f"node_stairs_bl_f{floor}")
            closest_w = min(w_candidates, key=lambda cid: abs(nodes[cid]["y"] - ry))
            add_edge(d_node_id, closest_w, e_type="door")
            
            add_room(
                r_id=r_id,
                number=spec["num"],
                name=spec["name"],
                floor=floor,
                r_type=spec.get("type", "classroom"),
                door_node_id=d_node_id,
                bounds={"x": round(rx, 2), "y": round(ry, 2), "width": 5.5, "depth": round(h_left - 0.6, 2)},
                dept=spec.get("dept", "General"),
                verified=spec.get("verified", True),
                confirm_reason=spec.get("confirm_reason"),
                aliases=spec.get("aliases", [spec["num"], spec["name"]]),
                description=spec.get("description"),
                occupant=spec.get("occupant")
            )

        n_right = len(right_col_specs)
        h_right = 30.0 / max(1, n_right)
        for i, spec in enumerate(right_col_specs):
            rx = 34.0
            ry = 12.0 - (i + 0.5) * h_right
            r_id = f"room_{spec['num'].lower().replace(' ', '_')}_f{floor}_{i}_col"
            d_node_id = add_node(f"door_{r_id}", floor, 29.5, ry, "door", f"Door to {spec['name']}")
            e_candidates = [f"node_corridor_ne_f{floor}", f"node_corridor_e1_f{floor}", 
                            f"node_corridor_e2_f{floor}", f"node_corridor_e3_f{floor}", 
                            f"node_corridor_e4_f{floor}"]
            if floor <= 5:
                e_candidates.append(f"node_stairs_br_f{floor}")
            closest_e = min(e_candidates, key=lambda cid: abs(nodes[cid]["y"] - ry))
            add_edge(d_node_id, closest_e, e_type="door")
            
            add_room(
                r_id=r_id,
                number=spec["num"],
                name=spec["name"],
                floor=floor,
                r_type=spec.get("type", "classroom"),
                door_node_id=d_node_id,
                bounds={"x": round(rx, 2), "y": round(ry, 2), "width": 5.5, "depth": round(h_right - 0.6, 2)},
                dept=spec.get("dept", "General"),
                verified=spec.get("verified", True),
                confirm_reason=spec.get("confirm_reason"),
                aliases=spec.get("aliases", [spec["num"], spec["name"]]),
                description=spec.get("description"),
                occupant=spec.get("occupant")
            )

    # -------------------------------------------------------------
    # FLOOR 0 (Ground Floor):
    # top-left 002[CONFIRM dup],003,004,005,006; 
    # top-right 007,008,009,010; 
    # left 001 (HOD) Chemistry; 
    # right 011[CONFIRM dup],012,NCL,Physics; 
    # core: Gents WC, Ladies WC, lift.
    # -------------------------------------------------------------
    f0_tl = [
        {"num": "002", "name": "Room 002", "type": "classroom", "dept": "General", "verified": False, "confirm_reason": "Potential duplicate room number 002 on ground floor", "aliases": ["002", "Room 002", "Classroom 002"]},
        {"num": "003", "name": "Room 003", "type": "classroom", "dept": "General", "aliases": ["003", "Room 003"]},
        {"num": "004", "name": "Room 004", "type": "classroom", "dept": "General", "aliases": ["004", "Room 004"]},
        {"num": "005", "name": "Room 005", "type": "classroom", "dept": "General", "aliases": ["005", "Room 005"]},
        {"num": "006", "name": "Room 006", "type": "classroom", "dept": "General", "aliases": ["006", "Room 006"]}
    ]
    f0_tr = [
        {"num": "007", "name": "Room 007", "type": "classroom", "dept": "General", "aliases": ["007", "Room 007"]},
        {"num": "008", "name": "Room 008", "type": "classroom", "dept": "General", "aliases": ["008", "Room 008"]},
        {"num": "009", "name": "Room 009", "type": "classroom", "dept": "General", "aliases": ["009", "Room 009"]},
        {"num": "010", "name": "Room 010", "type": "classroom", "dept": "General", "aliases": ["010", "Room 010"]}
    ]
    f0_left = [
        {"num": "001", "name": "HOD Chemistry (Room 001)", "type": "hod", "dept": "Chemistry", "aliases": ["001", "HOD Chemistry", "chem hod", "chemistry head", "hod chem"], "occupant": "Head of Chemistry Dept"}
    ]
    f0_right = [
        {"num": "011", "name": "Room 011", "type": "classroom", "dept": "General", "verified": False, "confirm_reason": "Duplicate room number 011 recorded in survey", "aliases": ["011", "Room 011"]},
        {"num": "012", "name": "Room 012", "type": "classroom", "dept": "General", "aliases": ["012", "Room 012"]},
        {"num": "NCL", "name": "National Chemical Laboratory (NCL)", "type": "lab", "dept": "Chemistry", "aliases": ["NCL", "National Chemical Lab", "chem lab", "chemistry lab", "research lab chemistry"]},
        {"num": "Physics", "name": "Physics Laboratory & Dept", "type": "lab", "dept": "Physics", "aliases": ["Physics", "Physics Lab", "phy lab", "physics department", "hod physics"]}
    ]
    layout_top_rooms(0, f0_tl, f0_tr)
    layout_column_rooms(0, f0_left, f0_right)

    # Core Ground: Gents WC, Ladies WC, lift
    door_f0_gents = add_node("door_f0_core_gents", 0, -4, 13, "door", "Door to Ground Gents WC")
    add_edge(door_f0_gents, "node_corridor_core_f0", e_type="door")
    add_room("room-f0-core-gents", "Gents-WC-0", "Gents WC (Ground Floor Core)", 0, "washroom", door_f0_gents,
             {"x": -5, "y": 12, "width": 4.5, "depth": 4}, dept="General",
             aliases=["gents wc", "mens toilet", "gents washroom", "boys restroom ground", "restroom 0"])

    door_f0_ladies = add_node("door_f0_core_ladies", 0, 4, 13, "door", "Door to Ground Ladies WC")
    add_edge(door_f0_ladies, "node_corridor_core_f0", e_type="door")
    add_room("room-f0-core-ladies", "Ladies-WC-0", "Ladies WC (Ground Floor Core)", 0, "washroom", door_f0_ladies,
             {"x": 5, "y": 12, "width": 4.5, "depth": 4}, dept="General",
             aliases=["ladies wc", "womens toilet", "ladies washroom", "girls restroom ground", "restroom 0"])

    # Core Lift Room f0
    add_room("room-f0-lift", "Lift-0", "Central Lift (Ground Floor)", 0, "lift", "node_lift_f0",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift ground", "elevator ground", "elevator", "lift"])

    # -------------------------------------------------------------
    # FLOOR 1:
    # top-left 103[CONFIRM dup],104,105,106,107; 
    # top-right 108-113; 
    # left 103,102,101 (HOD, ECE); 
    # right 114,115 (Math),116 (HOD).
    # -------------------------------------------------------------
    f1_tl = [
        {"num": "103", "name": "Room 103 (Top Wing) [CONFIRM]", "type": "classroom", "dept": "ECE", "verified": False, "confirm_reason": "Duplicate room number 103 (also present in left wing)", "aliases": ["103", "Room 103 north", "103 duplicate"]},
        {"num": "104", "name": "Room 104", "type": "classroom", "dept": "ECE", "aliases": ["104", "Room 104"]},
        {"num": "105", "name": "Room 105", "type": "classroom", "dept": "ECE", "aliases": ["105", "Room 105"]},
        {"num": "106", "name": "Room 106", "type": "classroom", "dept": "ECE", "aliases": ["106", "Room 106"]},
        {"num": "107", "name": "Room 107", "type": "classroom", "dept": "ECE", "aliases": ["107", "Room 107"]}
    ]
    f1_tr = [
        {"num": "108", "name": "Room 108", "type": "classroom", "dept": "ECE", "aliases": ["108", "Room 108"]},
        {"num": "109", "name": "Room 109", "type": "classroom", "dept": "ECE", "aliases": ["109", "Room 109"]},
        {"num": "110", "name": "Room 110", "type": "classroom", "dept": "ECE", "aliases": ["110", "Room 110"]},
        {"num": "111", "name": "Room 111", "type": "classroom", "dept": "ECE", "aliases": ["111", "Room 111"]},
        {"num": "112", "name": "Room 112", "type": "classroom", "dept": "ECE", "aliases": ["112", "Room 112"]},
        {"num": "113", "name": "Room 113", "type": "classroom", "dept": "ECE", "aliases": ["113", "Room 113"]}
    ]
    f1_left = [
        {"num": "103", "name": "Room 103 (ECE West)", "type": "classroom", "dept": "ECE", "aliases": ["103 west", "Room 103 ece", "103"]},
        {"num": "102", "name": "Room 102 (ECE Lab)", "type": "lab", "dept": "ECE", "aliases": ["102", "Room 102", "ece lab"]},
        {"num": "101", "name": "HOD ECE (Room 101)", "type": "hod", "dept": "ECE", "aliases": ["101", "HOD ECE", "ece hod", "head ece", "electronics hod"], "occupant": "Head of ECE Dept"}
    ]
    f1_right = [
        {"num": "114", "name": "Room 114", "type": "classroom", "dept": "Math", "aliases": ["114", "Room 114"]},
        {"num": "115", "name": "Mathematics Department (Room 115)", "type": "staff", "dept": "Math", "aliases": ["115", "Math Dept", "maths staff room", "mathematics", "room 115"]},
        {"num": "116", "name": "HOD Mathematics (Room 116)", "type": "hod", "dept": "Math", "aliases": ["116", "HOD Math", "math hod", "hod mathematics"], "occupant": "Head of Mathematics Dept"}
    ]
    layout_top_rooms(1, f1_tl, f1_tr)
    layout_column_rooms(1, f1_left, f1_right)
    add_room("room-f1-lift", "Lift-1", "Central Lift (Floor 1)", 1, "lift", "node_lift_f1",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift 1", "elevator 1"])

    # -------------------------------------------------------------
    # FLOOR 2:
    # top-left 204-213; 
    # top-right 214-220; 
    # left 203,202 (Staff room),201 (ISE HOD); 
    # right 221,222,223 (CSE),224 (HOD); 
    # Ladies WC in core.
    # -------------------------------------------------------------
    f2_tl = [{"num": str(n), "name": f"Room {n}", "type": "classroom", "dept": "ISE", "aliases": [str(n), f"Room {n}"]} for n in range(204, 214)]
    f2_tr = [{"num": str(n), "name": f"Room {n}", "type": "classroom", "dept": "CSE", "aliases": [str(n), f"Room {n}"]} for n in range(214, 221)]
    f2_left = [
        {"num": "203", "name": "Room 203 (ISE Lab)", "type": "lab", "dept": "ISE", "aliases": ["203", "Room 203", "ise lab"]},
        {"num": "202", "name": "ISE Staff Room (Room 202)", "type": "staff", "dept": "ISE", "aliases": ["202", "ISE Staff", "ise faculty", "staff room 202"]},
        {"num": "201", "name": "HOD ISE (Room 201)", "type": "hod", "dept": "ISE", "aliases": ["201", "HOD ISE", "ise hod", "head ise", "information science hod"], "occupant": "Head of ISE Dept"}
    ]
    f2_right = [
        {"num": "221", "name": "Room 221", "type": "classroom", "dept": "CSE", "aliases": ["221", "Room 221"]},
        {"num": "222", "name": "Room 222", "type": "classroom", "dept": "CSE", "aliases": ["222", "Room 222"]},
        {"num": "223", "name": "Room 223 (CSE Lab)", "type": "lab", "dept": "CSE", "aliases": ["223", "Room 223", "cse lab", "computer science lab"]},
        {"num": "224", "name": "HOD CSE (Room 224)", "type": "hod", "dept": "CSE", "aliases": ["224", "HOD CSE", "cse hod", "head cse", "computer science hod"], "occupant": "Head of CSE Dept"}
    ]
    layout_top_rooms(2, f2_tl, f2_tr)
    layout_column_rooms(2, f2_left, f2_right)
    
    # Ladies WC in core
    door_f2_ladies = add_node("door_f2_core_ladies", 2, 4, 13, "door", "Door to Floor 2 Ladies WC")
    add_edge(door_f2_ladies, "node_corridor_core_f2", e_type="door")
    add_room("room-f2-core-ladies", "Ladies-WC-2", "Ladies WC (Floor 2 Core)", 2, "washroom", door_f2_ladies,
             {"x": 5, "y": 12, "width": 4.5, "depth": 4}, dept="General",
             aliases=["ladies wc", "womens toilet floor 2", "restroom 2", "ladies washroom 2"])
    add_room("room-f2-lift", "Lift-2", "Central Lift (Floor 2)", 2, "lift", "node_lift_f2",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift 2", "elevator 2"])

    # -------------------------------------------------------------
    # FLOOR 3:
    # top-left 305-312; 
    # top-right 314-319 [313 missing CONFIRM]; 
    # left 304,303,302,301 (HOD); 
    # right 319A,319B (Staff),320 (HOD); 
    # Gents WC in core.
    # -------------------------------------------------------------
    f3_tl = [{"num": str(n), "name": f"Room {n}", "type": "classroom", "dept": "General", "aliases": [str(n), f"Room {n}"]} for n in range(305, 313)]
    f3_tr = []
    # 313 missing CONFIRM
    f3_tr.append({"num": "313", "name": "Room 313 [CONFIRM Missing]", "type": "classroom", "dept": "General", "verified": False, "confirm_reason": "Room 313 skipped in architectural numbering, marked missing for physical verification", "aliases": ["313", "Room 313 missing"]})
    for n in range(314, 320):
        f3_tr.append({"num": str(n), "name": f"Room {n}", "type": "classroom", "dept": "General", "aliases": [str(n), f"Room {n}"]})
    
    f3_left = [
        {"num": "304", "name": "Room 304", "type": "classroom", "dept": "General", "aliases": ["304", "Room 304"]},
        {"num": "303", "name": "Room 303", "type": "classroom", "dept": "General", "aliases": ["303", "Room 303"]},
        {"num": "302", "name": "Room 302", "type": "classroom", "dept": "General", "aliases": ["302", "Room 302"]},
        {"num": "301", "name": "HOD Office (Room 301)", "type": "hod", "dept": "General", "aliases": ["301", "HOD 301", "hod office 301", "head 301"], "occupant": "Head of Department (Floor 3)"}
    ]
    f3_right = [
        {"num": "319A", "name": "Room 319A", "type": "classroom", "dept": "General", "aliases": ["319A", "Room 319A"]},
        {"num": "319B", "name": "Faculty Staff Room (Room 319B)", "type": "staff", "dept": "General", "aliases": ["319B", "Staff Room 319B", "faculty room 319B"]},
        {"num": "320", "name": "HOD Office (Room 320)", "type": "hod", "dept": "General", "aliases": ["320", "HOD 320", "hod room 320", "head 320"], "occupant": "Head of Department (Floor 3 East)"}
    ]
    layout_top_rooms(3, f3_tl, f3_tr)
    layout_column_rooms(3, f3_left, f3_right)

    # Gents WC in core
    door_f3_gents = add_node("door_f3_core_gents", 3, -4, 13, "door", "Door to Floor 3 Gents WC")
    add_edge(door_f3_gents, "node_corridor_core_f3", e_type="door")
    add_room("room-f3-core-gents", "Gents-WC-3", "Gents WC (Floor 3 Core)", 3, "washroom", door_f3_gents,
             {"x": -5, "y": 12, "width": 4.5, "depth": 4}, dept="General",
             aliases=["gents wc", "mens toilet floor 3", "restroom 3", "gents washroom 3"])
    add_room("room-f3-lift", "Lift-3", "Central Lift (Floor 3)", 3, "lift", "node_lift_f3",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift 3", "elevator 3"])

    # -------------------------------------------------------------
    # FLOOR 4:
    # top-left 404-412; 
    # top-right 413-418 [CONFIRM]; 
    # left 403,402,401; 
    # right 419 (HOD), Staff room.
    # -------------------------------------------------------------
    f4_tl = [{"num": str(n), "name": f"Room {n}", "type": "classroom", "dept": "General", "aliases": [str(n), f"Room {n}"]} for n in range(404, 413)]
    f4_tr = [{"num": str(n), "name": f"Room {n} [CONFIRM]", "type": "classroom", "dept": "General", "verified": False, "confirm_reason": "Floor 4 top-right wing numbering requires physical verification", "aliases": [str(n), f"Room {n}"]} for n in range(413, 419)]
    f4_left = [
        {"num": "403", "name": "Room 403", "type": "classroom", "dept": "General", "aliases": ["403", "Room 403"]},
        {"num": "402", "name": "Room 402", "type": "classroom", "dept": "General", "aliases": ["402", "Room 402"]},
        {"num": "401", "name": "Room 401", "type": "classroom", "dept": "General", "aliases": ["401", "Room 401"]}
    ]
    f4_right = [
        {"num": "419", "name": "HOD Office (Room 419)", "type": "hod", "dept": "General", "aliases": ["419", "HOD 419", "head 419", "hod room 419"], "occupant": "Head of Department (Floor 4)"},
        {"num": "Staff-4", "name": "Faculty Staff Room (Floor 4 Right)", "type": "staff", "dept": "General", "aliases": ["Staff room 4", "faculty staff room 4", "staff 4"]}
    ]
    layout_top_rooms(4, f4_tl, f4_tr)
    layout_column_rooms(4, f4_left, f4_right)
    add_room("room-f4-lift", "Lift-4", "Central Lift (Floor 4)", 4, "lift", "node_lift_f4",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift 4", "elevator 4"])

    # -------------------------------------------------------------
    # FLOOR 5:
    # top 509-516 [left end CONFIRM]; 
    # left 503,502,501 (HOD); 
    # right 517,518, Staff room, HOD [CONFIRM duplicates].
    # -------------------------------------------------------------
    # Top 509-516 split across left and right or top edge:
    # 509-512 on left, 513-516 on right, left end [CONFIRM] -> 509, 510 marked verified: False
    f5_tl = [
        {"num": "509", "name": "Room 509 [CONFIRM Left End]", "type": "classroom", "dept": "General", "verified": False, "confirm_reason": "Floor 5 left end room boundary requires physical confirmation", "aliases": ["509", "Room 509"]},
        {"num": "510", "name": "Room 510 [CONFIRM Left End]", "type": "classroom", "dept": "General", "verified": False, "confirm_reason": "Floor 5 left end room boundary requires physical confirmation", "aliases": ["510", "Room 510"]},
        {"num": "511", "name": "Room 511", "type": "classroom", "dept": "General", "aliases": ["511", "Room 511"]},
        {"num": "512", "name": "Room 512", "type": "classroom", "dept": "General", "aliases": ["512", "Room 512"]}
    ]
    f5_tr = [
        {"num": "513", "name": "Room 513", "type": "classroom", "dept": "General", "aliases": ["513", "Room 513"]},
        {"num": "514", "name": "Room 514", "type": "classroom", "dept": "General", "aliases": ["514", "Room 514"]},
        {"num": "515", "name": "Room 515", "type": "classroom", "dept": "General", "aliases": ["515", "Room 515"]},
        {"num": "516", "name": "Room 516", "type": "classroom", "dept": "General", "aliases": ["516", "Room 516"]}
    ]
    f5_left = [
        {"num": "503", "name": "Room 503", "type": "classroom", "dept": "General", "aliases": ["503", "Room 503"]},
        {"num": "502", "name": "Room 502", "type": "classroom", "dept": "General", "aliases": ["502", "Room 502"]},
        {"num": "501", "name": "HOD Office (Room 501)", "type": "hod", "dept": "General", "aliases": ["501", "HOD 501", "head 501"], "occupant": "Head of Department (Floor 5)"}
    ]
    f5_right = [
        {"num": "517", "name": "Room 517", "type": "classroom", "dept": "General", "aliases": ["517", "Room 517"]},
        {"num": "518", "name": "Room 518", "type": "classroom", "dept": "General", "aliases": ["518", "Room 518"]},
        {"num": "Staff-5", "name": "Faculty Staff Room (Floor 5 Right)", "type": "staff", "dept": "General", "aliases": ["Staff room 5", "faculty staff room 5"]},
        {"num": "HOD-5-Dup", "name": "HOD Office (Floor 5 Right) [CONFIRM Duplicate]", "type": "hod", "dept": "General", "verified": False, "confirm_reason": "Duplicate HOD office designation on Floor 5 right wing", "aliases": ["HOD 5 right", "HOD duplicate", "HOD-5-Dup"], "occupant": "HOD Office"}
    ]
    layout_top_rooms(5, f5_tl, f5_tr)
    layout_column_rooms(5, f5_left, f5_right)
    add_room("room-f5-lift", "Lift-5", "Central Lift (Floor 5)", 5, "lift", "node_lift_f5",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift 5", "elevator 5"])

    # -------------------------------------------------------------
    # FLOOR 6 (CORRECTED):
    # top-left 603,604,605,606,607; 609 [608 missing CONFIRM]; 
    # LEFT side: 602, Ladies toilet, Gents toilet; 
    # RIGHT side: Seminar Hall plus Gents toilet and Ladies toilet [a third "bathroom" label is CONFIRM]; 
    # lift only in core.
    # -------------------------------------------------------------
    f6_tl = [
        {"num": "603", "name": "Room 603", "type": "classroom", "dept": "Administration", "aliases": ["603", "Room 603"]},
        {"num": "604", "name": "Room 604", "type": "classroom", "dept": "Administration", "aliases": ["604", "Room 604"]},
        {"num": "605", "name": "Room 605", "type": "classroom", "dept": "Administration", "aliases": ["605", "Room 605"]},
        {"num": "606", "name": "Room 606", "type": "classroom", "dept": "Administration", "aliases": ["606", "Room 606"]},
        {"num": "607", "name": "Room 607", "type": "classroom", "dept": "Administration", "aliases": ["607", "Room 607"]}
    ]
    f6_tr = [
        {"num": "608", "name": "Room 608 [CONFIRM Missing]", "type": "classroom", "dept": "Administration", "verified": False, "confirm_reason": "Room 608 missing / skipped between 607 and 609", "aliases": ["608", "Room 608"]},
        {"num": "609", "name": "Room 609", "type": "classroom", "dept": "Administration", "aliases": ["609", "Room 609"]}
    ]
    f6_left = [
        {"num": "602", "name": "Room 602", "type": "classroom", "dept": "Administration", "aliases": ["602", "Room 602"]},
        {"num": "Ladies-Toilet-6W", "name": "Ladies Toilet (Floor 6 West)", "type": "washroom", "dept": "General", "aliases": ["ladies toilet 6w", "girls restroom 6 west", "ladies wc 6 west", "washroom 6 west ladies"]},
        {"num": "Gents-Toilet-6W", "name": "Gents Toilet (Floor 6 West)", "type": "washroom", "dept": "General", "aliases": ["gents toilet 6w", "mens restroom 6 west", "gents wc 6 west", "washroom 6 west gents"]}
    ]
    f6_right = [
        {"num": "Seminar-Hall", "name": "Main Seminar Hall (Floor 6 East)", "type": "seminar", "dept": "Administration", "aliases": ["seminar hall", "main auditorium", "conference hall", "auditorium floor 6", "seminar room"]},
        {"num": "Gents-Toilet-6E", "name": "Gents Toilet (Floor 6 East)", "type": "washroom", "dept": "General", "aliases": ["gents toilet 6e", "mens restroom 6 east", "gents wc 6 east", "washroom 6 east gents"]},
        {"num": "Ladies-Toilet-6E", "name": "Ladies Toilet (Floor 6 East)", "type": "washroom", "dept": "General", "aliases": ["ladies toilet 6e", "girls restroom 6 east", "ladies wc 6 east", "washroom 6 east ladies"]},
        {"num": "Bath-6E-Dup", "name": "Auxiliary Restroom (Floor 6 East) [CONFIRM]", "type": "washroom", "dept": "General", "verified": False, "confirm_reason": "Third bathroom designation on Floor 6 East wing requires physical verification", "aliases": ["third bathroom 6", "auxiliary restroom 6", "bathroom confirm 6"]}
    ]
    layout_top_rooms(6, f6_tl, f6_tr)
    layout_column_rooms(6, f6_left, f6_right)
    add_room("room-f6-lift", "Lift-6", "Central Lift (Floor 6)", 6, "lift", "node_lift_f6",
             {"x": 0, "y": 14, "width": 3, "depth": 3}, dept="General",
             aliases=["lift 6", "elevator 6"])

    data = {
        "metadata": {
            "name": "CampusNav 3D - Engineering & Science Complex",
            "code": "CAMPUS-MAIN",
            "floorsCount": 7,
            "groundFloor": 0,
            "topFloor": 6,
            "walkingSpeedMps": 1.2,
            "units": "meters",
            "approximateDistances": True
        },
        "floors": floors_meta,
        "rooms": rooms,
        "nodes": nodes,
        "edges": edges,
        "departments": departments
    }

    # Connectivity verification: check that all rooms are reachable from Ground Floor Main Exit
    start_node = "node_exit_north"
    adjacency = {}
    for n in nodes:
        adjacency[n] = []
    for e in edges:
        adjacency[e["from"]].append(e["to"])
        if e["bidirectional"]:
            adjacency[e["to"]].append(e["from"])

    visited = set()
    queue = [start_node]
    visited.add(start_node)
    while queue:
        curr = queue.pop(0)
        for neighbor in adjacency[curr]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

    unreachable_nodes = [nid for nid in nodes if nid not in visited]
    unreachable_rooms = [r["number"] for r in rooms.values() if r["doorNodeId"] not in visited]
    
    print(f"Total Floors: {len(floors_meta)}")
    print(f"Total Rooms: {len(rooms)}")
    print(f"Total Nodes: {len(nodes)}")
    print(f"Total Edges: {len(edges)}")
    print(f"Unreachable nodes count: {len(unreachable_nodes)}")
    print(f"Unreachable rooms count: {len(unreachable_rooms)}")

    if unreachable_rooms:
        print("ERROR: Unreachable rooms found:", unreachable_rooms)
        raise RuntimeError("Disconnected rooms exist in generated graph")

    out_path = os.path.join("src", "data", "building.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    print(f"Successfully generated {out_path}!")

if __name__ == "__main__":
    create_building()
