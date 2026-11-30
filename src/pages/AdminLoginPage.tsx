import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShieldAlert, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  Terminal
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { authService } from '../services/authService';

const adminLoginSchema = z.object({
  email: z.string().email('Please enter an authorized admin email'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  rememberMe: z.boolean(),
});

type AdminLoginFormData = z.infer<typeof adminLoginSchema>;

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const rememberedEmail = authService.getRememberedEmail() || 'admin@demo.edu';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: rememberedEmail,
      password: 'password123',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: AdminLoginFormData) => {
    setAuthError(null);
    const result = await login(data.email, 'admin', data.rememberMe);
    if (result.success) {
      const from = (location.state as any)?.from?.pathname || '/admin';
      navigate(from, { replace: true });
    } else {
      setAuthError(result.error || 'Admin credentials rejected.');
    }
  };

  const handleFillDemo = () => {
    setValue('email', 'admin@demo.edu');
    setValue('password', 'password123');
    setAuthError(null);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 bg-black relative overflow-hidden">
      <div className="absolute inset-0 bg-blueprint-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/3 -left-20 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-navy-950/90 rounded-3xl p-6 sm:p-8 border border-slate-850 shadow-2xl relative z-10 backdrop-blur-2xl">
        <div className="text-center space-y-2 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 text-cyan flex items-center justify-center mx-auto shadow-xl">
            <Terminal className="w-7 h-7 text-cyan" />
          </div>
          <div className="text-[11px] font-mono font-bold text-cyan uppercase tracking-wider">
            AMC ENGINEERING COLLEGE • AMC WAYFINDER
          </div>
          <h1 className="text-2xl font-heading font-extrabold text-white tracking-tight">
            Administrator Gateway
          </h1>
          <p className="text-xs text-slate-400 font-mono">
            Campus layout CRUD, 2D floorplan editor & survey analytics.
          </p>
        </div>

        <div className="mb-6 p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-mono font-bold text-cyan flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Root Admin Pass:
            </div>
            <div className="text-[11px] font-mono text-slate-300">
              admin@demo.edu • password123
            </div>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan border border-cyan/30 hover:bg-cyan hover:text-black font-mono font-bold text-[10px] transition-colors shadow-sm shrink-0"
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
            <label className="text-xs font-mono text-slate-400 block mb-1.5">
              ADMIN IDENTITY:
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                {...register('email')}
                placeholder="admin@demo.edu"
                className="w-full bg-black/90 border border-slate-800 focus:border-cyan rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-colors font-mono"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] font-mono text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1.5">
              SECURITY KEY:
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••"
                className="w-full bg-black/90 border border-slate-800 focus:border-cyan rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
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
                className="rounded bg-black border-slate-800 text-cyan focus:ring-cyan/30"
              />
              <span>Remember token</span>
            </label>
            <a href="#demo" onClick={(e) => { e.preventDefault(); handleFillDemo(); }} className="text-cyan hover:underline font-mono">
              Use Root Key
            </a>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-slate-100 hover:bg-cyan text-black font-heading font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 mt-2"
          >
            <span>{isLoading ? 'Authenticating Console...' : 'Open Admin Console'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-850 text-center text-xs text-slate-400">
          <div className="flex items-center justify-center gap-4 font-mono text-xs">
            <Link to="/student/login" className="text-cyan hover:underline">
              ← Student Portal
            </Link>
            <span>•</span>
            <Link to="/teacher/login" className="text-amber-400 hover:underline">
              Teacher Portal →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
