import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { AIAssistedAssessmentPage } from '@/pages/AIAssistedAssessmentPage';
import { AuthPage } from '@/pages/AuthPage';
import { ChallengeCentrePage } from '@/pages/ChallengeCentrePage';
import { EvaluationReportPage } from '@/pages/EvaluationReportPage';
import { IndependentAssessmentPage } from '@/pages/IndependentAssessmentPage';
import { LandingPage } from '@/pages/LandingPage';
import { ModelLabPage } from '@/pages/ModelLabPage';
import { PersonalizedRoadmapPage } from '@/pages/PersonalizedRoadmapPage';
import { RetentionDashboardPage } from '@/pages/RetentionDashboardPage';
import { SkillGapPage } from '@/pages/SkillGapPage';
import { SkillPassportPage } from '@/pages/SkillPassportPage';
import { StudentDashboardPage } from '@/pages/StudentDashboardPage';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050914] text-sm text-slate-400">
        Verifying session...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/auth" element={<AuthPage />} />
    <Route path="/login" element={<AuthPage />} />
    <Route path="/register" element={<AuthPage />} />
    <Route path="/model-lab" element={<ModelLabPage />} />

    <Route
      path="/dashboard"
      element={
        <RequireAuth>
          <StudentDashboardPage />
        </RequireAuth>
      }
    />
    <Route
      path="/challenges"
      element={
        <RequireAuth>
          <ChallengeCentrePage />
        </RequireAuth>
      }
    />
    <Route
      path="/assess/ai-assisted"
      element={
        <RequireAuth>
          <AIAssistedAssessmentPage />
        </RequireAuth>
      }
    />
    <Route
      path="/assess/ai-assisted/:challengeId"
      element={
        <RequireAuth>
          <AIAssistedAssessmentPage />
        </RequireAuth>
      }
    />
    <Route
      path="/assess/independent"
      element={
        <RequireAuth>
          <IndependentAssessmentPage />
        </RequireAuth>
      }
    />
    <Route
      path="/assess/independent/:challengeId"
      element={
        <RequireAuth>
          <IndependentAssessmentPage />
        </RequireAuth>
      }
    />
    <Route
      path="/reports"
      element={
        <RequireAuth>
          <EvaluationReportPage />
        </RequireAuth>
      }
    />
    <Route
      path="/reports/:attemptId"
      element={
        <RequireAuth>
          <EvaluationReportPage />
        </RequireAuth>
      }
    />
    <Route
      path="/skill-gap"
      element={
        <RequireAuth>
          <SkillGapPage />
        </RequireAuth>
      }
    />
    <Route
      path="/retention"
      element={
        <RequireAuth>
          <RetentionDashboardPage />
        </RequireAuth>
      }
    />
    <Route
      path="/roadmap"
      element={
        <RequireAuth>
          <PersonalizedRoadmapPage />
        </RequireAuth>
      }
    />
    <Route
      path="/passport"
      element={
        <RequireAuth>
          <SkillPassportPage />
        </RequireAuth>
      }
    />
    <Route
      path="/admin"
      element={
        <RequireAuth>
          <AdminDashboardPage />
        </RequireAuth>
      }
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export const App: React.FC = () => (
  <AuthProvider>
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  </AuthProvider>
);

export default App;
