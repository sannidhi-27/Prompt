import rawConfig from '../data/campus.config.json';
import { CampusConfig, Building, Room, NavNode, NavEdge, Notice, CampusEvent, TimetableSlot } from '../data/types';
import { CampusConfigSchema } from '../data/schema';

const STORAGE_KEY = 'campusnav_campus_config_v4';

class CampusDataService {
  private config: CampusConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): CampusConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const validated = CampusConfigSchema.safeParse(parsed);
        if (validated.success) {
          return validated.data;
        } else {
          console.warn('Stored config invalid, falling back to bundled default:', validated.error);
        }
      }
    } catch (e) {
      console.warn('Error reading from localStorage:', e);
    }
    return rawConfig as unknown as CampusConfig;
  }

  public getConfig(): CampusConfig {
    return this.config;
  }

  public saveConfig(newConfig: CampusConfig): void {
    this.config = newConfig;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    } catch (e) {
      console.error('Failed to save config to localStorage:', e);
    }
  }

  public resetToDefaults(): CampusConfig {
    localStorage.removeItem(STORAGE_KEY);
    this.config = rawConfig as unknown as CampusConfig;
    return this.config;
  }

  public exportToJson(): string {
    return JSON.stringify(this.config, null, 2);
  }

  public importFromJson(jsonString: string): { success: boolean; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      const validated = CampusConfigSchema.safeParse(parsed);
      if (!validated.success) {
        return {
          success: false,
          error: validated.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
        };
      }
      this.saveConfig(validated.data);
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Invalid JSON format' };
    }
  }

  // Building CRUD
  public getBuildings(): Building[] {
    return this.config.buildings;
  }

  public getBuildingById(id: string): Building | undefined {
    return this.config.buildings.find((b) => b.id === id);
  }

  public saveBuilding(building: Building): void {
    const idx = this.config.buildings.findIndex((b) => b.id === building.id);
    const updated = [...this.config.buildings];
    if (idx >= 0) {
      updated[idx] = building;
    } else {
      updated.push(building);
    }
    this.saveConfig({ ...this.config, buildings: updated });
  }

  public deleteBuilding(id: string): void {
    const updated = this.config.buildings.filter((b) => b.id !== id);
    this.saveConfig({ ...this.config, buildings: updated });
  }

  // Room CRUD
  public getRooms(): Record<string, Room> {
    return this.config.rooms;
  }

  public getRoomById(id: string): Room | undefined {
    return this.config.rooms[id];
  }

  public getRoomsList(): Room[] {
    return Object.values(this.config.rooms);
  }

  public saveRoom(room: Room): void {
    const updatedRooms = { ...this.config.rooms, [room.id]: room };
    this.saveConfig({ ...this.config, rooms: updatedRooms });
  }

  public deleteRoom(id: string): void {
    const updatedRooms = { ...this.config.rooms };
    delete updatedRooms[id];
    this.saveConfig({ ...this.config, rooms: updatedRooms });
  }

  // Node & Edge CRUD
  public getNodes(): Record<string, NavNode> {
    return this.config.nodes;
  }

  public getEdges(): NavEdge[] {
    return this.config.edges;
  }

  public saveNode(node: NavNode): void {
    const updatedNodes = { ...this.config.nodes, [node.id]: node };
    this.saveConfig({ ...this.config, nodes: updatedNodes });
  }

  public deleteNode(id: string): void {
    const updatedNodes = { ...this.config.nodes };
    delete updatedNodes[id];
    const updatedEdges = this.config.edges.filter((e) => e.from !== id && e.to !== id);
    this.saveConfig({ ...this.config, nodes: updatedNodes, edges: updatedEdges });
  }

  public saveEdge(edge: NavEdge): void {
    const idx = this.config.edges.findIndex((e) => e.id === edge.id);
    const updatedEdges = [...this.config.edges];
    if (idx >= 0) {
      updatedEdges[idx] = edge;
    } else {
      updatedEdges.push(edge);
    }
    this.saveConfig({ ...this.config, edges: updatedEdges });
  }

  public deleteEdge(id: string): void {
    const updatedEdges = this.config.edges.filter((e) => e.id !== id);
    this.saveConfig({ ...this.config, edges: updatedEdges });
  }

  // Notices CRUD
  public getNotices(): Notice[] {
    return this.config.notices;
  }

  public saveNotice(notice: Notice): void {
    const idx = this.config.notices.findIndex((n) => n.id === notice.id);
    const updated = [...this.config.notices];
    if (idx >= 0) {
      updated[idx] = notice;
    } else {
      updated.unshift(notice);
    }
    this.saveConfig({ ...this.config, notices: updated });
  }

  public deleteNotice(id: string): void {
    const updated = this.config.notices.filter((n) => n.id !== id);
    this.saveConfig({ ...this.config, notices: updated });
  }

  // Timetables
  public getStudentTimetable(): TimetableSlot[] {
    return this.config.timetables.student;
  }

  public getTeacherTimetable(): TimetableSlot[] {
    return this.config.timetables.teacher;
  }
}

export const campusDataService = new CampusDataService();
