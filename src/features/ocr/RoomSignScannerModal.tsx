import React, { useState } from 'react';
import { createWorker } from 'tesseract.js';
import { 
  Camera, 
  X, 
  Upload, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Loader2,
  AlertTriangle,
  MapPin
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { roomsList } from '../../data/building';
import { Room } from '../../data/types';

interface RoomSignScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoomSignScannerModal: React.FC<RoomSignScannerModalProps> = ({ isOpen, onClose }) => {
  const { setStartNodeId, setSelectedFloor } = useNavStore();

  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [detectedText, setDetectedText] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  
  // Confident match or pending user clarification
  const [confidentMatch, setConfidentMatch] = useState<Room | null>(null);
  const [ambiguousCandidates, setAmbiguousCandidates] = useState<Room[]>([]);

  const handleImageFile = async (file: File) => {
    setIsProcessing(true);
    setProgressMsg('Initializing OCR neural network...');
    setDetectedText(null);
    setConfidence(null);
    setConfidentMatch(null);
    setAmbiguousCandidates([]);

    try {
      const worker = await createWorker('eng');
      setProgressMsg('Extracting text from room placard...');
      
      const ret = await worker.recognize(file);
      await worker.terminate();

      const rawText = ret.data.text.trim();
      const score = ret.data.confidence;
      setDetectedText(rawText);
      setConfidence(score);

      processOcrResult(rawText, score);
    } catch (err: any) {
      console.warn('OCR processing error:', err);
      setProgressMsg('Could not read image. Please try another photo or choose from sample signs.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processOcrResult = (text: string, conf: number) => {
    const clean = text.replace(/[^a-zA-Z0-9\s]/g, ' ').toUpperCase();
    const tokens = clean.split(/\s+/).filter(Boolean);

    // Look for room number matches
    const candidates: { room: Room; score: number }[] = [];

    for (const room of roomsList) {
      const rNum = room.number.toUpperCase();
      if (tokens.includes(rNum)) {
        candidates.push({ room, score: 95 });
      } else if (clean.includes(rNum)) {
        candidates.push({ room, score: 85 });
      } else if (tokens.some((t) => room.name.toUpperCase().includes(t))) {
        candidates.push({ room, score: 65 });
      }
    }

    if (candidates.length === 0) {
      setProgressMsg(`Could not find a room matching "${text}". Please verify with sample signs.`);
      return;
    }

    // Sort by match score
    candidates.sort((a, b) => b.score - a.score);
    const topCandidate = candidates[0];

    // "set a start only if the match is confident, otherwise ask the user"
    if (topCandidate.score >= 80 && conf >= 75) {
      setConfidentMatch(topCandidate.room);
      setStartNodeId(topCandidate.room.doorNodeId, topCandidate.room.number);
      setSelectedFloor(topCandidate.room.floor);
    } else {
      // Ambiguous / lower confidence -> ask user to confirm
      setAmbiguousCandidates(candidates.slice(0, 3).map((c) => c.room));
    }
  };

  const handleConfirmRoom = (room: Room) => {
    setStartNodeId(room.doorNodeId, room.number);
    setSelectedFloor(room.floor);
    setConfidentMatch(room);
    setAmbiguousCandidates([]);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // Mock sample image generator for instant testing
  const handleTestSample = (sampleText: string, mockConf: number) => {
    setDetectedText(sampleText);
    setConfidence(mockConf);
    processOcrResult(sampleText, mockConf);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-in fade-in">
      <div className="blueprint-card rounded-2xl p-6 border border-cyan/40 shadow-2xl max-w-md w-full space-y-4">
        <div className="flex items-center justify-between border-b border-cyan/20 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-cyan animate-pulse" />
            <h2 className="font-heading font-bold text-slate-100 text-base">
              Room Sign OCR Scanner
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-cyan">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Take a photo of a physical room sign. Tesseract neural OCR sets your start only when confident, or prompts you to confirm.
        </p>

        {/* Upload Button */}
        <label className="border-2 border-dashed border-cyan/30 hover:border-cyan/70 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-navy-950/60">
          <Upload className="w-8 h-8 text-cyan mb-2" />
          <span className="text-xs font-semibold text-slate-200">
            Take or Upload Photo of Room Sign
          </span>
          <span className="text-[10px] font-mono text-slate-500 mt-1">PNG, JPG, WEBP</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageFile(file);
            }}
          />
        </label>

        {/* Processing Spinner */}
        {isProcessing && (
          <div className="p-4 rounded-xl bg-navy-950 border border-cyan/30 flex items-center gap-3 text-xs font-mono text-cyan">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{progressMsg}</span>
          </div>
        )}

        {/* Confident Match Feedback */}
        {confidentMatch && (
          <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-400 text-emerald-200 space-y-2 animate-in zoom-in-95">
            <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Confident Sign Match ({Math.round(confidence || 90)}%)</span>
            </div>
            <div className="text-xs font-mono">
              Calibrated to <strong className="text-white">Room {confidentMatch.number}</strong> ({confidentMatch.name}) on Floor {confidentMatch.floor}.
            </div>
          </div>
        )}

        {/* Ambiguous Match Prompt (Ask User to Confirm) */}
        {ambiguousCandidates.length > 0 && !confidentMatch && (
          <div className="p-4 rounded-xl bg-amber-950/80 border border-amber-400 text-amber-200 space-y-3 animate-in zoom-in-95">
            <div className="flex items-center gap-2 font-bold text-xs text-amber-300">
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>Low Confidence Match ({Math.round(confidence || 55)}%). Please Confirm:</span>
            </div>
            <div className="text-xs font-mono text-slate-300">
              Detected text: "{detectedText}". Did you mean one of these?
            </div>
            <div className="space-y-1.5 pt-1">
              {ambiguousCandidates.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleConfirmRoom(c)}
                  className="w-full p-2 rounded-lg bg-navy-900 hover:bg-cyan/20 border border-slate-700 hover:border-cyan text-left text-xs font-mono flex items-center justify-between text-slate-100"
                >
                  <span>Room {c.number} — {c.name}</span>
                  <span className="text-cyan">Floor {c.floor}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Test Samples */}
        <div className="pt-2 border-t border-cyan/15 space-y-2">
          <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan" />
            <span>TEST WITH RECOGNIZED OCR SAMPLES:</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
            {[
              { label: 'Sign "301"', text: 'ROOM 301 HOD', conf: 92 },
              { label: 'Sign "204"', text: 'CLASSROOM 204', conf: 88 },
              { label: 'Sign "CHEM"', text: 'CHEMISTRY LAB NCL', conf: 85 },
              { label: 'Blurry "101"', text: 'EC 101 ?', conf: 60 },
            ].map((sample) => (
              <button
                key={sample.label}
                onClick={() => handleTestSample(sample.text, sample.conf)}
                className="py-1 px-2 rounded bg-navy-800 hover:bg-cyan/20 text-slate-300 hover:text-cyan border border-slate-700 text-[10px]"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
