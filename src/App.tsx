import React, { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/ui/Navbar';
import { Footer } from './components/ui/Footer';
import { CommandPalette } from './components/ui/CommandPalette';
import { VoiceNavigationControl } from './features/voice/VoiceNavigationControl';
import { QrScannerModal } from './features/qr/QrScannerModal';
import { RoomSignScannerModal } from './features/ocr/RoomSignScannerModal';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { CampusMapPage } from './pages/CampusMapPage';
import { SearchPage } from './pages/SearchPage';
import { FloorsPage } from './pages/FloorsPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { RoomDetailsPage } from './pages/RoomDetailsPage';
import { NavigatePage } from './pages/NavigatePage';
import { EmergencyPage } from './pages/EmergencyPage';
import { AdminPage } from './pages/AdminPage';
import { StudentLoginPage } from './pages/StudentLoginPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { TeacherLoginPage } from './pages/TeacherLoginPage';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { VisitorPage } from './pages/VisitorPage';
import { VisitorDashboardPage } from './pages/VisitorDashboardPage';
import { AuthGuard } from './components/auth/AuthGuard';
import { QrCode, Camera } from 'lucide-react';

export default function App() {
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [signModalOpen, setSignModalOpen] = useState(false);

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-navy-900 text-slate-100 font-sans selection:bg-cyan/30 selection:text-cyan-200">
        <Navbar />

        {/* Global Floating Utility Buttons (QR Code Scan & Sign OCR) */}
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 pointer-events-none">
          <button
            onClick={() => setQrModalOpen(true)}
            className="pointer-events-auto p-3 rounded-2xl bg-navy-950/90 text-cyan border border-cyan/40 hover:border-cyan shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group backdrop-blur-md"
            title="Scan Door QR Code"
          >
            <QrCode className="w-5 h-5 text-cyan group-hover:rotate-12 transition-transform" />
            <span className="text-xs font-mono font-bold hidden sm:inline">Scan QR</span>
          </button>

          <button
            onClick={() => setSignModalOpen(true)}
            className="pointer-events-auto p-3 rounded-2xl bg-navy-950/90 text-cyan border border-cyan/40 hover:border-cyan shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group backdrop-blur-md"
            title="OCR Room Sign Scanner"
          >
            <Camera className="w-5 h-5 text-cyan group-hover:scale-110 transition-transform" />
            <span className="text-xs font-mono font-bold hidden sm:inline">Read Sign</span>
          </button>
        </div>

        {/* Main Content Router */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/campus" element={<CampusMapPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/explorer" element={<ExplorerPage />} />
            <Route path="/indoor" element={<ExplorerPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/floors" element={<FloorsPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/rooms/:number" element={<RoomDetailsPage />} />
            <Route path="/navigate" element={<NavigatePage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            
            {/* Visitor Flow */}
            <Route path="/visitor" element={<VisitorPage />} />
            <Route path="/visitor/dashboard" element={<VisitorDashboardPage />} />
            
            {/* Portals & Auth */}
            <Route path="/student/login" element={<StudentLoginPage />} />
            <Route
              path="/student/dashboard"
              element={
                <AuthGuard allowedRoles={['student']}>
                  <StudentDashboardPage />
                </AuthGuard>
              }
            />

            <Route path="/teacher/login" element={<TeacherLoginPage />} />
            <Route
              path="/teacher/dashboard"
              element={
                <AuthGuard allowedRoles={['teacher']}>
                  <TeacherDashboardPage />
                </AuthGuard>
              }
            />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>

        <Footer />

        {/* Global Command Palette (Ctrl/Cmd+K) */}
        <CommandPalette />

        {/* Voice Navigation Speech Synthesis & Voice Command Control */}
        <VoiceNavigationControl />

        {/* QR Scanner Modal */}
        <QrScannerModal
          isOpen={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
        />

        {/* Room Sign OCR Scanner Modal */}
        <RoomSignScannerModal
          isOpen={signModalOpen}
          onClose={() => setSignModalOpen(false)}
        />
      </div>
    </HashRouter>
  );
}
