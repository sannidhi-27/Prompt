import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  Navigation,
  Bell,
  Users,
  Building2,
  Sparkles,
  ChevronRight,
  Layers,
  CheckCircle2,
  AlertCircle,
  DoorOpen,
  PhoneCall
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useNavStore } from '../store/useNavStore';
import { campusDataService } from '../services/campusDataService';
import { roomsList } from '../data/building';

export const TeacherDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { setDestinationRoomId, setSelectedFloor, setSelectedRoomId } = useNavStore();

  const [activeDay, setActiveDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');

  const timetable = campusDataService.getTeacherTimetable();
  const notices = campusDataService.getNotices();
  const daySlots = timetable.filter((slot) => slot.day === activeDay);

  const handleNavigateToRoom = (roomNumber: string) => {
    const room = roomsList.find((r) => r.number.toLowerCase() === roomNumber.toLowerCase());
    if (room) {
      setSelectedFloor(room.floor);
      setSelectedRoomId(room.id);
      setDestinationRoomId(room.id, room.number);
      navigate('/navigate');
    } else {
      navigate(`/search?q=${encodeURIComponent(roomNumber)}`);
    }
  };

  const assignedRooms = [
    { number: '224', name: 'HOD CSE Cabin', floor: 2, type: 'Office / HOD', status: 'Occupied by You' },
    { number: '223', name: 'CSE Advanced Research Lab', floor: 2, type: 'Lab', status: 'Available' },
    { number: '221', name: 'Cloud Computing Lab', floor: 2, type: 'Lab', status: 'Class in Progress' },
    { number: 'Seminar-Hall', name: 'Main Seminar Hall', floor: 6, type: 'Seminar', status: 'Reserved 2:00 PM' },
  ];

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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#170E03] via-slate-900 to-[#1F1404] border border-amber-500/30 p-6 lg:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                alt={user?.name || 'Faculty Member'}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-lg shadow-amber-500/20"
              />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-400 border-2 border-slate-900 rounded-full" title="Faculty Active" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                  FACULTY & HOD PORTAL
                </span>
                <span className="text-xs text-slate-400 font-mono">Cabin: Room 224 (Floor 2)</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-heading font-black text-white">
                {user?.name || 'Dr. Sunita Rao'}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Professor & Head of Department • Computer Science & Engineering • AMC Engineering College
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavigateToRoom('224')}
              className="px-4 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all"
            >
              <DoorOpen className="w-4 h-4" />
              <span>Route to My Cabin (224)</span>
            </button>
            <Link
              to="/campus"
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <Navigation className="w-4 h-4" />
              <span>Campus 3D</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Faculty Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Teaching Schedule */}
        <div className="lg:col-span-2 space-y-6">
          {/* Day Selector */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase font-bold">
                <Calendar className="w-4 h-4" />
                <span>TEACHING & LECTURE TIMETABLE</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">Academic Year 2026</span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {days.map((day) => (
                <button
                  key={day}
                  onClick={() => setActiveDay(day)}
                  className={`flex-1 min-w-[90px] py-2 px-3 rounded-xl font-mono text-xs transition-all ${
                    activeDay === day
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Timetable slots */}
          <div className="space-y-3">
            {daySlots.length === 0 ? (
              <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/5 text-slate-400">
                <p>No teaching sessions scheduled for {activeDay}. Department research and office hours.</p>
              </div>
            ) : (
              daySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="bg-[#050B1F]/80 backdrop-blur-md border border-amber-500/20 hover:border-amber-500/50 rounded-2xl p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono font-bold text-center shrink-0">
                      <span className="block text-xs text-slate-400">{slot.time.split(' - ')[0]}</span>
                      <span className="text-sm">{slot.roomNumber}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading font-bold text-base text-white group-hover:text-amber-300 transition-colors">
                          {slot.subject}
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
                          {slot.subjectCode}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-1 flex flex-wrap items-center gap-2">
                        <span>Cohort: 6th Sem CS-A</span>
                        <span>•</span>
                        <span className="text-amber-400">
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
                      className="py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all active:scale-95"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Navigate to Lecture</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Assigned Rooms & Laboratories */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-amber-400 font-mono text-xs uppercase font-bold">
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                DEPARTMENT ROOMS & LABS IN-CHARGE
              </span>
              <span className="text-slate-400 text-[11px]">Floor 2</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {assignedRooms.map((r) => (
                <div key={r.number} className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
                      {r.number}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {r.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">{r.name}</h4>
                    <p className="text-[11px] text-slate-400 font-mono">Floor {r.floor} • {r.type}</p>
                  </div>
                  <button
                    onClick={() => handleNavigateToRoom(r.number)}
                    className="w-full py-1.5 px-2 rounded-lg bg-white/5 hover:bg-amber-500/20 hover:text-amber-300 text-slate-300 text-[11px] font-mono flex items-center justify-center gap-1.5 transition-colors border border-white/5"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Route to {r.number}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Notices & Administrative Support */}
        <div className="space-y-6">
          {/* Department Circulars */}
          <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase font-bold">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>FACULTY & DEPT NOTICES</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            </div>

            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-amber-300 font-semibold uppercase">{n.category}</span>
                    <span className="text-slate-400">{n.date}</span>
                  </div>
                  <h4 className="font-bold text-white text-xs">{n.title}</h4>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{n.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Contacts */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-300 font-mono font-bold uppercase">
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <span>ACADEMIC DIRECTORY</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Dean of Academics Office: <strong className="text-white font-mono">Ext 1002</strong>
            </p>
            <p className="text-slate-300 text-[11px]">
              Examination Cell: <strong className="text-white font-mono">Ext 1045</strong>
            </p>
            <p className="text-slate-300 text-[11px]">
              IT & Network Support Desk: <strong className="text-white font-mono">Ext 2200</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
