import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Navigation, 
  Box, 
  Search, 
  Layers, 
  ShieldAlert, 
  ArrowRight, 
  Compass, 
  Zap, 
  CheckCircle2, 
  Sparkles,
  MapPin,
  Clock,
  Accessibility
} from 'lucide-react';
import { departments, floors, roomsList } from '../data/building';
import { useNavStore } from '../store/useNavStore';

export const LandingPage: React.FC = () => {
  const { setSelectedFloor, setDestinationRoomId } = useNavStore();

  const handleQuickDest = (roomId: string, floor: number) => {
    setSelectedFloor(floor);
    setDestinationRoomId(roomId);
  };

  return (
    <div className="relative min-h-screen bg-navy-900 text-slate-100 overflow-hidden">
      {/* Blueprint Grid Background Pattern */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-30 pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headlines & CTA */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Tag Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan/10 border border-cyan/30 text-cyan text-xs font-mono">
              <Zap className="w-3.5 h-3.5 text-cyan animate-pulse" />
              <span>SKETCH TO HOLOGRAM • 7 FLOORS</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold tracking-tight text-slate-100 leading-tight">
              Indoor Navigation <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan via-sky-400 to-indigo-400 glow-cyan">
                Engineered for College
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl font-sans">
              Navigate seamlessly across all 7 floors (Ground to Sixth). Find laboratories, HOD offices, lecture halls, and accessible transit routes with precision A* indoor pathfinding.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/navigate"
                className="px-6 py-3.5 rounded-xl bg-cyan text-navy-950 font-heading font-bold text-sm sm:text-base flex items-center gap-2 hover:bg-cyan-300 transition-all shadow-xl shadow-cyan/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Navigation className="w-4 h-4" />
                <span>Start Navigation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/explorer"
                className="px-6 py-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-cyan border border-cyan/40 font-heading font-bold text-sm sm:text-base flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Box className="w-4 h-4 text-cyan" />
                <span>3D Hologram Explorer</span>
              </Link>

              <Link
                to="/emergency"
                className="px-4 py-3.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-sm font-medium flex items-center gap-1.5 transition-colors"
                title="Immediate nearest emergency exit path"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Evacuation Route</span>
              </Link>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-cyan/15 font-mono text-xs">
              <div className="blueprint-card p-3 rounded-xl border border-cyan/20">
                <div className="text-cyan font-bold text-lg font-heading">7 Floors</div>
                <div className="text-slate-400 text-[11px]">Ground to Sixth</div>
              </div>
              <div className="blueprint-card p-3 rounded-xl border border-cyan/20">
                <div className="text-cyan font-bold text-lg font-heading">141 Rooms</div>
                <div className="text-slate-400 text-[11px]">Verified & Survey</div>
              </div>
              <div className="blueprint-card p-3 rounded-xl border border-cyan/20">
                <div className="text-cyan font-bold text-lg font-heading">1.2 m/s</div>
                <div className="text-slate-400 text-[11px]">Walk Pace Timing</div>
              </div>
              <div className="blueprint-card p-3 rounded-xl border border-cyan/20">
                <div className="text-emerald-400 font-bold text-lg font-heading">Step-Free</div>
                <div className="text-slate-400 text-[11px]">Accessible Lifts</div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Hand-Drawn Plan that Draws Itself with SVG Stroke Animation */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="blueprint-card rounded-2xl p-4 sm:p-6 border border-cyan/40 shadow-2xl relative overflow-hidden group">
              <div className="flex items-center justify-between pb-3 border-b border-cyan/20 mb-4">
                <div className="text-xs font-mono text-cyan flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan animate-ping" />
                  <span>ARCHITECTURAL DRAWING LIVE</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">ISOMETRIC LEVEL 0 - 6</span>
              </div>

              {/* Animated Self-Drawing SVG Plan */}
              <div className="relative aspect-[4/3] w-full flex items-center justify-center bg-navy-950/70 rounded-xl overflow-hidden p-2">
                <svg
                  viewBox="0 0 400 300"
                  className="w-full h-full"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="cyanLine" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Blueprint Grid Lines */}
                  <g opacity="0.15" stroke="#22D3EE" strokeWidth="0.5">
                    {[50, 100, 150, 200, 250, 300, 350].map((x) => (
                      <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="300" />
                    ))}
                    {[50, 100, 150, 200, 250].map((y) => (
                      <line key={`y-${y}`} x1="0" y1={y} x2="400" y2={y} />
                    ))}
                  </g>

                  {/* Outer Slab Drawing with Motion Stroke */}
                  <motion.rect
                    x="40"
                    y="30"
                    width="320"
                    height="240"
                    rx="8"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="2"
                    initial={{ pathLength: 0 } as any}
                    animate={{ pathLength: 1 } as any}
                    transition={{ duration: 2.5, ease: "easeInOut" }}
                  />

                  {/* U-Shaped Corridor Outline */}
                  <motion.path
                    d="M 90 230 L 90 90 L 310 90 L 310 230"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="3"
                    strokeDasharray="6,4"
                    initial={{ pathLength: 0 } as any}
                    animate={{ pathLength: 1 } as any}
                    transition={{ duration: 2.0, delay: 0.5, ease: "easeInOut" }}
                  />

                  {/* Central Core (Stairs + Lift) */}
                  <motion.rect
                    x="165"
                    y="40"
                    width="70"
                    height="70"
                    fill="rgba(99, 102, 241, 0.15)"
                    stroke="#818CF8"
                    strokeWidth="1.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                  />
                  <text x="200" y="75" fill="#C7D2FE" fontSize="10" fontFamily="JetBrains Mono" textAnchor="middle">
                    CORE LIFT
                  </text>

                  {/* Top Edge Rooms (002-010) */}
                  {[50, 85, 120, 245, 280, 315].map((x, i) => (
                    <motion.rect
                      key={x}
                      x={x}
                      y="40"
                      width="30"
                      height="35"
                      fill="rgba(56, 189, 248, 0.1)"
                      stroke="#38BDF8"
                      strokeWidth="1"
                      rx="3"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 1.5 + i * 0.1, duration: 0.4 }}
                    />
                  ))}

                  {/* Left Column Rooms (001 HOD Chem) */}
                  <motion.rect
                    x="45"
                    y="95"
                    width="35"
                    height="45"
                    fill="rgba(245, 158, 11, 0.2)"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                    rx="3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2.2 }}
                  />
                  <text x="62" y="122" fill="#FDE68A" fontSize="8" fontFamily="JetBrains Mono" textAnchor="middle">
                    001 HOD
                  </text>

                  {/* Right Column Rooms (NCL, Physics) */}
                  <motion.rect
                    x="320"
                    y="95"
                    width="35"
                    height="45"
                    fill="rgba(16, 185, 129, 0.2)"
                    stroke="#10B981"
                    strokeWidth="1.5"
                    rx="3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2.4 }}
                  />
                  <text x="337" y="122" fill="#A7F3D0" fontSize="8" fontFamily="JetBrains Mono" textAnchor="middle">
                    NCL LAB
                  </text>

                  {/* Animated Hologram Path with Glowing Marker */}
                  <motion.path
                    d="M 200 260 L 200 90 L 62 90 L 62 110"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    filter="url(#glow)"
                    initial={{ pathLength: 0 } as any}
                    animate={{ pathLength: 1 } as any}
                    transition={{ duration: 2.5, delay: 2.5, ease: "easeInOut" }}
                  />

                  {/* Pulsing Start & Target Dots */}
                  <motion.circle
                    cx="200"
                    cy="260"
                    r="5"
                    fill="#10B981"
                    initial={{ scale: 0 }}
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ delay: 2.8, duration: 1.5, repeat: Infinity }}
                  />
                  <motion.circle
                    cx="62"
                    cy="110"
                    r="5"
                    fill="#22D3EE"
                    initial={{ scale: 0 }}
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ delay: 3.2, duration: 1.5, repeat: Infinity }}
                  />
                </svg>

                <div className="absolute bottom-3 right-3 text-[10px] font-mono text-cyan/70 bg-navy-950/80 px-2 py-0.5 rounded border border-cyan/20">
                  A* ROUTE: 38m • 32s
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Vector Schematic #C-3D</span>
                <Link to="/explorer" className="text-cyan hover:underline flex items-center gap-1 font-semibold">
                  Launch 3D Hologram →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Departments Grid */}
      <section className="py-16 px-4 lg:px-8 max-w-7xl mx-auto border-t border-cyan/15">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs font-mono text-cyan tracking-wider uppercase">ACADEMIC WINGS</div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-100 mt-1">
              Departments & Special Facilities
            </h2>
          </div>
          <Link
            to="/departments"
            className="text-cyan text-sm font-mono hover:underline flex items-center gap-1 self-start md:self-auto"
          >
            <span>View All Departments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.filter((d) => d.id !== 'General').map((dept) => (
            <div
              key={dept.id}
              className="blueprint-card blueprint-card-hover rounded-xl p-5 border border-cyan/20 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span 
                    className="text-xs font-mono font-bold px-2.5 py-1 rounded-md border"
                    style={{ 
                      backgroundColor: `${dept.color}15`, 
                      borderColor: `${dept.color}50`, 
                      color: dept.color 
                    }}
                  >
                    {dept.id}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Floor {dept.floors.join(', ')}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base text-slate-100 mb-1">
                  {dept.fullName}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {dept.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                {dept.hodRoomNumber && (
                  <span className="text-[11px] font-mono text-amber-400">
                    HOD: Room {dept.hodRoomNumber}
                  </span>
                )}
                <Link
                  to={`/departments?dept=${dept.id}`}
                  className="text-cyan text-xs font-mono hover:underline ml-auto flex items-center gap-1"
                >
                  Explore Wing →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Floor Index */}
      <section className="py-16 px-4 lg:px-8 max-w-7xl mx-auto border-t border-cyan/15 bg-navy-950/40 rounded-3xl mb-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="text-xs font-mono text-cyan tracking-wider uppercase">VERTICAL DIRECTORY</div>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-100 mt-1">
            Explore Floor by Floor
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Instant jump to any level of the building to inspect rooms, faculty, and amenities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {floors.map((f) => (
            <Link
              key={f.floor}
              to={`/floors?floor=${f.floor}`}
              className="blueprint-card blueprint-card-hover rounded-xl p-4 border border-cyan/20 text-center flex flex-col items-center justify-between group"
            >
              <div className="w-10 h-10 rounded-xl bg-navy-800 border border-cyan/30 flex items-center justify-center font-mono font-bold text-cyan text-base group-hover:scale-110 transition-transform shadow-md">
                {f.shortName}
              </div>
              <div className="my-2">
                <div className="font-heading font-bold text-sm text-slate-200">
                  {f.name}
                </div>
                <div className="text-[10px] text-slate-400 line-clamp-2 mt-1">
                  {f.description}
                </div>
              </div>
              <span className="text-[10px] font-mono text-cyan/70 mt-2">
                Inspect Floor →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
