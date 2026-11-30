import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  DoorOpen,
  Filter,
  Layers,
  X
} from 'lucide-react';
import { campusDataService } from '../../services/campusDataService';
import { Room, RoomType } from '../../data/types';
import { floors } from '../../data/building';

export const AdminRoomsManager: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [floorFilter, setFloorFilter] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const rooms = campusDataService.getRoomsList();

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchesSearch =
        !searchQuery ||
        r.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.department && r.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (r.occupant && r.occupant.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesFloor = floorFilter === 'all' || r.floor === floorFilter;
      const matchesType = typeFilter === 'all' || r.type === typeFilter;

      return matchesSearch && matchesFloor && matchesType;
    });
  }, [rooms, searchQuery, floorFilter, typeFilter]);

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRoom) {
      campusDataService.saveRoom(editingRoom);
      setEditingRoom(null);
      setIsCreating(false);
    }
  };

  const handleDeleteRoom = (id: string) => {
    if (confirm('Are you sure you want to delete this room? This action will remove it from the directory.')) {
      campusDataService.deleteRoom(id);
    }
  };

  const handleStartCreate = () => {
    const newRoom: Room = {
      id: `room_custom_${Date.now()}`,
      buildingId: 'main-academic-block',
      number: '999',
      name: 'New Custom Room',
      floor: 0,
      type: 'classroom',
      department: 'General',
      doorNodeId: 'node_f0_j1',
      bounds: { x: 0, y: 0, width: 12, depth: 10 },
      capacity: 40,
      facilities: [],
      accessible: true,
      verified: true,
    };
    setEditingRoom(newRoom);
    setIsCreating(true);
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search room, dept, faculty..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 font-mono focus:outline-none"
          />
        </div>

        {/* Floor & Type filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Floor selector */}
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none"
          >
            <option value="all">All Floors</option>
            {floors.map((f) => (
              <option key={f.floor} value={f.floor}>
                Floor {f.shortName}
              </option>
            ))}
          </select>

          {/* Type selector */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="classroom">Classrooms</option>
            <option value="lab">Laboratories</option>
            <option value="hod">HOD Cabins</option>
            <option value="staff">Staff Rooms</option>
            <option value="washroom">Restrooms</option>
            <option value="seminar">Seminar Halls</option>
          </select>

          {/* Add Room button */}
          <button
            onClick={handleStartCreate}
            className="py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Room</span>
          </button>
        </div>
      </div>

      {/* Rooms Table */}
      <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto max-h-[550px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900/90 text-cyan-400 font-mono text-[11px] sticky top-0 border-b border-white/10 uppercase">
              <tr>
                <th className="p-3">Room No.</th>
                <th className="p-3">Name</th>
                <th className="p-3">Floor</th>
                <th className="p-3">Type</th>
                <th className="p-3">Department</th>
                <th className="p-3">In-Charge / Occupant</th>
                <th className="p-3">Survey Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans text-slate-200">
              {filteredRooms.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-mono">
                    No rooms found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-400">{room.number}</td>
                    <td className="p-3 font-medium text-white">{room.name}</td>
                    <td className="p-3 font-mono">Floor {room.floor}</td>
                    <td className="p-3 capitalize font-mono text-slate-400">{room.type}</td>
                    <td className="p-3 text-slate-300">{room.department || '—'}</td>
                    <td className="p-3 text-slate-300">{room.occupant || '—'}</td>
                    <td className="p-3">
                      {room.verified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20" title={room.confirmReason || undefined}>
                          <AlertTriangle className="w-3 h-3" /> [CONFIRM]
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingRoom({ ...room });
                            setIsCreating(false);
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-400 transition-colors"
                          title="Edit Room"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors"
                          title="Delete Room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Create Room Modal */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#050B1F] border border-cyan-500/40 rounded-2xl p-6 shadow-2xl max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-heading font-bold text-white text-base">
                {isCreating ? 'Add New Room' : `Edit Room: ${editingRoom.number}`}
              </h3>
              <button
                onClick={() => setEditingRoom(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="space-y-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">ROOM NUMBER</label>
                  <input
                    type="text"
                    value={editingRoom.number}
                    onChange={(e) => setEditingRoom({ ...editingRoom, number: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">FLOOR (0 - 6)</label>
                  <input
                    type="number"
                    min="0"
                    max="6"
                    value={editingRoom.floor}
                    onChange={(e) => setEditingRoom({ ...editingRoom, floor: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">ROOM NAME</label>
                <input
                  type="text"
                  value={editingRoom.name}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">ROOM TYPE</label>
                  <select
                    value={editingRoom.type}
                    onChange={(e) => setEditingRoom({ ...editingRoom, type: e.target.value as RoomType })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white capitalize"
                  >
                    <option value="classroom">Classroom</option>
                    <option value="lab">Lab</option>
                    <option value="hod">HOD Office</option>
                    <option value="staff">Staff Room</option>
                    <option value="washroom">Washroom</option>
                    <option value="seminar">Seminar Hall</option>
                    <option value="library">Library</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">DEPARTMENT</label>
                  <input
                    type="text"
                    value={editingRoom.department || ''}
                    onChange={(e) => setEditingRoom({ ...editingRoom, department: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">OCCUPANT / IN-CHARGE</label>
                <input
                  type="text"
                  value={editingRoom.occupant || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, occupant: e.target.value })}
                  placeholder="e.g. Dr. Sunita Rao"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="verifiedCheck"
                  checked={editingRoom.verified}
                  onChange={(e) => setEditingRoom({ ...editingRoom, verified: e.target.checked })}
                  className="accent-cyan-400 w-4 h-4 rounded"
                />
                <label htmlFor="verifiedCheck" className="text-slate-300">
                  Architectural Data Verified (Removes [CONFIRM] flag)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
