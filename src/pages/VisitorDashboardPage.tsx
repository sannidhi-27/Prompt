import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  UserCheck, 
  MapPin, 
  Navigation, 
  Compass, 
  LogOut, 
  Clock, 
  Building, 
  Layers, 
  ArrowRight, 
  CheckCircle, 
  Coffee, 
  BookOpen, 
  Users, 
  Sparkles,
  Award,
  ShieldCheck
} from 'lucide-react';
import { useVisitorStore } from '../store/useVisitorStore';
import { useNavStore } from '../store/useNavStore';
import { CampusQrCard } from '../components/qr/CampusQrCard';

interface QuickDestination {
  id: string;
  name: string;
  category: string;
  location: string;
  floor?: number;
  roomId?: string;
  roomNumber?: string;
  outdoorBuildingId?: string;
  icon: any;
  color: string;
  description: string;
}

const VISITOR_DESTINATIONS: QuickDestination[] = [
  {
    id: 'admissions-reception',
    name: 'Reception & Admissions Desk',
    category: 'Information & Entry',
    location: 'Main Academic Block • Ground Floor',
    floor: 0,
    roomId: 'room_002_f0_0',
    roomNumber: '002',
    icon: Building,
    color: '#22D3EE',
    description: 'Admissions enquiry, visitor check-in badges, prospectus & campus assistance.',
  },
  {
    id: 'admin-principal',
    name: 'Administrative & Principal Office',
    category: 'Administration',
    location: 'Admin Block • North Courtyard',
    outdoorBuildingId: 'admin-building',
    icon: Award,
    color: '#F59E0B',
    description: 'Executive management, Principal chamber, registrar and accounts office.',
  },
  {
    id: 'central-library',
    name: 'Central Library (Visitor Reading Wing)',
    category: 'Academic Resource',
    location: 'Central Library Block • South Campus',
    outdoorBuildingId: 'central-library',
    icon: BookOpen,
    color: '#818CF8',
    description: 'Reference collections, digital library terminals, and visitor reading room.',
  },
  {
    id: 'seminar-hall',
    name: 'Main Seminar Hall & Auditorium',
    category: 'Events & Convocations',
    location: 'Main Academic Block • 6th Floor East',
    floor: 6,
    roomId: 'room_seminar-hall_f6_0_col',
    roomNumber: 'Seminar-Hall',
    icon: Users,
    color: '#EC4899',
    description: 'College conventions, guest keynote lectures, and department symposia.',
  },
  {
    id: 'cse-hod',
    name: 'Computer Science (CSE) HOD Office',
    category: 'Engineering Dept',
    location: 'Main Academic Block • Floor 2 (Room 224)',
    floor: 2,
    roomId: 'room_224_f2_3_col',
    roomNumber: '224',
    icon: Navigation,
    color: '#10B981',
    description: 'Head of Department office, senior faculty cabins, and project labs.',
  },
  {
    id: 'ece-hod',
    name: 'Electronics & Comm (ECE) HOD Office',
    category: 'Engineering Dept',
    location: 'Main Academic Block • Floor 1 (Room 101)',
    floor: 1,
    roomId: 'room_101_f1_0_col',
    roomNumber: '101',
    icon: Navigation,
    color: '#38BDF8',
    description: 'Department chair, VLSI labs, and academic mentoring wing.',
  },
  {
    id: 'ground-washrooms',
    name: 'Restrooms (Ground Floor Core)',
    category: 'Public Facilities',
    location: 'Main Academic Block • Ground Floor Lift Core',
    floor: 0,
    roomId: 'room-f0-core-gents',
    roomNumber: 'Gents-WC-0',
    icon: CheckCircle,
    color: '#2DD4BF',
    description: 'Gents and Ladies sanitized restrooms located adjacent to the central lift lobby.',
  },
  {
    id: 'campus-canteen',
    name: 'Campus Canteen & Cafeteria',
    category: 'Food & Dining',
    location: 'Student Center • West Green Belt',
    outdoorBuildingId: 'student-center-canteen',
    icon: Coffee,
    color: '#F97316',
    description: 'Fresh vegetarian meals, beverages, snacks, and open-air seating.',
  },
  {
    id: 'cricket-ground',
    name: 'AMC-IGKA Cricket Ground & Pavilion',
    category: 'Sports & Athletics',
    location: 'Central Campus Arena',
    outdoorBuildingId: 'sports-pavilion',
    icon: Compass,
    color: '#84CC16',
    description: 'Full-size cricket ground, sports pavilion, and athletic running tracks.',
  },
];

