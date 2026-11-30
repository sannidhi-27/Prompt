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
  Accessibility,
  GraduationCap,
  Briefcase,
  UserCheck,
  Building2,
  QrCode
} from 'lucide-react';
import { departments, floors, roomsList } from '../data/building';
import { useNavStore } from '../store/useNavStore';
import { CampusQrCard } from '../components/qr/CampusQrCard';

export const LandingPage: React.FC = () => {
  const { setSelectedFloor, setDestinationRoomId } = useNavStore();
  const [heroVisualTab, setHeroVisualTab] = React.useState<'aerial' | 'blueprint'>('aerial');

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
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan text-xs font-mono">
              <Compass className="w-3.5 h-3.5 text-cyan animate-spin-slow" />
              <span>AMC ENGINEERING COLLEGE, BANGALORE</span>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono tracking-widest text-cyan uppercase font-semibold">
                SMART CAMPUS & INDOOR 3D WAYFINDING
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold tracking-tight text-slate-100 leading-tight">
                AMC WAYFINDER
              </h1>
              <p className="text-lg sm:text-xl font-heading font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400">
                Find your way. Every floor. Every room.
              </p>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl font-sans">
              Navigate seamlessly across the lush AMC Engineering College campus and all 7 indoor floors (Ground to Sixth). Discover department chambers, labs, seminar halls, and accessible transit routes with precision A* indoor pathfinding.
            </p>

            {/* Two Big Distinct Entry Cards: Student/Faculty & Visitor */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Card 1: Student & Faculty Portal */}
              <div className="blueprint-card rounded-2xl p-5 border border-cyan-500/30 bg-navy-950/80 hover:border-cyan-400 transition-all flex flex-col justify-between group shadow-xl">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan">
                      <GraduationCap className="w-5 h-5" />
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan border border-cyan-500/20">
                      CAMPUS ID
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-slate-100 group-hover:text-cyan-300 transition-colors">
                    Student & Faculty
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    View personalized class schedules, course venues, and faculty office routes.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-4 mt-2">
                  <Link
                    to="/student/login"
                    className="flex-1 py-2 px-3 rounded-lg bg-navy-800 hover:bg-cyan-500 text-slate-200 hover:text-navy-950 border border-slate-700 hover:border-cyan-400 font-heading font-bold text-xs text-center transition-all"
                  >
                    Student
                  </Link>
                  <Link
                    to="/teacher/login"
                    className="flex-1 py-2 px-3 rounded-lg bg-navy-800 hover:bg-cyan-500 text-slate-200 hover:text-navy-950 border border-slate-700 hover:border-cyan-400 font-heading font-bold text-xs text-center transition-all"
                  >
                    Faculty
                  </Link>
                </div>
              </div>

              {/* Card 2: Visitor Entry */}
              <div className="blueprint-card rounded-2xl p-5 border border-amber-500/30 bg-navy-950/80 hover:border-amber-400 transition-all flex flex-col justify-between group shadow-xl">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400">
                      <UserCheck className="w-5 h-5" />
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      NO LOGIN REQ
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-slate-100 group-hover:text-amber-300 transition-colors">
                    Visitor Entry
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Guest passes for admissions, admin office, library, events, and seminar halls.
                  </p>
                </div>
                <div className="pt-4 mt-2">
                  <Link
                    to="/visitor"
                    className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-navy-950 font-heading font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/20"
                  >
                    <span>Get Visitor Pass</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Link
                to="/campus"
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-navy-950 font-heading font-extrabold text-sm sm:text-base flex items-center gap-2 hover:from-cyan-400 hover:to-teal-300 transition-all shadow-xl shadow-cyan/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Compass className="w-4 h-4" />
                <span>Enter 3D Campus</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/navigate"
                className="px-6 py-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-cyan border border-cyan/40 font-heading font-bold text-sm sm:text-base flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Navigation className="w-4 h-4" />
                <span>Plan Route (A*)</span>
              </Link>

              <Link
                to="/indoor"
                className="px-5 py-3.5 rounded-xl bg-navy-800/80 hover:bg-navy-700 text-slate-200 border border-slate-700 hover:border-cyan/40 font-heading font-semibold text-sm sm:text-base flex items-center gap-2 transition-all"
              >
                <Box className="w-4 h-4 text-cyan" />
                <span>Indoor 7 Floors</span>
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
              {/* Header with View Toggle Buttons */}
              <div className="flex items-center justify-between pb-3 border-b border-cyan/20 mb-4">
                <div className="flex items-center gap-1.5 p-0.5 rounded-lg bg-navy-950/80 border border-cyan/30 text-[11px] font-mono">
                  <button
                    onClick={() => setHeroVisualTab('aerial')}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      heroVisualTab === 'aerial'
                        ? 'bg-cyan-500 text-navy-950 font-bold shadow-md'
                        : 'text-slate-300 hover:text-cyan-300'
                    }`}
                  >
                    📷 AMC Aerial View
                  </button>
                  <button
                    onClick={() => setHeroVisualTab('blueprint')}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      heroVisualTab === 'blueprint'
                        ? 'bg-cyan-500 text-navy-950 font-bold shadow-md'
                        : 'text-slate-300 hover:text-cyan-300'
                    }`}
                  >
                    📐 3D Blueprint
                  </button>
                </div>
                <span className="text-[10px] font-mono text-cyan-400">
                  {heroVisualTab === 'aerial' ? 'SATELLITE ORTHOPHOTO' : 'ISOMETRIC LEVEL 0 - 6'}
                </span>
              </div>

              {/* View 1: Real AMC Aerial Reference Photograph with Blueprint Overlay */}
              {heroVisualTab === 'aerial' ? (
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-cyan-500/30 bg-navy-950 shadow-inner group/img">
                  <img
                    src={`${import.meta.env.BASE_URL}amc_aerial.jpg`}
                    alt="AMC Engineering College Aerial Campus View"
                    className="w-full h-full object-cover object-center group-hover/img:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      // Fallback if base URL differs
                      (e.target as HTMLImageElement).src = '/campusnav-3d/amc_aerial.jpg';
                    }}
                  />
                  {/* Blueprint scanline / tint overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent pointer-events-none" />
                  
                  {/* Interactive Landmark Overlay Badges matching the photo */}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 border border-cyan-400/50 text-[10px] font-mono text-cyan-300 backdrop-blur-md">
                    AMC Engineering College Campus
                  </div>

                  {/* Hotspot: AMC Engineering College Main Building & Dome */}
                  <div className="absolute top-[48%] right-[22%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group/spot">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                    <span className="mt-1 px-1.5 py-0.5 rounded bg-navy-950/90 border border-cyan-400 text-[9px] font-mono font-bold text-white whitespace-nowrap shadow-lg">
                      AMC Main & Dome
                    </span>
                  </div>

                  {/* Hotspot: AMC-IGKA Cricket Ground */}
                  <div className="absolute bottom-[32%] left-[55%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="mt-1 px-1.5 py-0.5 rounded bg-navy-950/90 border border-emerald-400 text-[8px] font-mono text-emerald-300 whitespace-nowrap">
                      Cricket Ground
                    </span>
                  </div>

                  {/* Hotspot: Boys' & Girls' Hostels */}
                  <div className="absolute top-[36%] right-[6%] flex flex-col items-center">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="mt-1 px-1.5 py-0.5 rounded bg-navy-950/90 border border-amber-400 text-[8px] font-mono text-amber-300 whitespace-nowrap">
                      Hostels Wing
                    </span>
                  </div>

                  {/* Hotspot: Central Library */}
                  <div className="absolute bottom-[10%] right-[22%] flex flex-col items-center">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    <span className="mt-1 px-1.5 py-0.5 rounded bg-navy-950/90 border border-indigo-400 text-[8px] font-mono text-indigo-300 whitespace-nowrap">
                      Central Library
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 left-2.5 text-[9px] font-mono text-cyan-300/80 bg-navy-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                    Live Digital Twin Matched
                  </div>
                </div>
              ) : (
                /* View 2: Animated Self-Drawing SVG Plan */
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
              )}

              <div className="mt-4 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>{heroVisualTab === 'aerial' ? 'AMC Engineering College Campus' : 'Vector Schematic #C-3D'}</span>
                <Link to="/campus" className="text-cyan hover:underline flex items-center gap-1 font-semibold">
                  Launch 3D Campus →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Scan to Explore AMC Campus (QR Code Section) */}
      <section className="py-10 px-4 lg:px-8 max-w-7xl mx-auto border-t border-cyan/15">
        <CampusQrCard 
          targetPath="campus"
          title="Scan to Explore AMC Campus in 3D"
          description="Open your smartphone camera to explore the interactive 3D digital twin of AMC Engineering College and navigate indoors across all 7 floors with zero app install."
        />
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
