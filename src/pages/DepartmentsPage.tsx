import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
  GraduationCap, 
  MapPin, 
  Navigation, 
  UserCheck, 
  Layers, 
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { departments, getRoomsByDepartment, roomsList } from '../data/building';
import { useNavStore } from '../store/useNavStore';

export const DepartmentsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setDestinationRoomId, setSelectedFloor, setSelectedRoomId } = useNavStore();

  const deptParam = searchParams.get('dept');
  const [activeDeptId, setActiveDeptId] = useState<string>(deptParam || 'ECE');

  useEffect(() => {
    if (deptParam) {
      setActiveDeptId(deptParam);
    }
  }, [deptParam]);

  const activeDept = departments.find((d) => d.id.toLowerCase() === activeDeptId.toLowerCase()) || departments[0];
  const deptRooms = getRoomsByDepartment(activeDept.id);

  const handleNavigateRoom = (roomId: string, floor: number, roomNumber: string) => {
    setSelectedFloor(floor);
    setSelectedRoomId(roomId);
    setDestinationRoomId(roomId, roomNumber);
    navigate('/navigate');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="text-xs font-mono text-cyan tracking-wider uppercase flex items-center gap-2">
          <GraduationCap className="w-3.5 h-3.5 text-cyan" />
          <span>ACADEMIC FACULTIES</span>
        </div>
        <h1 className="text-3xl font-heading font-extrabold text-slate-100 mt-1">
          Departments & Academic Wings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Directory of College Departments, HOD suites, research laboratories, and staff rooms.
        </p>
      </div>

      {/* Department Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {departments.filter((d) => d.id !== 'General').map((d) => {
          const isActive = activeDept.id === d.id;
          return (
            <button
              key={d.id}
              onClick={() => {
                setActiveDeptId(d.id);
                setSearchParams({ dept: d.id });
              }}
              className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold transition-all border shrink-0 flex items-center gap-2 ${
                isActive
                  ? 'bg-cyan text-navy-950 border-cyan shadow-lg shadow-cyan/20 scale-[1.02]'
                  : 'bg-navy-800/80 text-slate-300 hover:text-cyan border-slate-800 hover:border-cyan/30'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span>{d.name}</span>
            </button>
          );
        })}
      </div>

      {/* Active Department Spotlight */}
      <div className="blueprint-card rounded-2xl p-6 sm:p-8 border border-cyan/30 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-cyan/20 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-navy-950 text-xs font-mono border"
                 style={{ borderColor: `${activeDept.color}60`, color: activeDept.color }}>
              <span>WING ID: {activeDept.id}</span>
              <span>•</span>
              <span>Floor {activeDept.floors.join(', ')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-100">
              {activeDept.fullName}
            </h2>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              {activeDept.description}
            </p>
          </div>

          {activeDept.hodRoomNumber && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-amber-500/30 shrink-0">
              <div className="text-[11px] font-mono text-amber-400 flex items-center gap-1.5 uppercase font-bold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>HOD Office</span>
              </div>
              <div className="text-lg font-mono font-bold text-slate-100 mt-1">
                Room {activeDept.hodRoomNumber}
              </div>
              <button
                onClick={() => {
                  const hodRoom = roomsList.find((r) => r.number === activeDept.hodRoomNumber);
                  if (hodRoom) {
                    handleNavigateRoom(hodRoom.id, hodRoom.floor, hodRoom.number);
                  }
                }}
                className="mt-3 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono flex items-center gap-1 transition-colors"
              >
                <Navigation className="w-3 h-3" />
                <span>Navigate to HOD</span>
              </button>
            </div>
          )}
        </div>

        {/* Department Rooms & Facilities Grid */}
        <div>
          <h3 className="font-heading font-bold text-base text-slate-100 mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan" />
            <span>Associated Rooms & Laboratories ({deptRooms.length})</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deptRooms.map((room) => (
              <div
                key={room.id}
                className="p-4 rounded-xl bg-navy-950/70 border border-slate-800 hover:border-cyan/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-cyan px-2 py-0.5 rounded bg-navy-900 border border-cyan/30">
                      {room.number}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 capitalize">
                      {room.type} • Floor {room.floor}
                    </span>
                  </div>
                  <h4 className="font-heading font-semibold text-sm text-slate-100">
                    {room.name}
                  </h4>
                  {room.occupant && (
                    <div className="text-xs text-amber-300/80 font-mono mt-1">
                      {room.occupant}
                    </div>
                  )}
                </div>

                <div className="pt-3 mt-3 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleNavigateRoom(room.id, room.floor, room.number)}
                    className="flex-1 py-1 px-2.5 rounded-lg bg-cyan/15 hover:bg-cyan text-cyan hover:text-navy-950 font-mono text-xs flex items-center justify-center gap-1 transition-all"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Route</span>
                  </button>
                  <Link
                    to={`/rooms/${encodeURIComponent(room.number)}`}
                    className="py-1 px-2.5 rounded-lg bg-navy-900 text-slate-300 hover:text-cyan border border-slate-700 text-xs font-mono"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