export const VisitorDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const session = useVisitorStore((state) => state.session);
  const clearVisitor = useVisitorStore((state) => state.clearVisitor);

  const { setStartNodeId, setDestinationRoomId, setSelectedFloor } = useNavStore();

  const handleEndVisit = () => {
    clearVisitor();
    navigate('/');
  };

  const handleNavigateToIndoor = (dest: QuickDestination) => {
    if (dest.floor !== undefined && dest.roomId) {
      setStartNodeId('node_exit_north', 'Main North Entrance');
      setSelectedFloor(dest.floor);
      setDestinationRoomId(dest.roomId, dest.roomNumber || dest.name);
      navigate('/navigate');
    }
  };

  const formattedTime = session
    ? new Date(session.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Active';

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background blueprint grid */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-8">
        {/* Top Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="blueprint-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 bg-gradient-to-r from-navy-950 via-[#071330] to-navy-950 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-teal-400 to-amber-400" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan text-xs font-mono mb-3">
                <ShieldCheck className="w-4 h-4 text-cyan" />
                <span>AMC WAYFINDER GUEST PASS • ACTIVE</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-heading font-extrabold text-slate-100">
                Welcome, {session?.name || 'Honored Guest'}!
              </h1>
              <p className="text-slate-300 text-sm mt-1">
                You are registered at <span className="text-cyan font-semibold">AMC Engineering College</span> for{' '}
                <span className="text-amber-300 font-mono font-semibold">{session?.purpose || 'Campus Visit'}</span>
                {session?.department ? ` • ${session.department}` : ''}.
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5 bg-navy-900/80 px-2.5 py-1 rounded-md border border-slate-700">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  Checked in at: {formattedTime}
                </span>
                {session?.mobile && (
                  <span className="bg-navy-900/80 px-2.5 py-1 rounded-md border border-slate-700">
                    Contact: +91 {session.mobile}
                  </span>
                )}
                {session?.hostName && (
                  <span className="bg-navy-900/80 px-2.5 py-1 rounded-md border border-slate-700">
                    Host: {session.hostName}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
              <Link
                to="/campus"
                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-heading font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg shadow-cyan-500/20"
              >
                <Compass className="w-4 h-4" />
                <span>View 3D Campus</span>
              </Link>

              <button
                onClick={handleEndVisit}
                className="px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-red-950/40 text-slate-300 hover:text-red-300 border border-slate-700 hover:border-red-500/40 font-heading text-xs sm:text-sm flex items-center gap-2 transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>End Visit</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Common Visitor Destinations Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-mono text-cyan uppercase tracking-wider">OFFICIAL PUBLIC DIRECTORY</div>
              <h2 className="text-xl sm:text-2xl font-heading font-bold text-slate-100">
                Frequent Visitor Destinations
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              1-Click Turn-by-Turn Guidance
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VISITOR_DESTINATIONS.map((dest) => {
              const Icon = dest.icon;
              return (
                <div
                  key={dest.id}
                  className="blueprint-card rounded-2xl p-5 border border-cyan-500/20 bg-navy-950/70 hover:border-cyan-400/50 transition-all flex flex-col justify-between group shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="p-2.5 rounded-xl border"
                        style={{
                          backgroundColor: `${dest.color}15`,
                          borderColor: `${dest.color}40`,
                          color: dest.color,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-navy-900 border border-slate-700 text-slate-300">
                        {dest.category}
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {dest.name}
                    </h3>
                    <p className="text-xs font-mono text-cyan/70 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span>{dest.location}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                      {dest.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                    {dest.floor !== undefined ? (
                      <button
                        onClick={() => handleNavigateToIndoor(dest)}
                        className="w-full py-2 px-3 rounded-lg bg-cyan-500/10 hover:bg-cyan-500 text-cyan-300 hover:text-navy-950 border border-cyan-500/30 font-heading font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Navigate Here (Indoor)</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                      </button>
                    ) : (
                      <Link
                        to="/campus"
                        className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-cyan-500 text-slate-300 hover:text-navy-950 border border-slate-700 hover:border-cyan-400 font-heading font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>Locate on Campus</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* QR Code Feature Card */}
        <div className="pt-4">
          <CampusQrCard
            targetPath="visitor/dashboard"
            title="Scan to Carry Your Navigation on Mobile"
            description="Heading out? Scan this QR code with your smartphone camera to continue indoor turn-by-turn navigation directly on your device."
          />
        </div>
      </div>
    </div>
  );
};
