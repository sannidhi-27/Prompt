import { describe, it, expect } from 'vitest';
import { roomsList, nodes, getRoomsByFloor } from '../../data/building';
import { findRoute } from './router';
import { searchRooms } from './search';

describe('CampusNav 3D Navigation System', () => {
  const startNodeId = 'node_exit_north'; // Ground floor main entrance

  it('1) Every room is reachable from the ground floor main entrance', () => {
    expect(roomsList.length).toBeGreaterThan(50);

    const unreachable: string[] = [];

    for (const room of roomsList) {
      const doorNode = nodes[room.doorNodeId];
      expect(doorNode).toBeDefined();

      const route = findRoute(startNodeId, room.doorNodeId, {
        destinationRoomId: room.id,
      });

      if (!route) {
        unreachable.push(`Room ${room.number} (${room.name}) on floor ${room.floor}`);
      } else {
        expect(route.path.length).toBeGreaterThan(0);
        expect(route.steps.length).toBeGreaterThan(0);
      }
    }

    expect(unreachable).toEqual([]);
  });

  it('2) Accessible mode never uses stairs across all floors', () => {
    // Test navigation to destinations on every floor in accessible mode
    for (let floor = 0; floor <= 6; floor++) {
      const floorRooms = getRoomsByFloor(floor);
      const testRoom = floorRooms[0];
      expect(testRoom).toBeDefined();

      const route = findRoute(startNodeId, testRoom.doorNodeId, {
        mode: 'accessible',
        destinationRoomId: testRoom.id,
      });

      expect(route).not.toBeNull();
      if (route) {
        expect(route.isAccessible).toBe(true);
        expect(route.hasStairs).toBe(false);

        // Verify none of the path nodes are stairs
        for (const nodeId of route.path) {
          const node = nodes[nodeId];
          expect(node.type).not.toBe('stairs');
        }

        // If cross-floor, verify it used the lift
        if (floor > 0) {
          expect(route.hasLift).toBe(true);
        }
      }
    }
  });

  it('3) Blocked edge successfully re-routes around obstacles', () => {
    // Route from North-West junction to Central Core Lobby on Ground floor
    const nodeA = 'node_corridor_nw_f0';
    const nodeB = 'node_corridor_core_f0';

    // Normal direct route
    const normalRoute = findRoute(nodeA, nodeB);
    expect(normalRoute).not.toBeNull();
    const normalPath = normalRoute!.path;

    // Block an edge in the north corridor: node_corridor_tl1_f0 <-> node_corridor_tl2_f0
    const blockedEdge = {
      from: 'node_corridor_tl1_f0',
      to: 'node_corridor_tl2_f0',
    };

    const reRoute = findRoute(nodeA, nodeB, {
      blockedEdges: [blockedEdge],
    });

    expect(reRoute).not.toBeNull();
    // Verify the blocked segment is not in the re-routed path
    const path = reRoute!.path;
    for (let i = 0; i < path.length - 1; i++) {
      const isBlocked =
        (path[i] === blockedEdge.from && path[i + 1] === blockedEdge.to) ||
        (path[i] === blockedEdge.to && path[i + 1] === blockedEdge.from);
      expect(isBlocked).toBe(false);
    }
  });

  it('4) Floor 6 has toilets on both sides (West and East)', () => {
    const floor6Rooms = getRoomsByFloor(6);
    const washrooms = floor6Rooms.filter((r) => r.type === 'washroom');

    expect(washrooms.length).toBeGreaterThanOrEqual(4);

    const westToilets = washrooms.filter((r) => r.bounds.x < 0);
    const eastToilets = washrooms.filter((r) => r.bounds.x > 0);

    // Verify both sides have toilets
    expect(westToilets.length).toBeGreaterThanOrEqual(2);
    expect(eastToilets.length).toBeGreaterThanOrEqual(2);

    // Verify Ladies and Gents on West side
    const westHasLadies = westToilets.some((r) => r.name.toLowerCase().includes('ladies'));
    const westHasGents = westToilets.some((r) => r.name.toLowerCase().includes('gents'));
    expect(westHasLadies).toBe(true);
    expect(westHasGents).toBe(true);

    // Verify Ladies and Gents on East side
    const eastHasLadies = eastToilets.some((r) => r.name.toLowerCase().includes('ladies'));
    const eastHasGents = eastToilets.some((r) => r.name.toLowerCase().includes('gents'));
    expect(eastHasLadies).toBe(true);
    expect(eastHasGents).toBe(true);
  });

  it('5) Fuzzy search works for numbers, names, departments and aliases', () => {
    // Number search
    const r001 = searchRooms('001');
    expect(r001.length).toBeGreaterThan(0);
    expect(r001[0].number).toBe('001');

    // Alias search
    const chemLab = searchRooms('chem lab');
    expect(chemLab.length).toBeGreaterThan(0);
    expect(chemLab.some((r) => r.number === 'NCL' || r.department === 'Chemistry')).toBe(true);

    // HOD search
    const eceHod = searchRooms('ece hod');
    expect(eceHod.length).toBeGreaterThan(0);
    expect(eceHod.some((r) => r.number === '101')).toBe(true);

    // Seminar search
    const seminar = searchRooms('seminar hall');
    expect(seminar.length).toBeGreaterThan(0);
    expect(seminar.some((r) => r.number === 'Seminar-Hall')).toBe(true);
  });

  it('6) Outdoor North Gate connects to Indoor multi-floor routes', () => {
    // Route from North Gate to Floor 2 CSE HOD
    const outdoorStart = 'node_gate_north';
    const indoorDestDoor = 'door_room_224_f2_3_col';

    const route = findRoute(outdoorStart, indoorDestDoor, {
      destinationRoomId: 'room_224_f2_3_col',
    });

    expect(route).not.toBeNull();
    if (route) {
      expect(route.path.length).toBeGreaterThan(3);
      expect(route.path[0]).toBe('node_gate_north');
      expect(route.path[route.path.length - 1]).toBe('door_room_224_f2_3_col');
      expect(route.floorsCovered).toContain(0);
      expect(route.floorsCovered).toContain(2);
      expect(route.totalDistance).toBeGreaterThan(50);
    }
  });

  it('7) Seed accounts authenticate correctly with proper roles', async () => {
    const { authService } = await import('../../services/authService');

    // Student
    const studentAuth = await authService.login('student@demo.edu', 'student');
    expect(studentAuth.success).toBe(true);
    expect(studentAuth.user?.role).toBe('student');

    // Teacher
    const teacherAuth = await authService.login('teacher@demo.edu', 'teacher');
    expect(teacherAuth.success).toBe(true);
    expect(teacherAuth.user?.role).toBe('teacher');

    // Admin
    const adminAuth = await authService.login('admin@demo.edu', 'admin');
    expect(adminAuth.success).toBe(true);
    expect(adminAuth.user?.role).toBe('admin');

    // Invalid email
    const invalidAuth = await authService.login('unknown@demo.edu', 'student');
    expect(invalidAuth.success).toBe(false);
  });
});
