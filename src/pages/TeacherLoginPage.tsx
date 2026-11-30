import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  UserCheck, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { authService } from '../services/authService';

const teacherLoginSchema = z.object({
  email: z.string().email('Please enter a valid faculty email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  rememberMe: z.boolean(),
});

type TeacherLoginFormData = z.infer<typeof teacherLoginSchema>;

export const TeacherLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const rememberedEmail = authService.getRememberedEmail() || 'teacher@demo.edu';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TeacherLoginFormData>({
    resolver: zodResolver(teacherLoginSchema),
    defaultValues: {
      email: rememberedEmail,
      password: 'password123',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: TeacherLoginFormData) => {
    setAuthError(null);
    const result = await login(data.email, 'teacher', data.rememberMe);
    if (result.success) {
      const from = (location.state as any)?.from?.pathname || '/teacher/dashboard';
      navigate(from, { replace: true });
    } else {
      setAuthError(result.error || 'Faculty authentication failed.');
    }
  };

  const handleFillDemo = () => {
    setValue('email', 'teacher@demo.edu');
    setValue('password', 'password123');
    setAuthError(null);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 bg-navy-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-blueprint-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 -right-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md blueprint-card rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-2xl relative z-10 backdrop-blur-xl">
        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-navy-800/90 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
            <UserCheck className="w-8 h-8 text-amber-400 animate-pulse" />
          </div>
          <div className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider">
            AMC ENGINEERING COLLEGE • AMC WAYFINDER
          </div>
          <h1 className="text-2xl font-heading font-extrabold text-slate-100 tracking-tight">
            Faculty & Staff Portal
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Access teaching schedule, assigned lecture halls, and faculty rooms.
          </p>
        </div>

        {/* Demo Credentials */}
        <div className="mb-6 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-mono font-bold text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Faculty Demo Pass:
            </div>
            <div className="text-[11px] font-mono text-slate-300">
              teacher@demo.edu • password123
            </div>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="px-2.5 py-1 rounded-lg bg-amber-500 text-navy-950 font-mono font-bold text-[10px] hover:bg-amber-400 transition-colors shadow-sm shrink-0"
          >
            Auto-Fill
          </button>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-mono text-slate-300 block mb-1.5">
              FACULTY EMAIL:
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                {...register('email')}
                placeholder="professor@demo.edu"
                className="w-full bg-navy-950/80 border border-slate-700 focus:border-amber-400 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] font-mono text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-mono text-slate-300 block mb-1.5">
              PASSWORD:
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••"
                className="w-full bg-navy-950/80 border border-slate-700 focus:border-amber-400 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] font-mono text-rose-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <label className="flex items-center gap-2 cursor-pointer font-mono">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="rounded bg-navy-950 border-slate-700 text-amber-400 focus:ring-amber-400/30"
              />
              <span>Remember me</span>
            </label>
            <a href="#demo" onClick={(e) => { e.preventDefault(); handleFillDemo(); }} className="text-amber-400 hover:underline font-mono">
              Use Faculty Demo
            </a>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-amber-500 text-navy-950 font-heading font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 mt-2"
          >
            <span>{isLoading ? 'Verifying Faculty Credentials...' : 'Sign In as Faculty'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-amber-500/15 text-center text-xs text-slate-400 space-y-2">
          <div>Looking for student or administrator access?</div>
          <div className="flex items-center justify-center gap-4 font-mono text-xs">
            <Link to="/student/login" className="text-cyan hover:underline">
              Student Portal →
            </Link>
            <span>•</span>
            <Link to="/admin/login" className="text-slate-300 hover:text-white hover:underline">
              Admin Console →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
