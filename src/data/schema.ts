import { z } from 'zod';

export const Coordinates3DSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
});

export const Dimensions3DSchema = z.object({
  width: z.number(),
  height: z.number(),
  depth: z.number(),
});

export const BuildingSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  category: z.enum(['academic', 'administrative', 'library', 'amenity', 'sports', 'entry', 'residential']),
  description: z.string(),
  position: Coordinates3DSchema,
  dimensions: Dimensions3DSchema,
  rotationY: z.number().default(0),
  color: z.string(),
  roofColor: z.string().optional(),
  floorsCount: z.number(),
  entryNodeId: z.string(),
  indoorAvailable: z.boolean().default(false),
  departments: z.array(z.string()).default([]),
  amenities: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
});

export const RoomTypeEnum = z.enum([
  'classroom',
  'lab',
  'office',
  'hod',
  'staff',
  'library',
  'restroom',
  'washroom',
  'seminar',
  'canteen',
  'atm',
  'facility',
  'stairs',
  'lift',
  'exit'
]);

export const RoomSchema = z.object({
  id: z.string(),
  buildingId: z.string().default('main-academic-block'),
  number: z.string(),
  name: z.string(),
  floor: z.number(),
  type: RoomTypeEnum,
  department: z.string().optional(),
  doorNodeId: z.string(),
  bounds: z.object({
    x: z.number(),
    y: z.number(), // maps to 3D Z
    width: z.number(),
    depth: z.number(),
  }),
  capacity: z.number().default(40),
  inCharge: z.string().optional(),
  occupant: z.string().optional().nullable(),
  facilities: z.array(z.string()).default([]),
  verified: z.boolean().default(true),
  confirmReason: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  accessible: z.boolean().default(true),
});

export const FloorInfoSchema = z.object({
  floor: z.number(),
  name: z.string(),
  shortName: z.string(),
  description: z.string(),
  elevation: z.number(),
  buildingId: z.string(),
});

export const NodeTypeEnum = z.enum([
  'outdoor_path',
  'outdoor_gate',
  'outdoor_junction',
  'building_entry',
  'corridor',
  'junction',
  'door',
  'stairs',
  'lift',
  'exit'
]);

export const NavNodeSchema = z.object({
  id: z.string(),
  floor: z.number(), // 0 for ground/outdoor
  buildingId: z.string().optional(),
  x: z.number(),
  y: z.number(), // in 2D or 3D
  z: z.number().optional(), // 3D world elevation
  type: NodeTypeEnum,
  name: z.string().optional(),
  isExit: z.boolean().default(false),
  accessible: z.boolean().default(true),
});

export const EdgeTypeEnum = z.enum(['outdoor', 'corridor', 'stairs', 'lift', 'door', 'entry']);

export const NavEdgeSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  distance: z.number(),
  isApproximate: z.boolean().default(true),
  accessible: z.boolean().default(true),
  type: EdgeTypeEnum,
  bidirectional: z.boolean().default(true),
});

export const FacilitySchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  buildingId: z.string().optional(),
  floor: z.number().optional(),
  nodeId: z.string(),
  icon: z.string(),
  openHours: z.string(),
  description: z.string(),
});

export const DepartmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  fullName: z.string(),
  description: z.string(),
  color: z.string(),
  buildingId: z.string(),
  floors: z.array(z.number()),
  hodRoomNumber: z.string().optional(),
  hodName: z.string().optional(),
  contactEmail: z.string().optional(),
});

export const TimetableSlotSchema = z.object({
  id: z.string(),
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
  time: z.string(),
  subject: z.string(),
  subjectCode: z.string(),
  roomNumber: z.string(),
  buildingId: z.string(),
  teacher: z.string(),
  type: z.enum(['Lecture', 'Lab', 'Tutorial', 'Seminar']),
});

export const NoticeSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.enum(['Academic', 'Exam', 'Event', 'Urgent', 'Sports']),
  date: z.string(),
  content: z.string(),
  author: z.string(),
  urgency: z.enum(['normal', 'important', 'critical']),
});

export const EventSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  time: z.string(),
  location: z.string(),
  buildingId: z.string(),
  roomNumber: z.string().optional(),
  category: z.string(),
  description: z.string(),
  registeredCount: z.number().default(0),
});

export const UserRoleEnum = z.enum(['student', 'teacher', 'admin']);

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: UserRoleEnum,
  avatar: z.string().optional(),
  department: z.string().optional(),
  studentId: z.string().optional(),
  employeeId: z.string().optional(),
  semester: z.string().optional(),
  attendancePercentage: z.number().optional(),
  favouriteRooms: z.array(z.string()).default([]),
  assignedRooms: z.array(z.string()).default([]),
});

export const CampusConfigSchema = z.object({
  metadata: z.object({
    campusName: z.string(),
    tagline: z.string(),
    code: z.string(),
    walkingSpeedMps: z.number().default(1.2),
    outdoorBounds: z.object({
      minX: z.number(),
      maxX: z.number(),
      minZ: z.number(),
      maxZ: z.number(),
    }),
  }),
  buildings: z.array(BuildingSchema),
  floors: z.array(FloorInfoSchema),
  rooms: z.record(z.string(), RoomSchema),
  facilities: z.array(FacilitySchema),
  departments: z.array(DepartmentSchema),
  nodes: z.record(z.string(), NavNodeSchema),
  edges: z.array(NavEdgeSchema),
  timetables: z.object({
    student: z.array(TimetableSlotSchema),
    teacher: z.array(TimetableSlotSchema),
  }),
  notices: z.array(NoticeSchema),
  events: z.array(EventSchema),
  seedUsers: z.array(UserSchema),
});

export type CampusConfig = z.infer<typeof CampusConfigSchema>;
export type Building = z.infer<typeof BuildingSchema>;
export type Room = z.infer<typeof RoomSchema>;
export type RoomType = z.infer<typeof RoomTypeEnum>;
export type FloorInfo = z.infer<typeof FloorInfoSchema>;
export type NavNode = z.infer<typeof NavNodeSchema>;
export type NavEdge = z.infer<typeof NavEdgeSchema>;
export type Facility = z.infer<typeof FacilitySchema>;
export type Department = z.infer<typeof DepartmentSchema>;
export type TimetableSlot = z.infer<typeof TimetableSlotSchema>;
export type Notice = z.infer<typeof NoticeSchema>;
export type CampusEvent = z.infer<typeof EventSchema>;
export type User = z.infer<typeof UserSchema>;
export type UserRole = z.infer<typeof UserRoleEnum>;
