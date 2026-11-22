import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Navigation, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Layers, 
  GraduationCap,
  Sparkles,
  Accessibility
} from 'lucide-react';
import { searchRooms } from '../lib/nav/search';
import { floors, departments } from '../data/building';
import { useNavStore } from '../store/useNavStore';
import { Room } from '../data/types';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setDestinationRoomId, setSelectedFloor, setSelectedRoomId } = useNavStore();

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedFloorFilter, setSelectedFloorFilter] = useState<number | null>(null);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('All');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('All');
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const results = useMemo(() => {
    return searchRooms(query, {
      floor: selectedFloorFilter,
      department: selectedDeptFilter === 'All' ? null : selectedDeptFilter,
      type: selectedTypeFilter === 'All' ? null : selectedTypeFilter,
      accessibleOnly,
      verifiedOnly,
    });
  }, [query, selectedFloorFilter, selectedDeptFilter, selectedTypeFilter, accessibleOnly, verifiedOnly]);

  const handleNavigate = (room: Room) => {
    setSelectedFloor(room.floor);
    setSelectedRoomId(room.id);
    setDestinationRoomId(room.id, room.number);
    navigate('/navigate');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs font-mono text-cyan tracking-wider uppercase flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-cyan animate-pulse" />
          <span>CAMPUS DIRECTORY RADAR</span>
        </div>
        <h1 className="text-3xl font-heading font-extrabold text-slate-100 mt-1">
          Search Rooms & Facilities
        </h1>
        <p className="text-sm text-slate-400 mt-1 font-sans">
          Fuzzy match room numbers, staff designations, departments, labs, and washrooms.
        </p>
      </div>

      {/* Main Search Bar */}
      <div className="blueprint-card rounded-2xl p-4 border border-cyan/30 shadow-xl space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-cyan absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchParams(e.target.value ? { q: e.target.value } : {});
            }}
            placeholder="Search by room number (e.g. 001, 204), name, 'chem lab', 'ece hod', 'ladies wc'..."
            className="w-full bg-navy-950/80 border border-cyan/30 rounded-xl pl-12 pr-4 py-3.5 text-sm sm:text-base text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan transition-colors"
          />
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-mono">
          {/* Floor filter */}
          <div className="flex items-center gap-1 bg-navy-950/70 p-1 rounded-lg border border-slate-800">
            <span className="text-slate-400 px-2">Floor:</span>
            <button
              onClick={() => setSelectedFloorFilter(null)}
              className={`px-2 py-1 rounded ${
                selectedFloorFilter === null
                  ? 'bg-cyan text-navy-950 font-bold'
                  : 'text-slate-300 hover:text-cyan'
              }`}
            >
              All
            </button>
            {floors.map((f) => (
              <button
                key={f.floor}
                onClick={() => setSelectedFloorFilter(f.floor)}
                className={`px-2 py-1 rounded ${
                  selectedFloorFilter === f.floor
                    ? 'bg-cyan text-navy-950 font-bold'
                    : 'text-slate-300 hover:text-cyan'
                }`}
              >
                {f.shortName}
              </button>
            ))}
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-1 bg-navy-950/70 p-1 rounded-lg border border-slate-800">
            <span className="text-slate-400 px-2">Dept:</span>
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="bg-transparent text-cyan focus:outline-none cursor-pointer pr-2"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id} className="bg-navy-900 text-slate-100">
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-1 bg-navy-950/70 p-1 rounded-lg border border-slate-800">
            <span className="text-slate-400 px-2">Type:</span>
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="bg-transparent text-cyan focus:outline-none cursor-pointer pr-2 capitalize"
            >
              <option value="All">All Types</option>
              {['classroom', 'hod', 'staff', 'lab', 'washroom', 'seminar', 'exit'].map((t) => (
                <option key={t} value={t} className="bg-navy-900 text-slate-100 capitalize">
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Accessible Checkbox */}
          <button
            onClick={() => setAccessibleOnly(!accessibleOnly)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
              accessibleOnly
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 font-bold'
                : 'bg-navy-950/70 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Accessibility className="w-3.5 h-3.5" />
            <span>Accessible Only</span>
          </button>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-mono text-slate-400">
        <span>Found {results.length} locations matching filters</span>
        <span>Laser Survey Verified: {results.filter((r) => r.verified).length}</span>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((room) => (
          <div
            key={room.id}
            className="blueprint-card blueprint-card-hover rounded-xl p-4 border border-cyan/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="px-2.5 py-1 rounded bg-navy-950 border border-cyan/40 text-cyan font-mono font-bold text-sm">
                  {room.number}
                </span>
                <div className="flex items-center gap-1.5">
                  {room.verified ? (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </span>
                  ) : (
                    <span 
                      className="flex items-center gap-1 text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30"
                      title={room.confirmReason || 'Pending physical survey'}
                    >
                      <AlertTriangle className="w-3 h-3" />
                      [CONFIRM]
                    </span>
                  )}
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-navy-800 text-slate-300 border border-slate-700">
                    Floor {room.floor}
                  </span>
                </div>
              </div>

              <h3 className="font-heading font-bold text-base text-slate-100 mt-2">
                {room.name}
              </h3>

              <div className="text-xs text-slate-400 mt-1 capitalize font-mono">
                <span>{room.type}</span>
                {room.department && (
                  <>
                    <span> • </span>
                    <span className="text-cyan">{room.department}</span>
                  </>
                )}
              </div>

              {room.description && (
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {room.description}
                </p>
              )}
            </div>

            {/* Card Actions */}
            <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <button
                onClick={() => handleNavigate(room)}
                className="flex-1 py-1.5 px-3 rounded-lg bg-cyan text-navy-950 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-cyan-300 transition-colors shadow-sm"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Navigate</span>
              </button>

              <Link
                to={`/rooms/${encodeURIComponent(room.number)}`}
                className="py-1.5 px-3 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 border border-slate-700 hover:border-cyan/40 text-xs font-mono transition-colors"
              >
                Inspect
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
