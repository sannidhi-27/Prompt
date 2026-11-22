import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  MapPin, 
  Navigation, 
  X, 
  Layers, 
  Sparkles,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { searchRooms } from '../../lib/nav/search';
import { Room } from '../../data/types';

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setDestinationRoomId,
    setStartNodeId,
    setSelectedRoomId,
    setSelectedFloor,
  } = useNavStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Room[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global key listener for Ctrl/Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  // Focus input on open
  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setResults(searchRooms(query).slice(0, 8));
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [commandPaletteOpen]);

  // Live search
  useEffect(() => {
    if (!commandPaletteOpen) return;
    const res = searchRooms(query).slice(0, 8);
    setResults(res);
    setSelectedIndex(0);
  }, [query, commandPaletteOpen]);

  const handleSelect = (room: Room) => {
    setSelectedFloor(room.floor);
    setSelectedRoomId(room.id);
    setDestinationRoomId(room.id, room.number);
    setCommandPaletteOpen(false);
    navigate(`/rooms/${encodeURIComponent(room.number)}`);
  };

  const handleNavigateDirect = (room: Room, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFloor(room.floor);
    setSelectedRoomId(room.id);
    setDestinationRoomId(room.id, room.number);
    setCommandPaletteOpen(false);
    navigate('/navigate');
  };

  if (!commandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-navy-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl blueprint-card rounded-2xl shadow-2xl overflow-hidden border border-cyan/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-cyan/20 bg-navy-900/90 gap-3">
          <Search className="w-5 h-5 text-cyan animate-pulse" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search room (001, 319A), department, lab, HOD, washroom..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm md:text-base focus:outline-none font-sans"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
              } else if (e.key === 'Enter' && results[selectedIndex]) {
                e.preventDefault();
                handleSelect(results[selectedIndex]);
              }
            }}
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-cyan hover:bg-navy-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-800/40">
          {results.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <p className="text-sm">No destinations matching "{query}"</p>
              <p className="text-xs text-slate-500 mt-1 font-mono">Try searching "chem lab", "hod", "301", or "washroom"</p>
            </div>
          ) : (
            results.map((room, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={room.id}
                  onClick={() => handleSelect(room)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-xl cursor-pointer flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-cyan/15 border border-cyan/40 text-slate-100'
                      : 'hover:bg-navy-800/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs px-2 py-1 rounded bg-navy-950 text-cyan border border-cyan/30 shrink-0 font-bold">
                      {room.number}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate flex items-center gap-2">
                        <span>{room.name}</span>
                        {!room.verified && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            [CONFIRM]
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                        <span>Floor {room.floor}</span>
                        <span>•</span>
                        <span className="capitalize">{room.type}</span>
                        {room.department && (
                          <>
                            <span>•</span>
                            <span className="text-cyan/70">{room.department}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => handleNavigateDirect(room, e)}
                      className="px-2.5 py-1 rounded-lg bg-cyan text-navy-950 font-medium text-xs flex items-center gap-1 hover:bg-cyan-300 transition-colors shadow-sm"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Route</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-navy-950/80 border-t border-cyan/20 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1 py-0.5 bg-navy-800 rounded border border-slate-700">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1 py-0.5 bg-navy-800 rounded border border-slate-700">↵</kbd> Details</span>
            <span><kbd className="px-1 py-0.5 bg-navy-800 rounded border border-slate-700">ESC</kbd> Close</span>
          </div>
          <span className="text-cyan/70">141 Rooms Indexed</span>
        </div>
      </div>
    </div>
  );
};
