import React, { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, Download, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';

interface CampusQrCardProps {
  className?: string;
  targetPath?: string;
  title?: string;
  description?: string;
}

export const CampusQrCard: React.FC<CampusQrCardProps> = ({
  className = '',
  targetPath = '',
  title = 'Scan to Explore AMC Campus',
  description = 'Point your smartphone camera to launch the interactive 3D map & indoor turn-by-turn navigation.',
}) => {
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  // Read from VITE_PUBLIC_URL or document fallback (never localhost for QR)
  const baseUrl =
    import.meta.env.VITE_PUBLIC_URL ||
    (typeof window !== 'undefined' && !window.location.hostname.includes('localhost') && !window.location.hostname.includes('127.0.0.1')
      ? window.location.origin + (window.location.pathname.startsWith('/campusnav-3d') ? '/campusnav-3d/' : '/')
      : 'https://amc-engineering-college.github.io/campusnav-3d/');

  const fullUrl = `${baseUrl.replace(/\/+$/, '')}/${targetPath.replace(/^\/+/, '')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    if (!qrRef.current) return;
    const canvas = qrRef.current.querySelector('canvas');
    if (!canvas) return;

    // Create higher resolution canvas with branding header
    const exportCanvas = document.createElement('canvas');
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    exportCanvas.width = 400;
    exportCanvas.height = 480;

    // Background
    ctx.fillStyle = '#050B1F';
    ctx.fillRect(0, 0, 400, 480);

    // Decorative Cyan top border
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(0, 0, 400, 8);

    // Header text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AMC WAYFINDER', 200, 45);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px monospace';
    ctx.fillText('AMC Engineering College, Bangalore', 200, 68);

    // Draw white container for QR
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(50, 95, 300, 300, 16);
    ctx.fill();

    // Draw QR code inside white container
    ctx.drawImage(canvas, 70, 115, 260, 260);

    // Footer text
    ctx.fillStyle = '#22D3EE';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('SCAN TO EXPLORE 3D CAMPUS', 200, 425);

    ctx.fillStyle = '#64748B';
    ctx.font = '10px sans-serif';
    ctx.fillText('Every floor. Every room.', 200, 448);

    const a = document.createElement('a');
    a.href = exportCanvas.toDataURL('image/png');
    a.download = 'amc-wayfinder-qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#050B1F]/95 to-[#0A1633]/95 backdrop-blur-xl border border-cyan-500/30 p-6 shadow-2xl ${className}`}
    >
      {/* Decorative top accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-teal-400 to-amber-400" />

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* QR Code Canvas container */}
        <div
          ref={qrRef}
          className="p-3.5 bg-white rounded-2xl shadow-xl flex items-center justify-center shrink-0 border-2 border-cyan-400/40"
        >
          <QRCodeCanvas
            value={fullUrl}
            size={160}
            level="H"
            includeMargin={false}
            fgColor="#050B1F"
            bgColor="#FFFFFF"
          />
        </div>

        {/* Info & Actions */}
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-semibold">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>INSTANT CAMPUS ACCESS</span>
          </div>

          <h3 className="text-lg font-heading font-black text-white leading-tight">
            {title}
          </h3>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {description}
          </p>

          <div className="text-[10px] font-mono text-cyan-400/80 truncate max-w-xs">
            {fullUrl}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            <button
              onClick={handleDownload}
              className="py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download QR</span>
            </button>

            <button
              onClick={handleCopy}
              className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10 font-semibold text-xs flex items-center gap-1.5 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
