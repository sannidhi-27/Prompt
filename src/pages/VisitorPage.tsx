import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  UserCheck, 
  Phone, 
  User, 
  HelpCircle, 
  Building2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Compass,
  AlertCircle
} from 'lucide-react';
import { useVisitorStore } from '../store/useVisitorStore';
import { departments } from '../data/building';

const PURPOSES = [
  'Admission Enquiry',
  'Guest Lecture / Seminar',
  'Meeting Faculty / HOD',
  'Campus Tour & Inspection',
  'Parent Visit',
  'Vendor / Supplier Visit',
  'Job Interview / Recruitment',
  'Other Official Business',
];

export const VisitorPage: React.FC = () => {
  const navigate = useNavigate();
  const registerVisitor = useVisitorStore((state) => state.registerVisitor);

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    purpose: PURPOSES[0],
    department: 'CSE',
    hostName: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = 'Please enter your full name';
    } else if (formData.name.trim().length < 3) {
      errs.name = 'Name must be at least 3 characters';
    }

    const cleanPhone = formData.mobile.replace(/\D/g, '');
    if (!cleanPhone) {
      errs.mobile = 'Mobile number is required';
    } else if (cleanPhone.length !== 10) {
      errs.mobile = 'Enter a valid 10-digit mobile number';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    registerVisitor({
      name: formData.name.trim(),
      mobile: formData.mobile.trim(),
      purpose: formData.purpose,
      department: formData.department,
      hostName: formData.hostName.trim() || undefined,
    });

    navigate('/visitor/dashboard');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background blueprint grid */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-25 pointer-events-none" />

      <div className="max-w-xl mx-auto relative z-10">
        {/* Header Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan text-xs font-mono mb-4">
            <UserCheck className="w-4 h-4 text-cyan" />
            <span>GUEST WAYFINDER PASS • INSTANT ACCESS</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-slate-100">
            Welcome to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400">
              AMC Engineering College
            </span>
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
            Register your visit to get instant personalized navigation, verified public routes, and step-free directions.
          </p>
        </div>

        {/* Registration Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="blueprint-card rounded-2xl p-6 sm:p-8 border border-cyan-500/30 shadow-2xl backdrop-blur-xl bg-navy-950/80 relative"
        >
          {/* Cyan top decorative stripe */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-teal-400 to-indigo-400 rounded-t-2xl" />

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span>Full Name *</span>
              </label>
              <input
                type="text"
                placeholder="e.g. John Doe / Rajesh Kumar"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                className={`w-full px-4 py-2.5 rounded-xl bg-navy-900/90 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none transition-all ${
                  errors.name ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-cyan-400'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-cyan-400" />
                <span>Mobile Number *</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm font-mono">+91</span>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="9876543210"
                  value={formData.mobile}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setFormData({ ...formData, mobile: val });
                    if (errors.mobile) setErrors({ ...errors, mobile: '' });
                  }}
                  className={`w-full pl-12 pr-4 py-2.5 rounded-xl bg-navy-900/90 border text-slate-100 placeholder-slate-500 text-sm font-mono focus:outline-none transition-all ${
                    errors.mobile ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-cyan-400'
                  }`}
                />
              </div>
              {errors.mobile && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{errors.mobile}</span>
                </p>
              )}
            </div>

            {/* Purpose of Visit */}
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                <span>Purpose of Visit *</span>
              </label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-navy-900/90 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-cyan-400 transition-all"
              >
                {PURPOSES.map((p) => (
                  <option key={p} value={p} className="bg-navy-900 text-slate-100">
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Department / Wing */}
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Department / Office to Visit</span>
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-navy-900/90 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-cyan-400 transition-all"
              >
                <option value="Admissions" className="bg-navy-900">Admissions & Reception (Ground Floor)</option>
                <option value="Admin" className="bg-navy-900">Administration & Principal Office (Admin Block)</option>
                <option value="Central Library" className="bg-navy-900">Central Library</option>
                <option value="Seminar Hall" className="bg-navy-900">Main Seminar Hall (6th Floor)</option>
                <option value="CSE" className="bg-navy-900">Computer Science & Engg (Floor 2)</option>
                <option value="ISE" className="bg-navy-900">Information Science & Engg (Floor 2)</option>
                <option value="ECE" className="bg-navy-900">Electronics & Comm Engg (Floor 1)</option>
                <option value="Chemistry" className="bg-navy-900">Chemistry & 1st Year (Ground Floor)</option>
                <option value="Research" className="bg-navy-900">Centre for Research & Innovation</option>
                <option value="Canteen" className="bg-navy-900">Campus Canteen</option>
                <option value="Sports" className="bg-navy-900">AMC-IGKA Cricket Ground / Sports</option>
              </select>
            </div>

            {/* Host / Contact Person (Optional) */}
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>Host or Faculty Name (Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Dr. Ramesh / Admissions Desk"
                value={formData.hostName}
                onChange={(e) => setFormData({ ...formData, hostName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-navy-900/90 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400 transition-all"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-navy-950 font-heading font-bold text-base flex items-center justify-center gap-2 transition-all shadow-xl shadow-cyan-500/20 hover:scale-[1.01] active:scale-[0.99] mt-6"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>Get Guest Navigation Pass</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </form>

          {/* Privacy Note */}
          <div className="mt-5 pt-4 border-t border-slate-800 text-center">
            <p className="text-[11px] text-slate-400 font-sans">
              Demo session stored locally in your browser. No SMS spam, no credentials required.
            </p>
          </div>
        </motion.div>

        {/* Back Link */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-xs font-mono text-cyan hover:underline inline-flex items-center gap-1"
          >
            ← Back to AMC WAYFINDER Home
          </Link>
        </div>
      </div>
    </div>
  );
};
