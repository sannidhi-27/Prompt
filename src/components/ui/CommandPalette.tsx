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
  AlertCircle,
  Building2,
  Clock,
  GraduationCap,
  FlaskConical,
  Coffee,
  Bath
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { useCampusStore } from '../../store/useCampusStore';
import { searchUnified, UnifiedSearchResult } from '../../lib/nav/search';

const RECENT_KEY = 'campusnav_recent_searches';

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setDestinationRoomId,
    setSelectedRoomId,
    setSelectedFloor,
  } = useNavStore();

  const { setFocusedBuildingId, enterBuilding } = useCampusStore();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [results, setResults] = useState<UnifiedSearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_KEY);
      if (stored) setRecentSearches(JSON.parse(stored).slice(0, 4));
    } catch (e) {
      // ignore
    }
  }, []);

  const saveRecent = (term: string) => {
    try {
      const filtered = recentSearches.filter((t) => t.toLowerCase() !== term.toLowerCase());
      const updated = [term, ...filtered].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch (e) {
      // ignore
    }
  };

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
      setResults(searchUnified(query, activeCategory).slice(0, 8));
      setSelectedIndex(0);
    } else {
      setQuery('');
      setActiveCategory('all');
    }
  }, [commandPaletteOpen]);

  // Live search
  useEffect(() => {
    if (!commandPaletteOpen) return;
    const res = searchUnified(query, activeCategory).slice(0, 8);
    setResults(res);
    setSelectedIndex(0);
  }, [query, activeCategory, commandPaletteOpen]);

  const handleSelect = (item: UnifiedSearchResult) => {
    saveRecent(item.title);
    setCommandPaletteOpen(false);

    if (item.kind === 'building') {
      setFocusedBuildingId(item.id);
      if (item.id === 'main-academic-block') {
        enterBuilding(item.id);
        navigate('/indoor');
      } else {
        navigate('/campus');
      }
    } else if (item.room) {
      setSelectedFloor(item.room.floor);
      setSelectedRoomId(item.room.id);
      setDestinationRoomId(item.room.id, item.room.number);
      navigate(`/rooms/${encodeURIComponent(item.room.number)}`);
    }
  };

  const handleNavigateDirect = (item: UnifiedSearchResult, e: React.MouseEvent) => {
    e.stopPropagation();
    saveRecent(item.title);
    setCommandPaletteOpen(false);

    if (item.kind === 'building') {
      const entranceNodeId = `node_${item.id.replace(/-/g, '_')}_entry`;
      setDestinationRoomId(entranceNodeId, `${item.title} Entry`);
      navigate('/navigate');
    } else if (item.room) {
      setSelectedFloor(item.room.floor);
      setSelectedRoomId(item.room.id);
      setDestinationRoomId(item.room.id, item.room.number);
      navigate('/navigate');
    }
  };

  if (!commandPaletteOpen) return null;

  const categories = [
    { id: 'all', label: 'All Places' },
    { id: 'rooms', label: 'Classrooms' },
    { id: 'buildings', label: 'Buildings' },
    { id: 'faculty', label: 'Faculty & HOD' },
    { id: 'labs', label: 'Labs' },
    { id: 'facilities', label: 'Facilities' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl bg-[#050B1F]/95 rounded-2xl shadow-2xl overflow-hidden border border-cyan-500/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-cyan-500/20 bg-slate-900/90 gap-3">
          <Search className="w-5 h-5 text-cyan-400 animate-pulse" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search room (001, 319A), library, chem lab, canteen, ISE HOD..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-400 text-sm md:text-base focus:outline-none font-sans"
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
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Chips Bar */}
        <div className="px-4 py-2 border-b border-white/5 bg-slate-900/50 flex gap-1.5 overflow-x-auto scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1 rounded-full text-xs font-mono shrink-0 transition-colors ${
                activeCategory === cat.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200 border border-white/5 bg-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Recent Searches (if query is empty and has recents) */}
        {!query && recentSearches.length > 0 && (
          <div className="px-4 py-2.5 bg-slate-900/30 border-b border-white/5 flex items-center gap-2 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="font-mono text-[11px] text-slate-500">Recent:</span>
            <div className="flex gap-1.5 overflow-x-auto">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-[11px] truncate"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-800/40">
          {results.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <p className="text-sm">No destinations matching "{query}"</p>
              <p className="text-xs text-slate-500 mt-1 font-mono">Try searching "chem lab", "hod", "301", "library", or "canteen"</p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-xl cursor-pointer flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-cyan-500/15 border border-cyan-500/40 text-slate-100 shadow-md'
                      : 'hover:bg-slate-800/60 text-slate-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-950 text-cyan-400 border border-cyan-500/30 shrink-0 font-bold">
                      {item.code || item.badge.slice(0, 4)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate flex items-center gap-2">
                        <span>{item.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                          {item.badge}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                        <span>{item.subtitle}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => handleNavigateDirect(item, e)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-sm transition-colors"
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
        <div className="px-4 py-2.5 bg-slate-950/80 border-t border-cyan-500/20 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">↑↓</kbd> Select</span>
            <span><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">↵</kbd> View</span>
            <span><kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">ESC</kbd> Close</span>
          </div>
          <span className="text-cyan-400/80">308 Nodes • 141 Rooms • 8 Buildings</span>
        </div>
      </div>
    </div>
  );
};
