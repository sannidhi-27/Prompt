import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Calendar,
  Clock,
  MapPin,
  Navigation,
  Bell,
  BookOpen,
  Award,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Layers,
  Heart,
  PhoneCall,
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useNavStore } from '../store/useNavStore';
import { useCampusStore } from '../store/useCampusStore';
import { campusDataService } from '../services/campusDataService';
import { roomsList } from '../data/building';

export const StudentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { setDestinationRoomId, setSelectedFloor, setSelectedRoomId } = useNavStore();
  const { enterBuilding } = useCampusStore();

  const [activeDay, setActiveDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
  const [favorites, setFavorites] = useState<string[]>([
    '224', // CSE HOD / Lab
    '201', // ISE HOD
    'Seminar-Hall',
    'Exit-Main'
  ]);

  const timetable = campusDataService.getStudentTimetable();
  const notices = campusDataService.getNotices();
  const events = campusDataService.getConfig().events;

  // Filter timetable slots by active day
  const daySlots = timetable.filter((slot) => slot.day === activeDay);

  const handleNavigateToRoom = (roomNumber: string) => {
    const room = roomsList.find((r) => r.number.toLowerCase() === roomNumber.toLowerCase());
    if (room) {
      setSelectedFloor(room.floor);
      setSelectedRoomId(room.id);
      setDestinationRoomId(room.id, room.number);
      navigate('/navigate');
    } else {
      // Fallback: search for room number
      navigate(`/search?q=${encodeURIComponent(roomNumber)}`);
    }
  };

  const toggleFavorite = (roomNumber: string) => {
    if (favorites.includes(roomNumber)) {
      setFavorites(favorites.filter((f) => f !== roomNumber));
    } else {
      setFavorites([...favorites, roomNumber]);
    }
  };

  const days: Array<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'> = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Welcome & Profile Bar */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#050B1F] via-slate-900 to-[#0C1E4A] border border-cyan-500/30 p-6 lg:p-8 shadow-2xl">
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={user?.name || 'Student'}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400 shadow-lg shadow-cyan-500/20"
              />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-slate-900 rounded-full" title="Active Student" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold">
                  STUDENT PORTAL
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: 1AM21CS042</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-heading font-black text-white">
                Welcome back, {user?.name || 'Aarav Sharma'}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Bachelor of Engineering • Computer Science (Sem VI) • AMC Engineering College
              </p>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block text-xs text-slate-400 font-mono">ATTENDANCE</span>
              <span className="text-lg font-bold font-mono text-emerald-400">92.4%</span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block text-xs text-slate-400 font-mono">CGPA</span>
              <span className="text-lg font-bold font-mono text-cyan-400">8.92</span>
            </div>
            <Link
              to="/campus"
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Navigation className="w-4 h-4" />
              <span>Campus 3D</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid: Schedule & Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Timetable & Classes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Day Selector Tabs */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase font-bold">
                <Calendar className="w-4 h-4" />
                <span>WEEKLY COURSE SCHEDULE</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">Semester VI • Section A</span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {days.map((day) => (
                <button
                  key={day}
                  onClick={() => setActiveDay(day)}
                  className={`flex-1 min-w-[90px] py-2 px-3 rounded-xl font-mono text-xs transition-all ${
                    activeDay === day
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/20'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Timetable Slots List */}
          <div className="space-y-3">
            {daySlots.length === 0 ? (
              <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/5 text-slate-400">
                <p>No classes scheduled for {activeDay}. Enjoy your study break!</p>
              </div>
            ) : (
              daySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="bg-[#050B1F]/80 backdrop-blur-md border border-cyan-500/20 hover:border-cyan-500/50 rounded-2xl p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono font-bold text-center shrink-0">
                      <span className="block text-xs text-slate-400">{slot.time.split(' - ')[0]}</span>
                      <span className="text-sm">{slot.roomNumber}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading font-bold text-base text-white group-hover:text-cyan-300 transition-colors">
                          {slot.subject}
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
                          {slot.subjectCode}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-1 flex flex-wrap items-center gap-2">
                        <span>Instructor: {slot.teacher}</span>
                        <span>•</span>
                        <span className="text-cyan-400">
                          Floor {roomsList.find((r) => r.number === slot.roomNumber)?.floor ?? 2}
                        </span>
                        <span>•</span>
                        <span>{slot.time}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleNavigateToRoom(slot.roomNumber)}
                      className="py-2 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all active:scale-95"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Navigate to Class</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Favourite & Frequent Campus Spots */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3 text-cyan-400 font-mono text-xs uppercase font-bold">
              <span className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                FAVOURITE DESTINATIONS
              </span>
              <span className="text-slate-400 text-[11px]">Quick Access</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {favorites.map((num) => {
                const room = roomsList.find((r) => r.number.toLowerCase() === num.toLowerCase());
                return (
                  <button
                    key={num}
                    onClick={() => handleNavigateToRoom(num)}
                    className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-cyan-300 font-bold mb-1">
                      <span>{num}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="text-xs text-white truncate font-medium">
                      {room ? room.name : num}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Floor {room ? room.floor : 0}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Notices, Events & Emergency Support */}
        <div className="space-y-6">
          {/* Official Notices */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase font-bold">
                <Bell className="w-4 h-4 text-cyan-400" />
                <span>CAMPUS NOTICES & CIRCULARS</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            </div>

            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cyan-300 font-semibold uppercase">{n.category}</span>
                    <span className="text-slate-400">{n.date}</span>
                  </div>
                  <h4 className="font-bold text-white text-xs">{n.title}</h4>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{n.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Campus Events */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase font-bold">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>UPCOMING EVENTS</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">2026</span>
            </div>

            <div className="space-y-3">
              {events.map((evt) => (
                <div key={evt.id} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono text-[11px] text-amber-300">
                    <span>{evt.date}</span>
                    <span className="text-slate-400">{evt.location}</span>
                  </div>
                  <h4 className="font-bold text-white">{evt.title}</h4>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{evt.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency & Helpline Card */}
          <div className="bg-rose-950/40 border border-rose-500/30 rounded-2xl p-5 text-xs space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-mono font-bold uppercase">
              <PhoneCall className="w-4 h-4 text-rose-400" />
              <span>CAMPUS HELPLINES</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Security Control Room: <strong className="text-white font-mono">+91 80 2345 6789</strong>
            </p>
            <p className="text-slate-300 text-[11px]">
              Campus Health Centre: <strong className="text-white font-mono">+91 80 2345 6790</strong>
            </p>
            <Link
              to="/emergency"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 underline mt-1"
            >
              <span>View Emergency Evacuation Routes & Exits →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
